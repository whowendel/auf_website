import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import bcrypt from "bcryptjs";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { authConfig } from "./auth.config";
import { audit } from "@/server/services/audit";
import { clearFailures, isLockedOut, recordFailure } from "@/lib/rate-limit";

const credentialsSchema = z.object({
  email: z.string().email().toLowerCase(),
  password: z.string().min(8),
});

const baseAdapter = PrismaAdapter(prisma);

// Compared against when the user is missing so response time does not reveal which emails exist.
const DUMMY_HASH = bcrypt.hashSync("timing-equalizer", 12);

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  adapter: {
    ...baseAdapter,
    // Auto-provisioned (SSO) users must be activated by a SUPER_ADMIN before they can sign in.
    async createUser({ id, ...data }) {
      void id;
      return prisma.user.create({ data: { ...data, name: data.name ?? data.email, isActive: false } });
    },
  },
  callbacks: {
    ...authConfig.callbacks,
    // Re-check the DB on every session read so deactivation and role changes take effect immediately.
    async jwt(params) {
      const token = await authConfig.callbacks.jwt(params);
      if (!token.sub) return null;
      const u = await prisma.user.findUnique({
        where: { id: token.sub },
        select: { isActive: true, role: true, collegeId: true },
      });
      if (!u?.isActive) return null;
      token.role = u.role;
      token.collegeId = u.collegeId;
      return token;
    },
  },
  providers: [
    ...authConfig.providers,
    Credentials({
      name: "Email & Password",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(rawCredentials) {
        const parsed = credentialsSchema.safeParse(rawCredentials);
        if (!parsed.success) return null;

        const { email, password } = parsed.data;
        const limitKey = `login:${email}`;
        if (isLockedOut(limitKey)) return null;

        const user = await prisma.user.findUnique({ where: { email } });
        const ok = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
        if (!ok || !user?.passwordHash || !user.isActive) {
          recordFailure(limitKey);
          return null;
        }
        clearFailures(limitKey);

        await prisma.user.update({
          where: { id: user.id },
          data: { lastLoginAt: new Date() },
        });

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.image,
          role: user.role,
          collegeId: user.collegeId,
        };
      },
    }),
  ],
  events: {
    async signIn({ user, account }) {
      if (user?.id) {
        await audit({
          actorId: user.id,
          action: "auth.login",
          entityType: "User",
          entityId: user.id,
          metadata: { provider: account?.provider ?? "credentials" },
        });
      }
    },
    async signOut(message) {
      // JWT strategy delivers { token: JWT }.
      const token = (message as { token?: { sub?: string } }).token;
      if (token?.sub) {
        await audit({
          actorId: token.sub,
          action: "auth.logout",
          entityType: "User",
          entityId: token.sub,
        });
      }
    },
  },
});
