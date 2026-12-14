"use client";
export function Photo({src,alt="",size=32}:{src:string|null;alt?:string;size?:number}) {
  if(!src?.startsWith("https://"))return null;
  // The provider supplies complete HTTPS asset URLs for each club and player.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} width={size} height={size} loading="lazy" onError={e=>{e.currentTarget.hidden=true}} style={{width:size,height:size,objectFit:"contain",flexShrink:0}}/>;
}
