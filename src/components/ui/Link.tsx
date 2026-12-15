import NextLink from "next/link";
import type { ComponentProps } from "react";

// Static hosting has no server to resolve a new match ID after the build.
export default function Link({href, ...props}: ComponentProps<typeof NextLink>) {
  if (process.env.NEXT_PUBLIC_PAGES_PATH && typeof href === "string") {
    const match = href.match(/^\/(matches|players|teams|leagues)\/([^/?#]+)$/);
    if (match) href = `/${match[1]}/?id=${encodeURIComponent(match[2])}`;
  }
  return <NextLink {...props} href={href}/>;
}
