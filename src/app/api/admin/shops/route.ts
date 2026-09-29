import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { ensureAdminRequest } from "@/lib/admin-auth";
import { getAdminShopsOverview } from "@/lib/data";
import { createShop } from "@/lib/research";

const createShopSchema = z.object({
  cityId: z.number().int().positive(),
  name: z.string().trim().min(1),
  neighborhood: z.string().trim().optional().nullable(),
  address: z.string().trim().optional().nullable(),
  priceRange: z.enum(["$", "$$", "$$$"]).optional().nullable(),
  orderStyle: z.enum(["counter", "sit-down", "both"]).optional().nullable(),
  specialties: z.array(z.string()).optional(),
  editorialSummary: z.string().optional().nullable(),
  website: z.string().url().optional().nullable(),
  instagram: z.string().optional().nullable(),
});

export async function GET(request: NextRequest) {
  const unauthorizedResponse = ensureAdminRequest(request);

  if (unauthorizedResponse) {
    return unauthorizedResponse;
  }

  const shops = await getAdminShopsOverview();
  return NextResponse.json({ shops });
}

export async function POST(request: NextRequest) {
  const unauthorizedResponse = ensureAdminRequest(request);

  if (unauthorizedResponse) {
    return unauthorizedResponse;
  }

  try {
    const payload = createShopSchema.parse(await request.json());
    const shop = await createShop({
      cityId: payload.cityId,
      name: payload.name,
      neighborhood: payload.neighborhood ?? null,
      address: payload.address ?? null,
      priceRange: payload.priceRange ?? null,
      orderStyle: payload.orderStyle ?? null,
      specialties: payload.specialties ?? [],
      editorialSummary: payload.editorialSummary ?? null,
      website: payload.website ?? null,
      instagram: payload.instagram ?? null,
    });

    return NextResponse.json({ shop }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to create shop.";

    return NextResponse.json({ error: message }, { status: 400 });
  }
}
