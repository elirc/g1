import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { ensureAdminRequest } from "@/lib/admin-auth";
import { deleteCityById } from "@/lib/research";
import { cleanNullableText, createSlug } from "@/lib/utils";
import { updateCityByIdStore } from "@/lib/store";

const cityUpdateSchema = z.object({
  name: z.string().trim().min(1),
  slug: z.string().trim().optional(),
  state: z.string().trim().min(2).max(2),
  description: z.string().trim().optional().nullable(),
});

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: NextRequest, context: RouteContext) {
  const unauthorizedResponse = ensureAdminRequest(request);

  if (unauthorizedResponse) {
    return unauthorizedResponse;
  }

  try {
    const { id } = await context.params;
    const cityId = Number(id);
    const payload = cityUpdateSchema.parse(await request.json());
    const city = await updateCityByIdStore(cityId, {
      name: payload.name,
      slug: createSlug(payload.slug || payload.name),
      state: payload.state.toUpperCase(),
      description: cleanNullableText(payload.description),
    });

    if (!city) {
      return NextResponse.json({ error: "City not found." }, { status: 404 });
    }

    return NextResponse.json({ city });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to update city.";

    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  const unauthorizedResponse = ensureAdminRequest(request);

  if (unauthorizedResponse) {
    return unauthorizedResponse;
  }

  const { id } = await context.params;
  const cityId = Number(id);
  const city = await deleteCityById(cityId);

  if (!city) {
    return NextResponse.json({ error: "City not found." }, { status: 404 });
  }

  return NextResponse.json({ city });
}
