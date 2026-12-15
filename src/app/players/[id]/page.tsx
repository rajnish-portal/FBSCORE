import {LoadingState} from "@/components/ui/States";
import {PlayerView} from "@/components/views/PlayerView";
import { Suspense } from "react";
import {notFound} from "next/navigation";
import {connection} from "next/server";
import {getOverview} from "@/lib/football";
async function PageContent({params}:{params:Promise<{id:string}>}){
 await connection();
 const {id}=await params;
 const p=(await getOverview()).players.find(player=>player.id===id);
 if(!p)notFound();
  return <PlayerView p={p} />;
}

export default function Page(props:{params:Promise<{id:string}>}) {
  return <Suspense fallback={<LoadingState/>}><PageContent {...props}/></Suspense>;
}
