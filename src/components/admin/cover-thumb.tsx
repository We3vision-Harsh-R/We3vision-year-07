import Image from "next/image";

// A small cover picture in an admin list. The pictures are kept in the database (/media/<id>) at full size (125 KB on average, 6.7 MB for the 53
// blog covers); a 64 px square needs about 3 KB, so the list asks Next for a small copy (it is made once and kept) instead of the original.
export function CoverThumb({ src, size = 64 }: { src: string; size?: number }) {
  if (src.startsWith("/") && !src.startsWith("//")) {
    return <Image src={src} alt="" width={size * 2} height={size * 2} sizes={`${size}px`} className="size-full object-cover" loading="lazy" />;
  }
  // eslint-disable-next-line @next/next/no-img-element -- an address outside this site cannot go through the image optimizer without being listed in the config
  return <img src={src} alt="" className="size-full object-cover" loading="lazy" />;
}
