import { ambilSesi } from "@/lib/dal";
import { buatItemMilik } from "@/lib/layanan/item";
import {
  problemResponse,
  readJsonBody,
  validateBody,
} from "@/lib/api/problem-details";
import { itemSchema } from "@/lib/validations/item";

export async function POST(request: Request) {
  const pengguna = await ambilSesi();
  const instance = new URL(request.url).pathname;

  if (!pengguna) {
    return problemResponse({
      title: "Unauthorized",
      status: 401,
      detail: "Login diperlukan untuk membuat item.",
      instance,
    });
  }

  const body = await readJsonBody(request);
  if (!body.success) {
    return body.response;
  }

  const validation = validateBody(itemSchema, body.data, instance);
  if (!validation.success) {
    return validation.response;
  }

  const item = await buatItemMilik(pengguna, validation.data);

  return Response.json(item, {
    status: 201,
    headers: {
      Location: new URL(`/api/v1/items/${item.id}`, request.url).toString(),
    },
  });
}
