import logoStackedDark256 from "../../public/brand/logo-stacked-dark-256.webp";
import logoStackedDark384 from "../../public/brand/logo-stacked-dark-384.webp";
import logoTextWhite224 from "../../public/brand/logo-text-white-224.webp";
import logoTextWhite from "../../public/brand/logo-text-white.webp";
import logoWhite112 from "../../public/brand/logo-white-112.webp";
import logoWhite168 from "../../public/brand/logo-white-sm.webp";
import makeInIndia from "../../public/images/make-in-india.webp";
import startupIndia from "../../public/images/startup-india.webp";

// Pictures that are on the first screen or in the footer of every page, imported as files so the build gives them a name with a hash
// (/_next/static/media/name.HASH.webp). Such a file never changes under its name, so it is cached for a year (immutable), as the scripts and the fonts are.
// A file in /public keeps its name when it is replaced, so the host may only keep it for a few days (PageSpeed: "efficient cache lifetimes").
// width and height are those of the original files (600x468, 700x277, 600x642): they only give the shape of the picture, so the page measures exactly as before.
// The two sizes of a logo are for a srcset: the browser takes the smaller one on a normal screen and the bigger one on a phone with a very sharp screen.

/** the mark of the header, shown 56 x 44 px */
export const HEADER_MARK = { src: logoWhite168.src, srcSet: `${logoWhite112.src} 112w, ${logoWhite168.src} 168w`, width: 600, height: 468 };
/** the word We3vision of the header, shown 112 x 44 px */
export const HEADER_TEXT = { src: logoTextWhite.src, srcSet: `${logoTextWhite224.src} 224w, ${logoTextWhite.src} 350w`, width: 700, height: 277 };
/** the stacked logo of the footer, shown 128 px wide */
export const FOOTER_LOGO = { src: logoStackedDark384.src, srcSet: `${logoStackedDark256.src} 256w, ${logoStackedDark384.src} 384w`, width: 600, height: 642 };

const BY_PATH: Record<string, string> = {
  "/images/make-in-india.webp": makeInIndia.src,
  "/images/startup-india.webp": startupIndia.src,
};
/** the hashed address of a /public picture that has one (the recognitions of the hero); any other address is returned as it is */
export const hashedSrc = (path: string) => BY_PATH[path] ?? path;
