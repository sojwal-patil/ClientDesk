import { NextResponse } from "next/server";

const DEFAULT_MAX_JSON_BYTES = 64 * 1024; // 64 KB

export type ParseJsonResult =
  | { data: unknown; errorResponse: null }
  | { data: null; errorResponse: NextResponse };

/**
 * Safely parses JSON request bodies with Content-Type and byte-size enforcement
 * to mitigate oversized payload DoS and unexpected content-type attacks.
 */
export async function parseJsonBody(
  request: Request,
  maxBytes = DEFAULT_MAX_JSON_BYTES
): Promise<ParseJsonResult> {
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return {
      data: null,
      errorResponse: NextResponse.json(
        {
          code: "UNSUPPORTED_MEDIA_TYPE",
          message: "Content-Type must be application/json.",
        },
        { status: 415 }
      ),
    };
  }

  const contentLengthHeader = request.headers.get("content-length");
  if (contentLengthHeader) {
    const declaredLength = Number(contentLengthHeader);
    if (Number.isFinite(declaredLength) && declaredLength > maxBytes) {
      return {
        data: null,
        errorResponse: NextResponse.json(
          {
            code: "PAYLOAD_TOO_LARGE",
            message: "Request body exceeds maximum allowed size.",
          },
          { status: 413 }
        ),
      };
    }
  }

  let rawText: string;
  try {
    rawText = await request.text();
  } catch {
    return {
      data: null,
      errorResponse: NextResponse.json(
        { code: "INVALID_BODY", message: "Unable to read request body." },
        { status: 400 }
      ),
    };
  }

  if (Buffer.byteLength(rawText, "utf8") > maxBytes) {
    return {
      data: null,
      errorResponse: NextResponse.json(
        {
          code: "PAYLOAD_TOO_LARGE",
          message: "Request body exceeds maximum allowed size.",
        },
        { status: 413 }
      ),
    };
  }

  try {
    const parsed: unknown = JSON.parse(rawText);
    return { data: parsed, errorResponse: null };
  } catch {
    return {
      data: null,
      errorResponse: NextResponse.json(
        { code: "INVALID_JSON", message: "Invalid JSON request body." },
        { status: 400 }
      ),
    };
  }
}
