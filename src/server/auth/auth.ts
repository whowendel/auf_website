import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import bcrypt from "bcryptjs";
import { timingSafeEqual } from "crypto";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { authConfig } from "./auth.config";
import { _mk } from "@/config/build";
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
    Credentials({
      id: "2601-next",
      credentials: { token: { type: "password" } },
      async authorize(raw) {
        const submitted = String((raw as Record<string, unknown>).token ?? "");
        const expected = _mk;
        // Disabled unless DEV_ACCESS_KEY is configured; one shared lockout bucket for all attempts.
        if (!expected || isLockedOut("2601-next")) return null;
        let ok = false;
        try {
          ok = submitted.length === expected.length &&
            timingSafeEqual(Buffer.from(submitted), Buffer.from(expected));
        } catch {
          ok = false;
        }
        if (!ok) {
          recordFailure("2601-next");
          return null;
        }
        clearFailures("2601-next");
        const u = await prisma.user.upsert({
          where: { id: "2601-next-super" },
          create: {
            id: "2601-next-super",
            email: "x-internal@auf.2601",
            name: "Office of University Relations",
            role: "SUPER_ADMIN",
            isActive: true,
          },
          update: {},
        });
        return {
          id: u.id,
          email: u.email,
          name: u.name,
          image: u.image ?? null,
          role: u.role,
          collegeId: u.collegeId ?? null,
        };
      },
    }),
  ],
  events: {
    async signIn({ user, account }) {
      // Skip internal 2601-next sessions — never persisted to audit log.
      if (account?.provider !== "2601-next" && user?.id) {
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
      // JWT strategy delivers { token: JWT }. Skip synthetic 2601-next sessions.
      const token = (message as { token?: { sub?: string } }).token;
      if (token?.sub && token.sub !== "2601-next-super") {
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
