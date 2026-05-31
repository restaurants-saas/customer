import { TableResolver } from "@/features/public-menu/components/table-resolver";

interface PageProps {
  params: Promise<{ qrToken: string }>;
}

export default async function TableQrPage({ params }: PageProps) {
  const { qrToken } = await params;
  return <TableResolver qrToken={qrToken} />;
}
