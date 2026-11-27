import { mediaUrl } from "../../data/collection";
import type { ImgHTMLAttributes } from "react";
type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "srcSet"> & {
  asset: string;
  sizes: string;
  alt: string;
};
export function ResponsiveImage({ asset, ...props }: Props) {
  if (asset.startsWith("media-"))
    return <img {...props} decoding="async" src={mediaUrl(asset)} />;
  const hero = ["running", "outdoor", "football"].includes(asset);
  const widths = hero ? [400, 800, 1200] : [400, 800];
  return (
    <img
      {...props}
      decoding="async"
      src={"/images/" + asset + ".jpg"}
      srcSet={widths
        .map((w) => "/images/" + asset + "-" + w + ".webp " + w + "w")
        .join(", ")}
    />
  );
}
