/**
 * Seed — apenas localhost / development.
 * NUNCA executar em produção.
 *
 * Cria:
 *  - Admin:   admin@masterroom.local / 123456
 *  - Aluno:   student@masterroom.local / 123456
 *  - Campo:   Música
 *  - Curso:   Curso Teste Música (nível 1, desbloqueado para o aluno)
 *  - Módulo:  Módulo 1 — Introdução
 *  - Módulo:  Módulo 2 — Avançado
 *  - Aulas:   3 aulas (YouTube, PDF-only, sem vídeo)
 *  - Arquivo: PDF de material
 */

import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

// ─── Links de teste (públicos e válidos) ────────────────────────────────────
const AVATAR_URL =
  "https://api.dicebear.com/7.x/avataaars/svg?seed=student&backgroundColor=b6e3f4";

const FIELD_IMAGE =
  "https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=800&auto=format&fit=crop";

const COURSE_THUMB =
  "https://images.unsplash.com/photo-1507838153414-b4b713384a76?w=600&auto=format&fit=crop";

// Short public YouTube video (Big Buck Bunny trailer)
const YOUTUBE_URL_1 = "https://www.youtube.com/watch?v=aqz-KE-bpKQ";
const YOUTUBE_URL_2 = "https://www.youtube.com/watch?v=YE7VzlLtp-4";

// Public sample PDF
const PDF_URL =
  "https://www.w3.org/WAI/WCAG21/Techniques/pdf/PDF1/pdfexample.pdf";

async function main() {
  if (process.env.NODE_ENV === "production") {
    console.error("❌  Seed bloqueado em produção.");
    process.exit(1);
  }

  console.log("🌱  Iniciando seed...\n");

  // ── 1. Admin ──────────────────────────────────────────────────────────────
  const adminEmail = "admin@masterroom.local";
  const existingAdmin = await prisma.adminUser.findUnique({ where: { email: adminEmail } });

  if (existingAdmin) {
    console.log("✅  Admin já existe:", adminEmail);
  } else {
    const pw = await bcrypt.hash("123456", 12);
    await prisma.adminUser.create({
      data: {
        email:    adminEmail,
        password: pw,
        name:     "Admin Local",
        role:     "SUPER_ADMIN",
        isActive: true,
      },
    });
    console.log("✅  Admin criado:", adminEmail);
  }

  // ── 2. Aluno ──────────────────────────────────────────────────────────────
  const studentEmail = "student@masterroom.local";
  let student = await prisma.student.findUnique({ where: { email: studentEmail } });

  if (student) {
    console.log("✅  Aluno já existe:", studentEmail);
  } else {
    const pw = await bcrypt.hash("123456", 12);
    student = await prisma.student.create({
      data: {
        email:    studentEmail,
        password: pw,
        isActive: true,
        profile: {
          create: {
            firstName: "João",
            lastName:  "Silva",
            whatsapp:  "+55 11 99999-0000",
            instagram: "@joaosilva",
            bio:       "Aluno de teste do Master Room Members. Apaixonado por música.",
          },
        },
        avatar: {
          create: {
            url: AVATAR_URL,
          },
        },
      },
    });
    console.log("✅  Aluno criado:", studentEmail);
  }

  // ── 3. Campo: Música ──────────────────────────────────────────────────────
  let field = await prisma.field.findUnique({ where: { slug: "musica" } });

  if (field) {
    console.log("✅  Campo já existe: Música");
  } else {
    field = await prisma.field.create({
      data: {
        name:        "Música",
        slug:        "musica",
        description: "Aprenda produção musical, teoria, instrumentos e muito mais.",
        imageUrl:    FIELD_IMAGE,
        isActive:    true,
        maxLevels:   10,
        sortOrder:   0,
      },
    });
    console.log("✅  Campo criado: Música");
  }

  // ── 4. Acesso do aluno ao campo (nível 1) ─────────────────────────────────
  const existingAccess = await prisma.studentFieldAccess.findUnique({
    where: { studentId_fieldId: { studentId: student.id, fieldId: field.id } },
  });

  if (!existingAccess) {
    await prisma.studentFieldAccess.create({
      data: {
        studentId:    student.id,
        fieldId:      field.id,
        currentLevel: 3, // nível 3 → pode ver cursos de nível 1, 2 e 3
        isActive:     true,
      },
    });
    console.log("✅  Acesso ao campo concedido (nível 3)");
  } else {
    console.log("✅  Acesso ao campo já existe");
  }

  // ── 5. Cursos ─────────────────────────────────────────────────────────────
  // Curso 1: desbloqueado (nível 1)
  let course1 = await prisma.course.findUnique({ where: { slug: "curso-teste-musica" } });

  if (!course1) {
    course1 = await prisma.course.create({
      data: {
        fieldId:      field.id,
        title:        "Curso Teste Música",
        slug:         "curso-teste-musica",
        description:  "Curso completo de introdução à produção musical. Do zero ao primeiro beat.",
        thumbnailUrl: COURSE_THUMB,
        checkoutUrl:  "https://pay.hotmart.com/exemplo",
        level:        1,
        isPublished:  true,
        isActive:     true,
        sortOrder:    0,
      },
    });
    console.log("✅  Curso criado: Curso Teste Música (nível 1)");
  } else {
    console.log("✅  Curso 1 já existe");
  }

  // Curso 2: bloqueado (nível 5 — aluno está no nível 3)
  let course2 = await prisma.course.findUnique({ where: { slug: "curso-avancado-musica" } });

  if (!course2) {
    course2 = await prisma.course.create({
      data: {
        fieldId:      field.id,
        title:        "Produção Avançada",
        slug:         "curso-avancado-musica",
        description:  "Técnicas avançadas de mixagem, mastering e sound design.",
        thumbnailUrl: COURSE_THUMB,
        checkoutUrl:  "https://pay.hotmart.com/exemplo-avancado",
        level:        5,
        isPublished:  true,
        isActive:     true,
        sortOrder:    1,
      },
    });
    console.log("✅  Curso criado: Produção Avançada (nível 5 — bloqueado para o aluno)");
  } else {
    console.log("✅  Curso 2 já existe");
  }

  // ── 6. Módulos e Aulas ────────────────────────────────────────────────────
  // Verifica se os módulos já existem
  const existingModules = await prisma.module.findMany({ where: { courseId: course1.id } });

  if (existingModules.length > 0) {
    console.log("✅  Módulos já existem");
  } else {
    // Módulo 1
    const mod1 = await prisma.module.create({
      data: {
        courseId:    course1.id,
        title:       "Módulo 1 — Introdução",
        description: "Os fundamentos da produção musical.",
        sortOrder:   0,
        isPublished: true,
      },
    });

    // Aula 1.1: YouTube
    const lesson1 = await prisma.lesson.create({
      data: {
        moduleId:    mod1.id,
        title:       "Bem-vindo ao Curso",
        description: "Nesta aula você vai conhecer o curso, o professor e o que vai aprender.",
        videoUrl:    YOUTUBE_URL_1,
        duration:    596, // ~9min 56s
        sortOrder:   0,
        isPublished: true,
        isFree:      true,
      },
    });

    // Arquivo da aula 1.1 (PDF)
    await prisma.lessonFile.create({
      data: {
        lessonId:  lesson1.id,
        name:      "Apostila Módulo 1.pdf",
        fileUrl:   PDF_URL,
        fileType:  "pdf",
        sortOrder: 0,
      },
    });

    // Aula 1.2: YouTube
    await prisma.lesson.create({
      data: {
        moduleId:    mod1.id,
        title:       "Equipamentos Essenciais",
        description: "Conheça os equipamentos mínimos para começar a produzir música.",
        videoUrl:    YOUTUBE_URL_2,
        duration:    361,
        sortOrder:   1,
        isPublished: true,
        isFree:      false,
      },
    });

    // Módulo 2
    const mod2 = await prisma.module.create({
      data: {
        courseId:    course1.id,
        title:       "Módulo 2 — Teoria Musical",
        description: "As bases da teoria musical aplicadas à produção.",
        sortOrder:   1,
        isPublished: true,
      },
    });

    // Aula 2.1: PDF-only (sem vídeo)
    const lesson3 = await prisma.lesson.create({
      data: {
        moduleId:    mod2.id,
        title:       "Leitura: Escalas e Acordes",
        description: "Material de leitura sobre escalas maiores, menores e construção de acordes.",
        videoUrl:    null,
        duration:    null,
        sortOrder:   0,
        isPublished: true,
        isFree:      false,
      },
    });

    await prisma.lessonFile.create({
      data: {
        lessonId:  lesson3.id,
        name:      "Escalas e Acordes — Guia Completo.pdf",
        fileUrl:   PDF_URL,
        fileType:  "pdf",
        sortOrder: 0,
      },
    });

    // Aula 2.2: YouTube
    await prisma.lesson.create({
      data: {
        moduleId:    mod2.id,
        title:       "Progressões Harmônicas na Prática",
        description: "Aprenda as progressões de acordes mais usadas na música popular.",
        videoUrl:    YOUTUBE_URL_1,
        duration:    482,
        sortOrder:   1,
        isPublished: true,
        isFree:      false,
      },
    });

    console.log("✅  2 módulos e 4 aulas criados");
  }

  // ── 7. Marcar 1 aula como concluída (para testar progress bars) ───────────
  const firstLesson = await prisma.lesson.findFirst({
    where: { module: { courseId: course1.id } },
    orderBy: [{ module: { sortOrder: "asc" } }, { sortOrder: "asc" }],
  });

  if (firstLesson) {
    await prisma.lessonProgress.upsert({
      where: { studentId_lessonId: { studentId: student.id, lessonId: firstLesson.id } },
      update: {},
      create: {
        studentId:   student.id,
        lessonId:    firstLesson.id,
        completed:   true,
        completedAt: new Date(),
        watchedSecs: firstLesson.duration ?? 0,
      },
    });
    console.log("✅  Progresso: 1ª aula marcada como concluída");
  }

  console.log("\n✨  Seed concluído com sucesso!\n");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("  ADMIN    → admin@masterroom.local  / 123456");
  console.log("  ALUNO    → student@masterroom.local / 123456");
  console.log("  URL      → http://localhost:3000");
  console.log("  ADMIN UI → http://localhost:3000/admin");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
}

main()
  .catch((e) => {
    console.error("❌  Seed falhou:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
