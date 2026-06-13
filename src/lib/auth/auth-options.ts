import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db/prisma";

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Senha", type: "password" },
        role: { label: "Role", type: "text" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        // Try admin first
        const admin = await prisma.adminUser.findUnique({
          where: { email: credentials.email },
        });

        if (admin && admin.isActive) {
          const valid = await bcrypt.compare(credentials.password, admin.password);
          if (valid) {
            await prisma.adminUser.update({
              where: { id: admin.id },
              data: { lastLogin: new Date() },
            });
            return {
              id: admin.id,
              email: admin.email,
              name: admin.name,
              role: "ADMIN" as const,
              adminRole: admin.role,
            };
          }
        }

        // Try student
        const student = await prisma.student.findUnique({
          where: { email: credentials.email },
          include: { profile: true },
        });

        if (!student || !student.isActive) return null;

        const valid = await bcrypt.compare(credentials.password, student.password);
        if (!valid) return null;

        await prisma.student.update({
          where: { id: student.id },
          data: { lastLogin: new Date() },
        });

        return {
          id: student.id,
          email: student.email,
          name: student.profile
            ? `${student.profile.firstName} ${student.profile.lastName}`
            : student.email,
          role: "STUDENT" as const,
        };
      },
    }),
  ],

  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.adminRole = (user as { adminRole?: string }).adminRole;
      }
      return token;
    },

    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as "ADMIN" | "STUDENT";
        session.user.adminRole = token.adminRole as string | undefined;
      }
      return session;
    },
  },

  pages: {
    signIn: "/login",
    error: "/login",
  },

  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },

  secret: process.env.NEXTAUTH_SECRET,
};
