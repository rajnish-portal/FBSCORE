import {Suspense} from "react";
import {StaticSite} from "@/components/StaticSite";
export function generateStaticParams(){
 return [[],...["matches","teams","players","leagues","news","statistics","settings","results","upcoming"].map(s=>[s])].map(slug=>({slug}));
}
export default function Page(){
 return <Suspense fallback={<p>Loading FBScore…</p>}><StaticSite/></Suspense>;
}
