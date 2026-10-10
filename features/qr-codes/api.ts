import { apiClient, apiPost } from "@/lib/api/client";
import { composeQrPoster } from "@/features/qr-codes/poster";
import type { MainQrCode } from "@/types/models";

/** POST /qr-codes/main — generate the restaurant's main menu QR (PNG data URL). */
export function generateMainQr() {
  return apiPost<MainQrCode>("/qr-codes/main");
}

/** Fetch a QR PNG, compose it into a poster and trigger a browser download. */
async function downloadPoster(url: string, filename: string, restaurantName: string) {
  const res = await apiClient.get(url, { responseType: "blob" });
  const poster = await composeQrPoster({ qr: res.data as Blob, restaurantName });
  const blobUrl = URL.createObjectURL(poster);
  const a = document.createElement("a");
  a.href = blobUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(blobUrl);
}

/** GET /qr-codes/main/download — main QR as PNG. */
export function downloadMainQr(restaurantName: string) {
  return downloadPoster("/qr-codes/main/download", "main-qr.png", restaurantName);
}

/** GET /qr-codes/tables/:tableId/download — table QR as PNG. */
export function downloadTableQr(
  tableId: string,
  restaurantName: string,
  tableName?: string,
) {
  const safe = (tableName ?? tableId).replace(/[^a-z0-9]+/gi, "-").toLowerCase();
  return downloadPoster(
    `/qr-codes/tables/${tableId}/download`,
    `table-${safe}-qr.png`,
    restaurantName,
  );
}
