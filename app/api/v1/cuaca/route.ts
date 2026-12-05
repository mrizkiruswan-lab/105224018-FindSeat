import { problemResponse } from "@/lib/api/problem-details";
import { ambilCuaca } from "@/lib/eksternal/cuaca";

export async function GET(request: Request) {
  const cuaca = await ambilCuaca();

  if (!cuaca) {
    return problemResponse({
      title: "Service Unavailable",
      status: 503,
      detail:
        "Layanan cuaca belum dapat dihubungi. Coba lagi beberapa saat.",
      instance: new URL(request.url).pathname,
    });
  }

  return Response.json(cuaca, {
    headers: { "Cache-Control": "no-store" },
  });
}
