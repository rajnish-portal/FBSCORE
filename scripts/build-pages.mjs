import {readdirSync,cpSync,mkdirSync,rmSync,symlinkSync,writeFileSync,readFileSync} from "node:fs";
import {resolve} from "node:path";
import {createHash} from "node:crypto";
import {spawnSync} from "node:child_process";
const root=process.cwd(), work=resolve(root,".pages-work");
rmSync(work,{recursive:true,force:true});mkdirSync(work);
for(const name of ["src","public","package.json","tsconfig.json","next.config.ts"])cpSync(resolve(root,name),resolve(work,name),{recursive:true});
cpSync(resolve(work,"src/app"),resolve(work,"src/original-app"),{recursive:true});
rmSync(resolve(work,"src/app"),{recursive:true});
cpSync(resolve(root,"github/pages-app"),resolve(work,"src/app"),{recursive:true});
for (const policy of ["terms", "data-sources", "advertising", "cookies", "privacy-policy", "about", "contact", "copyright-removal", "licenses"]) {
  const route = resolve(work, "src/app", policy);
  cpSync(resolve(root, "src/app", policy), route, { recursive: true });
  cpSync(resolve(root, "github/PolicyLayout.tsx"), resolve(route, "layout.tsx"));
}
cpSync(resolve(root,"github/postcss.config.mjs"),resolve(work,"postcss.config.mjs"));
symlinkSync(resolve(root,"node_modules"),resolve(work,"node_modules"),"dir");
const config=JSON.parse(readFileSync(resolve(root,"github/public-config.json"),"utf8"));
const env={...process.env,...config,PAGES_BUILD:"1",NEXT_PUBLIC_PAGES_PATH:process.env.NEXT_PUBLIC_PAGES_PATH||"/FBSCORE"};
// Studio replacements reuse filenames. Invalidate cached images when artwork changes,
// including on scheduled Pages builds that may run without a new Git commit.
const artHash = createHash("sha256");
const publicDir = resolve(work, "public");
const files = readdirSync(publicDir, {recursive:true}).filter(name=>name.endsWith(".svg")).sort();
for (const file of files) artHash.update(file).update(readFileSync(resolve(publicDir, file)));
env.NEXT_PUBLIC_ART_VERSION = artHash.digest("hex").slice(0,16);
const result=spawnSync(resolve(root,"node_modules/.bin/next"),["build","--webpack"],{cwd:work,env,stdio:"inherit"});
if(result.status!==0)process.exit(result.status??1);
// A successful static export can still lack utilities if the CSS compiler is missing.
const cssDir=resolve(work,"out/_next/static/css");
const css=readdirSync(cssDir).filter(name=>name.endsWith(".css")).map(name=>readFileSync(resolve(cssDir,name),"utf8")).join("");
for(const selector of [".rounded-full",".bg-surface",".truncate",".items-center",".dashboard-hero"]){
 if(!css.includes(selector+"{") && !css.includes(selector+","))throw Error("Missing exported style: "+selector);
}
rmSync(resolve(root,"out"),{recursive:true,force:true});
cpSync(resolve(work,"out"),resolve(root,"out"),{recursive:true});
writeFileSync(resolve(root,"out/.nojekyll"),"");
