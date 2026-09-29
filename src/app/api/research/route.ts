import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { ensureAdminRequest } from "@/lib/admin-auth";
import { ingestManualResearch } from "@/lib/research";

const researchRequestSchema = z.object({
  cityName: z.string().trim().min(1),
  cityId: z.number().int().positive(),
  rawJson: z.string().trim().min(2),
});

export async function POST(request: NextRequest) {
  const unauthorizedResponse = ensureAdminRequest(request);

  if (unauthorizedResponse) {
    return unauthorizedResponse;
  }

  try {
    const payload = researchRequestSchema.parse(await request.json());
    const result = await ingestManualResearch(payload);

    return NextResponse.json(result);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Research request failed.";

    return NextResponse.json({ error: message }, { status: 400 });
  }
}
