import { apiClient, apiPost } from "@/lib/api/client";
import type { MainQrCode } from "@/types/models";

/** POST /qr-codes/main — generate the restaurant's main menu QR poster (PNG data URL). */
export function generateMainQr() {
  return apiPost<MainQrCode>("/qr-codes/main");
}

/** Fetch a QR poster PNG from the API and trigger a browser download. */
async function downloadPoster(url: string, filename: string) {
  const res = await apiClient.get(url, { responseType: "blob" });
  const blobUrl = URL.createObjectURL(res.data as Blob);
  const a = document.createElement("a");
  a.href = blobUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(blobUrl);
}

/** GET /qr-codes/main/download — main QR poster as PNG. */
export function downloadMainQr() {
  return downloadPoster("/qr-codes/main/download", "main-qr.png");
}

/** GET /qr-codes/tables/:tableId/download — table QR poster as PNG. */
export function downloadTableQr(tableId: string, tableName?: string) {
  const safe = (tableName ?? tableId).replace(/[^a-z0-9]+/gi, "-").toLowerCase();
  return downloadPoster(
    `/qr-codes/tables/${tableId}/download`,
    `table-${safe}-qr.png`,
  );
}
