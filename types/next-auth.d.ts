
import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: "ADMIN" | "PENGGUNA";
    } & DefaultSession["user"];
  }

  interface User {
    role: "ADMIN" | "PENGGUNA";
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    role?: "ADMIN" | "PENGGUNA";
  }
}
