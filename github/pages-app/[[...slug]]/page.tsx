import { Suspense } from "react";
import { StaticSite } from "@/components/StaticSite";
import { SiteFooter } from "@/components/ui/SiteFooter";

export function generateStaticParams() {
  return [[], ...["matches","teams","players","leagues","news","statistics","settings","results","upcoming"].map(s => [s])].map(slug => ({ slug }));
}

export default function Page() {
  return (
    <div className="app-frame">
      <Suspense fallback={<main>Loading FBScore…</main>}><StaticSite /></Suspense>
      <SiteFooter />
    </div>
  );
}
