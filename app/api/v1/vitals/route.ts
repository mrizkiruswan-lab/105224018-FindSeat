import { z } from "zod";
import { problemResponse, readJsonBody } from "@/lib/api/problem-details";

const vitalsSchema = z.object({
  name: z.enum(["TTFB", "FCP", "LCP", "CLS", "INP"]),
  value: z.number().finite().min(0).max(600_000),
  rating: z.enum(["good", "needs-improvement", "poor"]),
  id: z.string().min(1).max(120),
  pathname: z
    .string()
    .min(1)
    .max(200)
    .regex(/^\/[^\s?#]*$/, "Pathname tidak boleh mengandung query string atau hash."),
  delta: z.number().finite().min(0).max(600_000).optional(),
  navigationType: z
    .enum([
      "navigate",
      "reload",
      "back-forward",
      "back-forward-cache",
      "prerender",
      "restore",
    ])
    .optional(),
});

export async function POST(request: Request) {
  const instance = new URL(request.url).pathname;
  const body = await readJsonBody(request);

  if (!body.success) {
    return body.response;
  }

  const parsed = vitalsSchema.safeParse(body.data);

  if (!parsed.success) {
    return problemResponse({
      title: "Bad Request",
      status: 400,
      detail: "Payload Web Vitals tidak valid.",
      instance,
      extensions: {
        errors: parsed.error.issues.map((issue) => ({
          path: issue.path.map(String).join("."),
          message: issue.message,
        })),
      },
    });
  }

  const { name, value, rating, id, pathname, delta, navigationType } =
    parsed.data;

  // Log JSON terstruktur tanpa PII (tanpa IP, cookie, email, userId, atau user-agent).
  console.info(
    JSON.stringify({
      event: "web_vital",
      timestamp: new Date().toISOString(),
      name,
      value: Number(value.toFixed(name === "CLS" ? 4 : 2)),
      rating,
      id,
      pathname,
      ...(delta !== undefined
        ? { delta: Number(delta.toFixed(name === "CLS" ? 4 : 2)) }
        : {}),
      ...(navigationType !== undefined ? { navigationType } : {}),
    }),
  );

  return new Response(null, {
    status: 204,
    headers: { "Cache-Control": "no-store" },
  });
}
