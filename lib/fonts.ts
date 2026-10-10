import { Noto_Sans_Myanmar } from "next/font/google";

// Myanmar-script font, used when drawing QR posters on a canvas so the output
// looks identical regardless of the fonts installed on the user's machine.
export const notoMyanmar = Noto_Sans_Myanmar({
  variable: "--font-myanmar",
  subsets: ["myanmar", "latin"],
  weight: ["400", "700"],
  preload: false,
});
