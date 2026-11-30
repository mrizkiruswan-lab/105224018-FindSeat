import { z } from "zod";
import { venueIdSchema } from "@/lib/validations/venue";

type ProblemOptions = {
  type?: string;
  title: string;
  status: number;
  detail?: string;
  instance?: string;
  extensions?: Record<string, unknown>;
};

type ProblemDetails = {
  type: string;
  title: string;
  status: number;
  detail?: string;
  instance?: string;
  [extension: string]: unknown;
};

type JsonBodyResult =
  | { success: true; data: unknown }
  | { success: false; response: Response };

type ValidationResult<T> =
  | { success: true; data: T }
  | { success: false; response: Response };

type VenueIdResult =
  | { success: true; id: number }
  | { success: false; response: Response };

export function problemResponse(options: ProblemOptions): Response {
  const body: ProblemDetails = {
    ...options.extensions,
    type: options.type ?? "about:blank",
    title: options.title,
    status: options.status,
    ...(options.detail === undefined ? {} : { detail: options.detail }),
    ...(options.instance === undefined ? {} : { instance: options.instance }),
  };

  return Response.json(body, {
    status: options.status,
    headers: {
      "Content-Type": "application/problem+json",
    },
  });
}

export async function readJsonBody(request: Request): Promise<JsonBodyResult> {
  try {
    return {
      success: true,
      data: await request.json(),
    };
  } catch (error) {
    if (!(error instanceof SyntaxError)) {
      throw error;
    }

    return {
      success: false,
      response: problemResponse({
        title: "Bad Request",
        status: 400,
        detail: "Request body harus berisi JSON yang valid.",
        instance: new URL(request.url).pathname,
      }),
    };
  }
}

export function validateBody<TSchema extends z.ZodType>(
  schema: TSchema,
  value: unknown,
  instance?: string,
): ValidationResult<z.output<TSchema>> {
  const result = schema.safeParse(value);

  if (!result.success) {
    return {
      success: false,
      response: problemResponse({
        title: "Unprocessable Content",
        status: 422,
        detail: "Request body tidak sesuai dengan skema.",
        instance,
        extensions: {
          errors: result.error.issues.map((issue) => ({
            path: issue.path.map(String).join("."),
            message: issue.message,
          })),
        },
      }),
    };
  }

  return {
    success: true,
    data: result.data,
  };
}

export function readVenueId(
  value: string,
  instance?: string,
): VenueIdResult {
  const result = venueIdSchema.safeParse(value);

  if (!result.success) {
    return {
      success: false,
      response: problemResponse({
        title: "Bad Request",
        status: 400,
        detail: "ID Venue harus berupa bilangan bulat positif.",
        instance,
      }),
    };
  }

  return {
    success: true,
    id: result.data,
  };
}
