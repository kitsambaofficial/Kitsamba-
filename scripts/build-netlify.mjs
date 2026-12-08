import { mkdir, readdir, cp, copyFile, rm, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const root=process.cwd(), dist=join(root,"dist");
await rm(dist,{recursive:true,force:true});
await mkdir(dist,{recursive:true});
const entries=await readdir(root,{withFileTypes:true});
for(const entry of entries){
  if(entry.isFile() && (entry.name.endsWith(".html") || entry.name==="ads.txt" || entry.name==="robots.txt" || entry.name==="sitemap.xml" || entry.name==="favicon.png" || entry.name==="manifest.webmanifest" || entry.name==="sw.js" || entry.name==="ai-sw.js" || entry.name==="ai-robots.txt" || entry.name==="ai-sitemap.xml")){
    await copyFile(join(root,entry.name),join(dist,entry.name));
  } else if(entry.isDirectory() && ["assets","Images","Videos"].includes(entry.name)){
    await cp(join(root,entry.name),join(dist,entry.name),{recursive:true});
  }
}
// Publish a real root favicon.ico for crawlers and browsers that probe the
// conventional URL. The existing public favicon.png URL remains stable,
// preserving Google's ability to discover the previously submitted icon.
const png=await readFile(join(dist,"favicon.png"));
if(png.subarray(0,8).toString("hex")!=="89504e470d0a1a0a")
  throw new Error("KITSAMBA favicon.png must be a valid PNG");
const w=png.readUInt32BE(16),h=png.readUInt32BE(20);
if(w!==h||w<48||w>256)
  throw new Error("KITSAMBA favicon must be a square PNG between 48 and 256 pixels");
const icoHeader=Buffer.alloc(22);
icoHeader.writeUInt16LE(1,2); // ICO image type
icoHeader.writeUInt16LE(1,4); // one image
icoHeader[6]=w===256?0:w;
icoHeader[7]=h===256?0:h;
icoHeader.writeUInt16LE(1,10);
icoHeader.writeUInt16LE(32,12);
icoHeader.writeUInt32LE(png.length,14);
icoHeader.writeUInt32LE(22,18);
await writeFile(join(dist,"favicon.ico"),Buffer.concat([icoHeader,png]));

console.log("KITSAMBA static pages built in dist/. The AI function deploys separately.");
