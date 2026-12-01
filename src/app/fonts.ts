import { Bricolage_Grotesque, Instrument_Serif } from "next/font/google";

/** Display and text face. Variable: headings use the condensed width ("wdth" 75) and large optical size. */
export const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  axes: ["opsz", "wdth"],
});

/** Italic serif for accent words ("porteños", "Tanda"), like a hand-set word on a milonga poster. */
export const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

export const fontVariables = `${bricolage.variable} ${instrumentSerif.variable}`;
