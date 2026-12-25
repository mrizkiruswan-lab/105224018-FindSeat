import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { prisma } from "@/lib/prisma";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { catatKejadian, samarkanEmail } from "@/lib/log-keamanan";

export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
    password: {
      hash: hashPassword,
      verify: ({ password, hash }) => verifyPassword(password, hash),
    },
  },
  rateLimit: {
    enabled: true,
    window: 60,
    max: 100,
    customRules: {
      "/sign-in/email": { window: 60, max: 5 },
    },
  },
  hooks: {
    after: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/sign-in/email") {
        return;
      }

      if (ctx.context.returned instanceof APIError) {
        const email = ctx.body?.email;
        if (typeof email === "string") {
          catatKejadian("login_gagal", {
            email: samarkanEmail(email),
            rute: ctx.path,
          });
        }
      } else {
        const email = ctx.body?.email;
        if (typeof email === "string") {
          catatKejadian("login_berhasil", {
            email: samarkanEmail(email),
            rute: ctx.path,
          });
        }
      }
    }),
  },
  user: {
    additionalFields: {
      role: {
        type: ["PENGGUNA", "ADMIN"],
        defaultValue: "PENGGUNA",
        required: false,
        input: false,
      },
    },
  },
  plugins: [nextCookies()],
});
