
import argon2 from "argon2";
import {
  hashPassword as hashScrypt,
  verifyPassword as verifyScrypt,
} from "better-auth/crypto";

export async function hashPassword(password: string): Promise<string> {
  return hashScrypt(password);
}

export async function verifyPassword(
  password: string,
  passwordHash: string,
): Promise<boolean> {
  if (passwordHash.startsWith("$argon2")) {
    try {
      return await argon2.verify(passwordHash, password);
    } catch {
      return false;
    }
  }

  if (!/^[\da-f]{32}:[\da-f]{128}$/i.test(passwordHash)) {
    return false;
  }

  return verifyScrypt({ hash: passwordHash, password });
}
