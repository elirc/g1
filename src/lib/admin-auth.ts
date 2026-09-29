import { NextRequest, NextResponse } from "next/server";

function extractSecret(authorizationHeader: string | null) {
  if (!authorizationHeader) {
    return null;
  }

  if (authorizationHeader.startsWith("Bearer ")) {
    return authorizationHeader.slice("Bearer ".length).trim();
  }

  if (authorizationHeader.startsWith("Basic ")) {
    const encoded = authorizationHeader.slice("Basic ".length).trim();

    try {
      const decoded = Buffer.from(encoded, "base64").toString("utf8");
      const [, password = ""] = decoded.split(":");
      return password.trim() || decoded.trim();
    } catch {
      return null;
    }
  }

  return null;
}

export function ensureAdminRequest(request: NextRequest) {
  const expectedSecret = process.env.ADMIN_SECRET;

  if (!expectedSecret) {
    return NextResponse.json(
      { error: "ADMIN_SECRET is not configured." },
      { status: 500 },
    );
  }

  const receivedSecret = extractSecret(request.headers.get("authorization"));

  if (receivedSecret !== expectedSecret) {
    return NextResponse.json(
      { error: "Unauthorized." },
      {
        status: 401,
        headers: {
          "WWW-Authenticate": 'Bearer realm="Bagel Atlas Admin"',
        },
      },
    );
  }

  return null;
}
