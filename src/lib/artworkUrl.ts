/** Use the Pages build's artwork fingerprint even when the asset ID stays the same. */
export function artworkUrl(path: string) {
  const version = process.env.NEXT_PUBLIC_ART_VERSION;
  return (process.env.NEXT_PUBLIC_PAGES_PATH ?? "") + path + (version ? "?v=" + version : "");
}
