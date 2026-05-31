import { PublicItemView } from "@/features/public-menu/components/public-item-view";

interface PageProps {
  params: Promise<{ slug: string; itemSlug: string }>;
}

export default async function PublicItemPage({ params }: PageProps) {
  const { slug, itemSlug } = await params;
  return <PublicItemView slug={slug} itemSlug={itemSlug} />;
}
