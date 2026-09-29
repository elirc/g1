import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { ensureAdminRequest } from "@/lib/admin-auth";
import { getAdminCitiesOverview } from "@/lib/data";
import { upsertCity } from "@/lib/research";
import { cleanNullableText, createSlug } from "@/lib/utils";

const citySchema = z.object({
  name: z.string().trim().min(1),
  slug: z.string().trim().optional(),
  state: z.string().trim().min(2).max(2),
  description: z.string().trim().optional().nullable(),
});

export async function GET(request: NextRequest) {
  const unauthorizedResponse = ensureAdminRequest(request);

  if (unauthorizedResponse) {
    return unauthorizedResponse;
  }

  const cities = await getAdminCitiesOverview();
  return NextResponse.json({ cities });
}

export async function POST(request: NextRequest) {
  const unauthorizedResponse = ensureAdminRequest(request);

  if (unauthorizedResponse) {
    return unauthorizedResponse;
  }

  try {
    const payload = citySchema.parse(await request.json());

    const city = await upsertCity({
      name: payload.name,
      slug: createSlug(payload.slug || payload.name),
      state: payload.state.toUpperCase(),
      description: cleanNullableText(payload.description),
    });

    return NextResponse.json({ city }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to save city.";

    return NextResponse.json({ error: message }, { status: 400 });
  }
}
