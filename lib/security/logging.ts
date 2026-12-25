import "server-only";
import { appendFileSync, existsSync, mkdirSync } from "node:fs";
import { randomUUID } from "node:crypto";
import path from "node:path";

export type SecurityEventName =
  | "AUTH_LOGIN_FAILED"
  | "AUTH_LOGIN_SUCCEEDED"
  | "AUTH_BRUTE_FORCE_SUSPECTED"
  | "AUTHZ_PRIVILEGE_VIOLATION"
  | "WEB_SUSPICIOUS_INPUT"
  | "ACCESS_DENIED";

export type SecurityEvent = {
  timestamp: string;
  level: "warning" | "info" | "critical";
  event: SecurityEventName;
  source: "authentication" | "authorization" | "web" | "system";
  actorId: string | null;
  ip: string;
  requestId: string;
  details: Record<string, string | number | boolean | null>;
};

const failureWindows = new Map<string, number[]>();
const privilegeWindows = new Map<string, number[]>();

export function redactIp(value?: string | null): string {
  if (!value) return "REDACTED";
  if (!/^[a-zA-Z0-9:.]+$/.test(value)) return "REDACTED";
  if (value.includes(":")) {
    const parts = value.split(":");
    return `${parts.slice(0, Math.max(1, parts.length - 2)).join(":")}:REDACTED`;
  }
  const parts = value.split(".");
  return parts.length === 4
    ? `${parts.slice(0, 3).join(".")}.REDACTED`
    : "REDACTED";
}

export function createRequestId(): string {
  return randomUUID();
}

export function writeSecurityEvent(
  event: Omit<SecurityEvent, "timestamp" | "requestId"> &
    Partial<Pick<SecurityEvent, "timestamp" | "requestId">>,
): SecurityEvent {
  const complete: SecurityEvent = {
    timestamp: event.timestamp ?? new Date().toISOString(),
    level: event.level,
    event: event.event,
    source: event.source,
    actorId: event.actorId,
    ip: redactIp(event.ip),
    requestId: event.requestId ?? createRequestId(),
    details: event.details,
  };

  const line = JSON.stringify(complete);
  console.warn(line);

  try {
    const logsDirectory = path.join(process.cwd(), "logs");
    if (!existsSync(logsDirectory)) mkdirSync(logsDirectory, { recursive: true });
    appendFileSync(path.join(logsDirectory, "security-events.jsonl"), `${line}\n`);
  } catch {
    // The event is still emitted to the application log. Disk failure must not expose request data.
  }

  if (complete.event !== "AUTH_BRUTE_FORCE_SUSPECTED") {
    detectBruteForce(complete);
  }
  if (complete.event !== "AUTHZ_PRIVILEGE_VIOLATION") {
    detectPrivilegeViolation(complete);
  }
  return complete;
}

export function detectBruteForce(event: SecurityEvent): boolean {
  if (event.event !== "AUTH_LOGIN_FAILED") return false;
  const now = Date.now();
  const key = event.ip;
  const attempts = (failureWindows.get(key) ?? []).filter(
    (timestamp) => now - timestamp <= 60_000,
  );
  attempts.push(now);
  failureWindows.set(key, attempts);

  if (attempts.length >= 5) {
    writeSecurityEvent({
      level: "critical",
      event: "AUTH_BRUTE_FORCE_SUSPECTED",
      source: "authentication",
      actorId: event.actorId,
      ip: event.ip,
      requestId: event.requestId,
      details: {
        failedAttempts: attempts.length,
        windowSeconds: 60,
        threshold: 5,
      },
    });
    failureWindows.set(key, []);
    return true;
  }
  return false;
}

export function detectPrivilegeViolation(event: SecurityEvent): boolean {
  if (event.event !== "AUTHZ_PRIVILEGE_VIOLATION") return false;
  const now = Date.now();
  const key = `${event.actorId ?? "guest"}:${event.ip}`;
  const attempts = (privilegeWindows.get(key) ?? []).filter(
    (timestamp) => now - timestamp <= 300_000,
  );
  attempts.push(now);
  privilegeWindows.set(key, attempts);

  if (attempts.length >= 3) {
    writeSecurityEvent({
      level: "critical",
      event: "AUTHZ_PRIVILEGE_VIOLATION",
      source: "authorization",
      actorId: event.actorId,
      ip: event.ip,
      requestId: event.requestId,
      details: {
        attempts: attempts.length,
        windowSeconds: 300,
        threshold: 3,
        repeatedViolation: true,
      },
    });
    privilegeWindows.set(key, []);
    return true;
  }
  return false;
}

export function resetDetectionWindows(): void {
  failureWindows.clear();
  privilegeWindows.clear();
}

export function suspiciousInputDetected(value: unknown): boolean {
  if (typeof value !== "string") return false;
  return /('|%27|--|;|union\s+select|drop\s+table|<script)/i.test(value);
}
