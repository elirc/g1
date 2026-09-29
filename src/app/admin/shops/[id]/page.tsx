import { ShopEditorClient } from "@/app/admin/_components/shop-editor-client";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function AdminShopDetailPage({ params }: PageProps) {
  const { id } = await params;
  return <ShopEditorClient shopId={Number(id)} />;
}
