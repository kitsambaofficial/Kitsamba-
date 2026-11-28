import OpenAI from "openai";

// xAI Grok Imagine Image 2.0. The key belongs in Netlify's XAI_API_KEY secret, never in HTML.
const responseHeaders=(origin,allowed=true)=>({
  ...(allowed && origin ? {"Access-Control-Allow-Origin":origin} : {}),
  "Access-Control-Allow-Methods":"POST, OPTIONS",
  "Access-Control-Allow-Headers":"Content-Type",
  "Vary":"Origin",
  "Cache-Control":"no-store",
  "Content-Type":"application/json; charset=utf-8"
});
const json=(data,status,origin,allowed=true)=>
  new Response(JSON.stringify(data),{status,headers:responseHeaders(origin,allowed)});
const detectImageMime=base64=>{
  if(base64.startsWith("/9j/"))return "image/jpeg";
  if(base64.startsWith("iVBOR"))return "image/png";
  if(base64.startsWith("UklGR"))return "image/webp";
  return "image/png";
};
export default async request=>{
  const origin=request.headers.get("origin")||"";
  const ownOrigin=new URL(request.url).origin;
  const allowed=!origin || origin===ownOrigin || origin==="https://kitsambaofficial.github.io";
  if(!allowed)return json({error:"Image creation is available only through KITSAMBA."},403,origin,false);
  if(request.method==="OPTIONS")return new Response(null,{status:204,headers:responseHeaders(origin)});
  if(request.method!=="POST")return json({error:"Use POST to create an image."},405,origin);
  if(+request.headers.get("content-length")>4000)return json({error:"Your image description is too long."},413,origin);
  let body;
  try{
    const raw=await request.text();
    if(raw.length>4000)return json({error:"Your image description is too long."},413,origin);
    body=JSON.parse(raw);
  }catch{return json({error:"Invalid image request."},400,origin);}
  const prompt=typeof body?.prompt==="string"?body.prompt.trim():"";
  if(prompt.length<3||prompt.length>1500)return json({error:"Describe your image in 3–1500 characters."},400,origin);
  const ratios=["1:1","3:2","2:3","16:9","9:16"];
  const aspectRatio=ratios.includes(body.aspectRatio)?body.aspectRatio:"1:1";
  if(!process.env.XAI_API_KEY)return json({error:"Image creation is not activated yet. The xAI API key must be added privately on the server."},503,origin);
  try{
    const client=new OpenAI({
      apiKey:process.env.XAI_API_KEY,
      baseURL:"https://api.x.ai/v1",
      timeout:100000,
      maxRetries:0
    });
    const result=await client.images.generate({
      model:"grok-imagine-image-2.0",
      prompt,
      response_format:"b64_json",
      aspect_ratio:aspectRatio,
      resolution:"1k",
      quality:"medium",
      n:1
    });
    const base64=result?.data?.[0]?.b64_json;
    if(typeof base64!=="string"||!base64)return json({error:"The image service returned no image. Please try again."},502,origin);
    if(base64.length>5_000_000)return json({error:"The image exceeded the maximum size for a single response. Please try a simpler prompt."},502,origin);
    return json({
      image:"data:"+detectImageMime(base64)+";base64,"+base64,
      prompt,
      aspectRatio,
      model:"grok-imagine-image-2.0"
    },200,origin);
  }catch(error){
    const code=Number(error?.status)||503;
    if(code===429)return json({error:"Image requests are temporarily limited. Please wait before trying again."},429,origin);
    console.error("KITSAMBA image generation error",code,error?.name||"Error");
    return json({error:"Image generation is temporarily unavailable. Please try again."},503,origin);
  }
};
export const config={
  path:"/api/images",
  rateLimit:{windowLimit:2,windowSize:60,aggregateBy:["ip","domain"]}
};
