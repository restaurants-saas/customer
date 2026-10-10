import { notoMyanmar } from "@/lib/fonts";

/** Heading printed above every QR poster, one entry per line. */
export const QR_POSTER_HEADING = [
  "ဤဆိုင်တွင် ရရှိနိုင်သော",
  "အစားအစာများနှင့် စျေးနှုန်းများ",
];
const FOOTER = "SCAN TO VIEW MENU";

const WIDTH = 900;
const PADDING = 50;
const QR_SIZE = WIDTH - PADDING * 2;
// The center label covers ~8% of the QR — well inside error-correction level H (~30%).
const LABEL_MAX_W = QR_SIZE * 0.3;
const LABEL_MAX_H = QR_SIZE * 0.27;
const LABEL_PADDING = 26; // room inside the corner brackets
const LABEL_MAX_WORDS_STACKED = 3;
// Myanmar glyphs stack vertically, so lines need generous leading.
const LINE_HEIGHT = 1.6;
const TEXT_COLOR = "#111111";
const FOOTER_COLOR = "#555555";

type Weight = 400 | 700;
type Fit = { size: number; lines: string[] };
type Box = { width: number; height: number; maxLines: number };

function font(size: number, weight: Weight) {
  return `${weight} ${size}px ${notoMyanmar.style.fontFamily}`;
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

/**
 * Largest font size (≤ max) at which the lines fit the box; ellipsizes at `min`.
 * `split` turns the text into lines at the current font.
 */
function fitText(
  ctx: CanvasRenderingContext2D,
  split: (maxWidth: number) => string[],
  box: Box,
  weight: Weight,
  max: number,
  min: number,
): Fit {
  for (let size = max; size >= min; size -= 2) {
    ctx.font = font(size, weight);
    const lines = split(box.width);
    const fits =
      lines.length <= box.maxLines &&
      lines.length * size * LINE_HEIGHT <= box.height &&
      lines.every((l) => ctx.measureText(l).width <= box.width);
    if (fits) return { size, lines };
  }
  ctx.font = font(min, weight);
  const lines = split(box.width).slice(0, box.maxLines);
  return { size: min, lines: lines.map((l) => ellipsize(ctx, l, box.width)) };
}

function drawLines(
  ctx: CanvasRenderingContext2D,
  { size, lines }: Fit,
  weight: Weight,
  centerX: number,
  top: number,
) {
  ctx.font = font(size, weight);
  ctx.fillStyle = TEXT_COLOR;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  lines.forEach((line, i) => {
    ctx.fillText(line, centerX, top + size * LINE_HEIGHT * (i + 0.5));
  });
}

/** L-shaped marks at the four corners of a rect, like a viewfinder. */
function drawCornerBrackets(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  const inset = 10;
  const arm = Math.min(w, h) * 0.18;
  const [l, t, r, b] = [x + inset, y + inset, x + w - inset, y + h - inset];
  ctx.strokeStyle = TEXT_COLOR;
  ctx.lineWidth = 4;
  ctx.lineCap = "square";
  ctx.beginPath();
  for (const [cx, cy, dx, dy] of [
    [l, t, 1, 1],
    [r, t, -1, 1],
    [l, b, 1, -1],
    [r, b, -1, -1],
  ]) {
    ctx.moveTo(cx, cy + arm * dy);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + arm * dx, cy);
  }
  ctx.stroke();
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
 * Compose a printable QR poster: Myanmar heading on top, the restaurant name
 * in a bracketed label at the QR's center, and a "scan" hint below.
 * Returns a PNG blob.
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
      document.fonts.load(font(40, 700), QR_POSTER_HEADING.join("")),
      document.fonts.load(font(40, 400), name + FOOTER),
    ]);

    const measure = document.createElement("canvas").getContext("2d")!;
    const heading = fitText(
      measure,
      () => QR_POSTER_HEADING,
      { width: QR_SIZE, height: Infinity, maxLines: QR_POSTER_HEADING.length },
      700,
      56,
      28,
    );
    const headingHeight = heading.lines.length * heading.size * LINE_HEIGHT;
    const qrTop = PADDING + headingHeight;
    const footerY = qrTop + QR_SIZE + 30;

    const canvas = document.createElement("canvas");
    canvas.width = WIDTH;
    canvas.height = footerY + PADDING;
    const ctx = canvas.getContext("2d")!;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawLines(ctx, heading, 700, WIDTH / 2, PADDING);

    ctx.imageSmoothingEnabled = false; // keep QR modules crisp when scaling
    ctx.drawImage(img, PADDING, qrTop, QR_SIZE, QR_SIZE);

    if (name) {
      const words = name.split(/\s+/);
      const label = fitText(
        ctx,
        (maxWidth) =>
          words.length <= LABEL_MAX_WORDS_STACKED ? words : wrap(ctx, name, maxWidth),
        {
          width: LABEL_MAX_W - LABEL_PADDING * 2,
          height: LABEL_MAX_H - LABEL_PADDING * 2,
          maxLines: LABEL_MAX_WORDS_STACKED,
        },
        400,
        48,
        16,
      );
      ctx.font = font(label.size, 400);
      const textW = Math.max(...label.lines.map((l) => ctx.measureText(l).width));
      const textH = label.lines.length * label.size * LINE_HEIGHT;
      // Keep the label roughly square, like a viewfinder.
      const side = Math.max(textW, textH) + LABEL_PADDING * 2;
      const boxW = Math.min(LABEL_MAX_W, side);
      const boxH = Math.min(LABEL_MAX_H, side);
      const cx = WIDTH / 2;
      const cy = qrTop + QR_SIZE / 2;
      const x = cx - boxW / 2;
      const y = cy - boxH / 2;

      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.roundRect(x, y, boxW, boxH, 8);
      ctx.fill();
      drawCornerBrackets(ctx, x, y, boxW, boxH);
      drawLines(ctx, label, 400, cx, cy - textH / 2);
    }

    ctx.font = font(22, 400);
    ctx.fillStyle = FOOTER_COLOR;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    if ("letterSpacing" in ctx) ctx.letterSpacing = "2px";
    ctx.fillText(FOOTER, WIDTH / 2, footerY);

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
