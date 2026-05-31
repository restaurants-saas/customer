import { apiClient, apiPost } from "@/lib/api/client";
import type { MainQrCode } from "@/types/models";

/** POST /qr-codes/main — generate the restaurant's main menu QR (PNG data URL). */
export function generateMainQr() {
  return apiPost<MainQrCode>("/qr-codes/main");
}

/** Stream a QR PNG and trigger a browser download. */
async function downloadBlob(url: string, filename: string) {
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

/** GET /qr-codes/main/download — main QR as PNG. */
export function downloadMainQr() {
  return downloadBlob("/qr-codes/main/download", "main-qr.png");
}

/** GET /qr-codes/tables/:tableId/download — table QR as PNG. */
export function downloadTableQr(tableId: string, tableName?: string) {
  const safe = (tableName ?? tableId).replace(/[^a-z0-9]+/gi, "-").toLowerCase();
  return downloadBlob(
    `/qr-codes/tables/${tableId}/download`,
    `table-${safe}-qr.png`,
  );
}
