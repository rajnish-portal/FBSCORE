"use client";
import {useState} from "react";
import {Shield} from "lucide-react";

export function Photo({src,alt="",size=32}:{src:string|null;alt?:string;size?:number}) {
 const [failed,setFailed]=useState<string|null>(null);
 if(!src?.startsWith("https://")||failed===src)return <Shield size={size} aria-hidden className="shrink-0 text-muted"/>;
 // eslint-disable-next-line @next/next/no-img-element
 return <img src={src} alt={alt} width={size} height={size} loading="lazy" onError={()=>setFailed(src)} style={{width:size,height:size,objectFit:"contain",flexShrink:0}}/>;
}
