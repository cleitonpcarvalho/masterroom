import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { prisma } from "@/lib/db/prisma";
import bcrypt from "bcryptjs";
import crypto from "crypto";

async function getStripeClient(): Promise<Stripe | null> {
  const integration = await prisma.integration.findUnique({
    where:   { slug: "stripe" },
    include: { credentials: true },
  });

  if (!integration?.isActive) return null;

  const secretKey = integration.credentials.find((c) => c.key === "secretKey")?.value;
  if (!secretKey) return null;

  return new Stripe(secretKey, { apiVersion: "2025-04-30.basil" });
}

async function getWebhookSecret(): Promise<string | null> {
  const integration = await prisma.integration.findUnique({
    where:   { slug: "stripe" },
    include: { credentials: true },
  });
  return integration?.credentials.find((c) => c.key === "webhookSecret")?.value ?? null;
}

export async function POST(req: NextRequest) {
  const body      = await req.text();
  const signature = req.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  const stripe        = await getStripeClient();
  const webhookSecret = await getWebhookSecret();

  if (!stripe || !webhookSecret) {
    return NextResponse.json({ error: "Stripe not configured" }, { status: 503 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  // Evitar processar o mesmo evento duas vezes
  const existing = await prisma.stripeWebhookLog.findUnique({
    where: { eventId: event.id },
  });
  if (existing?.processed) {
    return NextResponse.json({ received: true });
  }

  // Gravar log do evento
  const log = await prisma.stripeWebhookLog.upsert({
    where:  { eventId: event.id },
    update: {},
    create: {
      eventId:   event.id,
      eventType: event.type,
      payload:   event as object,
      processed: false,
    },
  });

  try {
    await handleStripeEvent(stripe, event);

    await prisma.stripeWebhookLog.update({
      where: { id: log.id },
      data:  { processed: true, processedAt: new Date() },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    await prisma.stripeWebhookLog.update({
      where: { id: log.id },
      data:  { error: message },
    });
    console.error("[stripe-webhook] Error processing event:", event.type, message);
    return NextResponse.json({ error: "Processing failed" }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}

async function handleStripeEvent(stripe: Stripe, event: Stripe.Event) {
  switch (event.type) {

    case "customer.subscription.created":
    case "customer.subscription.updated": {
      const sub        = event.data.object as Stripe.Subscription;
      const customerId = sub.customer as string;
      await upsertSubscription(stripe, sub, customerId);
      break;
    }

    case "customer.subscription.deleted": {
      const sub = event.data.object as Stripe.Subscription;
      await prisma.stripeSubscription.updateMany({
        where: { stripeSubscriptionId: sub.id },
        data:  { status: "canceled", canceledAt: new Date() },
      });
      break;
    }

    case "checkout.session.completed": {
      const session    = event.data.object as Stripe.Checkout.Session;
      const customerId = session.customer as string;
      const email      = session.customer_details?.email ?? session.customer_email ?? "";

      if (!email) break;

      if (customerId) await upsertCustomer(stripe, customerId, email);

      const customerName = session.customer_details?.name ?? undefined;

      // Buscar TODOS os line items (suporta produto principal + order bumps)
      // Stripe retorna até 100 itens por página — suficiente para qualquer checkout
      const priceIds: string[] = [];
      if (session.id) {
        try {
          const lineItems = await stripe.checkout.sessions.listLineItems(session.id, { limit: 100 });
          for (const item of lineItems.data) {
            if (item.price?.id) priceIds.push(item.price.id);
          }
        } catch (err) {
          console.error("[stripe-webhook] Erro ao buscar line items:", err);
        }
      }

      if (priceIds.length === 0) {
        console.warn(`[stripe-webhook] Nenhum priceId encontrado na sessão ${session.id}`);
        break;
      }

      // Liberar acesso para cada produto comprado (produto principal + todos os bumps)
      for (const priceId of priceIds) {
        await liberarAcessoAluno(email, customerName, priceId);
      }

      break;
    }

    default:
      // Evento não tratado — ignorar
      break;
  }
}

// ── Helpers ──────────────────────────────────────────────────────────────────

async function upsertCustomer(stripe: Stripe, customerId: string, email: string) {
  const student = await prisma.student.findUnique({ where: { email } });
  if (!student) return;

  const stripeCustomer = await stripe.customers.retrieve(customerId) as Stripe.Customer;

  await prisma.stripeCustomerData.upsert({
    where:  { stripeCustomerId: customerId },
    update: { email, name: stripeCustomer.name ?? undefined },
    create: {
      studentId:       student.id,
      stripeCustomerId: customerId,
      email,
      name:            stripeCustomer.name ?? undefined,
    },
  });
}

async function upsertSubscription(stripe: Stripe, sub: Stripe.Subscription, customerId: string) {
  const customerData = await prisma.stripeCustomerData.findUnique({
    where: { stripeCustomerId: customerId },
  });

  if (!customerData) {
    // Tentar criar o customer primeiro
    const stripeCustomer = await stripe.customers.retrieve(customerId) as Stripe.Customer;
    const email          = stripeCustomer.email ?? "";
    if (email) await upsertCustomer(stripe, customerId, email);

    const newCustomerData = await prisma.stripeCustomerData.findUnique({
      where: { stripeCustomerId: customerId },
    });
    if (!newCustomerData) return;
  }

  const data = await prisma.stripeCustomerData.findUnique({
    where: { stripeCustomerId: customerId },
  });
  if (!data) return;

  const price = sub.items.data[0]?.price;

  await prisma.stripeSubscription.upsert({
    where:  { stripeSubscriptionId: sub.id },
    update: {
      status:             sub.status,
      priceId:            price?.id ?? null,
      currentPeriodStart: new Date((sub as { current_period_start: number }).current_period_start * 1000),
      currentPeriodEnd:   new Date((sub as { current_period_end: number }).current_period_end * 1000),
      cancelAtPeriodEnd:  sub.cancel_at_period_end,
      canceledAt:         sub.canceled_at ? new Date(sub.canceled_at * 1000) : null,
    },
    create: {
      stripeCustomerDataId: data.id,
      stripeSubscriptionId: sub.id,
      status:               sub.status,
      priceId:              price?.id ?? null,
      currentPeriodStart:   new Date((sub as { current_period_start: number }).current_period_start * 1000),
      currentPeriodEnd:     new Date((sub as { current_period_end: number }).current_period_end * 1000),
      cancelAtPeriodEnd:    sub.cancel_at_period_end,
    },
  });
}

async function liberarAcessoAluno(email: string, name?: string, priceId?: string) {
  let student    = await prisma.student.findUnique({ where: { email }, include: { profile: true } });
  const isNovoAluno = !student;

  if (!student) {
    // ── Aluno novo: criar conta e enviar boas-vindas ──────────────────────────
    const tempPassword = crypto.randomBytes(8).toString("hex");
    const hashed       = await bcrypt.hash(tempPassword, 12);
    const resetToken   = crypto.randomBytes(32).toString("hex");
    const resetExpiry  = new Date(Date.now() + 48 * 60 * 60 * 1000);

    const firstName = name ? name.split(" ")[0] : email.split("@")[0];
    const lastName  = name ? name.split(" ").slice(1).join(" ") : "";

    student = await prisma.student.create({
      data: {
        email,
        password:         hashed,
        isActive:         true,
        resetToken,
        resetTokenExpiry: resetExpiry,
        profile: { create: { firstName, lastName } },
      },
      include: { profile: true },
    });

    console.log(`[stripe-webhook] Aluno criado: ${email}`);

    try {
      const { sendBoasVindas } = await import("@/lib/email/send");
      await sendBoasVindas({ to: email, firstName, resetToken });
    } catch (err) {
      console.error("[stripe-webhook] Erro ao enviar boas-vindas:", err);
    }
  }

  if (!student.isActive) {
    await prisma.student.update({ where: { id: student.id }, data: { isActive: true } });
  }

  const firstName = (student as { profile?: { firstName?: string } }).profile?.firstName ?? email.split("@")[0];

  if (!priceId) {
    console.warn(`[stripe-webhook] Nenhum priceId recebido para ${email}`);
    return;
  }

  const curso = await prisma.course.findUnique({
    where:   { stripePriceId: priceId },
    include: { field: true },
  });

  if (!curso) {
    console.warn(`[stripe-webhook] Nenhum curso encontrado para priceId "${priceId}"`);
    return;
  }

  // Liberar acesso ao curso específico
  await prisma.studentCourseAccess.upsert({
    where:  { studentId_courseId: { studentId: student.id, courseId: curso.id } },
    update: { isActive: true },
    create: { studentId: student.id, courseId: curso.id, isActive: true },
  });

  // Garantir que o aluno tem acesso ao campo (para poder entrar no campus)
  await prisma.studentFieldAccess.upsert({
    where:  { studentId_fieldId: { studentId: student.id, fieldId: curso.fieldId } },
    update: { isActive: true },
    create: { studentId: student.id, fieldId: curso.fieldId, currentLevel: 0, isActive: true },
  });

  console.log(`[stripe-webhook] Acesso liberado: ${email} → Curso "${curso.title}" (Campo: ${curso.field.name})`);

  // Enviar email conforme o tipo de aluno
  try {
    if (isNovoAluno) {
      // Aluno novo → email de acesso liberado com delay (já tem boas-vindas)
      const { sendAcessoLiberado } = await import("@/lib/email/send");
      await sendAcessoLiberado({ to: email, firstName, cursoTitle: curso.title, campoName: curso.field.name });
    } else {
      // Aluno existente → email de novo curso adquirido (sem delay, imediato)
      const { sendNovoCurso } = await import("@/lib/email/send");
      await sendNovoCurso({ to: email, firstName, cursoTitle: curso.title, campoName: curso.field.name });
    }
  } catch (err) {
    console.error("[stripe-webhook] Erro ao enviar email:", err);
  }
}
