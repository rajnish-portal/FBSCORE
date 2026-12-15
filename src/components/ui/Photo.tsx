"use client";
import Image from "next/image";
import {useState} from "react";
import {Trophy} from "lucide-react";
import approved from "@/data/approved-competition-art.json";

const ids = new Set<string>(approved);
export function Photo({id,size=24}:{id:string;size?:number}) {
  const [failed,setFailed]=useState<string|null>(null);
  if (!ids.has(id) || !/^[a-z0-9_-]+$/i.test(id) || failed===id)
    return <Trophy size={size} aria-hidden className="shrink-0 text-amber-300"/>;
  return <Image src={(process.env.NEXT_PUBLIC_PAGES_PATH??"")+"/assets/competitions/"+id+".svg"}
    alt="" width={size} height={size} unoptimized onError={()=>setFailed(id)} />;
}
