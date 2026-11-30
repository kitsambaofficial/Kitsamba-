import { mkdir, readdir, cp, copyFile, rm } from "node:fs/promises";
import { join } from "node:path";

const root=process.cwd(), dist=join(root,"dist");
await rm(dist,{recursive:true,force:true});
await mkdir(dist,{recursive:true});
const entries=await readdir(root,{withFileTypes:true});
for(const entry of entries){
  if(entry.isFile() && (entry.name.endsWith(".html") || entry.name==="robots.txt" || entry.name==="sitemap.xml" || entry.name==="favicon.png" || entry.name==="manifest.webmanifest" || entry.name==="sw.js" || entry.name==="ai-sw.js" || entry.name==="ai-robots.txt" || entry.name==="ai-sitemap.xml")){
    await copyFile(join(root,entry.name),join(dist,entry.name));
  } else if(entry.isDirectory() && ["assets","Images","Videos"].includes(entry.name)){
    await cp(join(root,entry.name),join(dist,entry.name),{recursive:true});
  }
}
console.log("KITSAMBA static pages built in dist/. The AI function deploys separately.");
