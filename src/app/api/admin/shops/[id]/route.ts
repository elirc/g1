import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { ensureAdminRequest } from "@/lib/admin-auth";
import { getAdminShopById } from "@/lib/data";
import { deleteShopById } from "@/lib/research";
import { updateShopByIdStore } from "@/lib/store";

const mentionSchema = z.object({
  publication: z.string().trim().min(1),
  publicationTier: z.enum(["major", "local", "blogger"]),
  articleTitle: z.string().trim().nullable(),
  articleUrl: z.string().url().nullable(),
  publishedAt: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .nullable(),
  excerpt: z.string().trim().min(1),
  sentiment: z.enum([
    "highly_praised",
    "recommended",
    "mentioned",
    "mixed",
  ]),
});

const updateShopSchema = z.object({
  name: z.string().trim().min(1),
  neighborhood: z.string().trim().nullable(),
  address: z.string().trim().nullable(),
  priceRange: z.enum(["$", "$$", "$$$"]).nullable(),
  orderStyle: z.enum(["counter", "sit-down", "both"]).nullable(),
  specialties: z.array(z.string()),
  editorialSummary: z.string().trim().nullable(),
  hours: z.record(z.string(), z.string().nullable()).nullable(),
  website: z.string().url().nullable(),
  instagram: z.string().trim().nullable(),
  isPublished: z.boolean(),
  sourceMentions: z.array(mentionSchema),
});

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(request: NextRequest, context: RouteContext) {
  const unauthorizedResponse = ensureAdminRequest(request);

  if (unauthorizedResponse) {
    return unauthorizedResponse;
  }

  const { id } = await context.params;
  const shop = await getAdminShopById(Number(id));

  if (!shop) {
    return NextResponse.json({ error: "Shop not found." }, { status: 404 });
  }

  return NextResponse.json({ shop });
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const unauthorizedResponse = ensureAdminRequest(request);

  if (unauthorizedResponse) {
    return unauthorizedResponse;
  }

  try {
    const { id } = await context.params;
    const shopId = Number(id);
    const payload = updateShopSchema.parse(await request.json());
    const updatedShop = await updateShopByIdStore(shopId, payload);

    if (!updatedShop) {
      return NextResponse.json({ error: "Shop not found." }, { status: 404 });
    }
    return NextResponse.json({ shop: updatedShop });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to update shop.";

    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  const unauthorizedResponse = ensureAdminRequest(request);

  if (unauthorizedResponse) {
    return unauthorizedResponse;
  }

  const { id } = await context.params;
  const shopId = Number(id);
  const shop = await deleteShopById(shopId);

  if (!shop) {
    return NextResponse.json({ error: "Shop not found." }, { status: 404 });
  }

  return NextResponse.json({ shop });
}
