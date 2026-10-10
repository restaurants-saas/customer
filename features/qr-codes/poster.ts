import { notoMyanmar } from "@/lib/fonts";

/** Heading printed above every QR poster. */
export const QR_POSTER_HEADING =
  "ဤဆိုင်တွင် ရရှိနိုင်သော အစားအစာများနှင့်စျေးနှုန်းများ";

const WIDTH = 900;
const PADDING = 50;
const QR_SIZE = WIDTH - PADDING * 2;
// The center label covers ~6% of the QR — well inside error-correction level H (~30%).
const LABEL_MAX_W = QR_SIZE * 0.34;
const LABEL_MAX_H = QR_SIZE * 0.18;
const LABEL_PADDING = 14;
// Myanmar glyphs stack vertically, so lines need generous leading.
const LINE_HEIGHT = 1.6;
const TEXT_COLOR = "#111111";

type Fit = { size: number; lines: string[] };

function font(size: number) {
  return `700 ${size}px ${notoMyanmar.style.fontFamily}`;
}

/** Split into user-perceived characters so Myanmar clusters never break. */
function graphemes(text: string) {
  return Array.from(
    new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(text),
    (s) => s.segment,
  );
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function ellipsize(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
  if (ctx.measureText(text).width <= maxWidth) return text;
  const chars = graphemes(text);
  while (chars.length && ctx.measureText(`${chars.join("")}…`).width > maxWidth) {
    chars.pop();
  }
  return `${chars.join("")}…`;
}

/** Largest font size (≤ max) at which `text` fits the box; ellipsizes at `min`. */
function fitText(
  ctx: CanvasRenderingContext2D,
  text: string,
  box: { width: number; height: number; maxLines: number },
  max: number,
  min: number,
): Fit {
  for (let size = max; size >= min; size -= 2) {
    ctx.font = font(size);
    const lines = wrap(ctx, text, box.width);
    const fits =
      lines.length <= box.maxLines &&
      lines.length * size * LINE_HEIGHT <= box.height &&
      lines.every((l) => ctx.measureText(l).width <= box.width);
    if (fits) return { size, lines };
  }
  ctx.font = font(min);
  const lines = wrap(ctx, text, box.width).slice(0, box.maxLines);
  return { size: min, lines: lines.map((l) => ellipsize(ctx, l, box.width)) };
}

function drawLines(
  ctx: CanvasRenderingContext2D,
  { size, lines }: Fit,
  centerX: number,
  top: number,
) {
  ctx.font = font(size);
  ctx.fillStyle = TEXT_COLOR;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  lines.forEach((line, i) => {
    ctx.fillText(line, centerX, top + size * LINE_HEIGHT * (i + 0.5));
  });
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Couldn't load the QR image"));
    img.src = src;
  });
}

/**
 * Compose a printable QR poster: Myanmar heading on top and the restaurant
 * name in a white label at the center of the QR. Returns a PNG blob.
 */
export async function composeQrPoster({
  qr,
  restaurantName,
}: {
  /** QR image as a Blob (download endpoints) or a data URL (preview). */
  qr: Blob | string;
  restaurantName: string;
}): Promise<Blob> {
  const src = typeof qr === "string" ? qr : URL.createObjectURL(qr);
  try {
    const name = restaurantName.trim();
    const [img] = await Promise.all([
      loadImage(src),
      document.fonts.load(font(40), QR_POSTER_HEADING + name),
    ]);

    const measure = document.createElement("canvas").getContext("2d")!;
    const heading = fitText(
      measure,
      QR_POSTER_HEADING,
      { width: QR_SIZE, height: Infinity, maxLines: 2 },
      44,
      28,
    );
    const headingHeight = heading.lines.length * heading.size * LINE_HEIGHT;
    const qrTop = PADDING + headingHeight + 16;

    const canvas = document.createElement("canvas");
    canvas.width = WIDTH;
    canvas.height = qrTop + QR_SIZE + PADDING;
    const ctx = canvas.getContext("2d")!;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawLines(ctx, heading, WIDTH / 2, PADDING);

    ctx.imageSmoothingEnabled = false; // keep QR modules crisp when scaling
    ctx.drawImage(img, PADDING, qrTop, QR_SIZE, QR_SIZE);

    if (name) {
      const label = fitText(
        ctx,
        name,
        {
          width: LABEL_MAX_W - LABEL_PADDING * 2,
          height: LABEL_MAX_H - LABEL_PADDING * 2,
          maxLines: 2,
        },
        40,
        16,
      );
      ctx.font = font(label.size);
      const textW = Math.max(...label.lines.map((l) => ctx.measureText(l).width));
      const textH = label.lines.length * label.size * LINE_HEIGHT;
      const boxW = Math.min(LABEL_MAX_W, textW + LABEL_PADDING * 2);
      const boxH = Math.min(LABEL_MAX_H, textH + LABEL_PADDING * 2);
      const cx = WIDTH / 2;
      const cy = qrTop + QR_SIZE / 2;

      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.roundRect(cx - boxW / 2, cy - boxH / 2, boxW, boxH, 12);
      ctx.fill();
      drawLines(ctx, label, cx, cy - textH / 2);
    }

    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error("Couldn't create the PNG"))),
        "image/png",
      ),
    );
  } finally {
    if (typeof qr !== "string") URL.revokeObjectURL(src);
  }
}
