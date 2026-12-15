import { SiteFooter } from "@/components/ui/SiteFooter";

export default function PolicyLayout({children}: {children: React.ReactNode}) {
  return <div className="app-frame"><main>{children}</main><SiteFooter /></div>;
}
