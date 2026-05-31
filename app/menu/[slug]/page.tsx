import type { Metadata } from "next";
import { PublicMenuView } from "@/features/public-menu/components/public-menu-view";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const name = slug
    .split("-")
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join(" ");
  return {
    title: `${name} — Menu`,
    description: `Browse the menu for ${name}.`,
  };
}

/**
 * Public menu page. Server component resolves the async `slug` param (Next 16)
 * and hands it to the client view, which fetches via the public API.
 */
export default async function PublicMenuPage({ params }: PageProps) {
  const { slug } = await params;
  return <PublicMenuView slug={slug} />;
}
