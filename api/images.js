// Vercel Node.js adapter for KITSAMBA AI image generation.
import images from "../netlify/functions/images.mjs";

export default async function handler(req, res) {
  try {
    const origin = req.headers.host ? `https://${req.headers.host}` : "https://kitsambaofficial.github.io";
    const url = new URL(req.url || "/api/images", origin);
    const method = req.method || "GET";
    const body = method === "GET" || method === "HEAD" || method === "OPTIONS" ? undefined
      : typeof req.body === "string" ? req.body
      : Buffer.isBuffer(req.body) ? req.body
      : JSON.stringify(req.body ?? {});
    const request = new Request(url,{
      method,
      headers:new Headers(req.headers),
      ...(body !== undefined ? {body} : {})
    });
    const response = await images(request);
    response.headers.forEach((value,key)=>res.setHeader(key,value));
    res.status(response.status).send(await response.text());
  } catch(err) {
    console.error("KITSAMBA Vercel image adapter:",err?.name||"Error");
    res.status(503).json({error:"Image generation is temporarily unavailable. Please try again."});
  }
}
