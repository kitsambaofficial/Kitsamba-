// Vercel Node.js adapter for the existing KITSAMBA private AI functions.
// Keep provider keys in Vercel Environment Variables, never client-side HTML.
import chat from "../netlify/functions/chat.mjs";

export default async function handler(req, res) {
  try {
    const origin = req.headers.host ? `https://${req.headers.host}` : "https://kitsambaofficial.github.io";
    const url = new URL(req.url || "/api/chat", origin);
    const method = req.method || "GET";
    const body = method === "GET" || method === "HEAD" || method === "OPTIONS" ? undefined
      : typeof req.body === "string" ? req.body
      : Buffer.isBuffer(req.body) ? req.body
      : JSON.stringify(req.body ?? {});
    const request = new Request(url, {
      method,
      headers: new Headers(req.headers),
      ...(body !== undefined ? { body } : {})
    });
    const response = await chat(request);
    response.headers.forEach((value,key) => res.setHeader(key,value));
    res.status(response.status).send(await response.text());
  } catch (err) {
    console.error("KITSAMBA Vercel chat adapter:", err?.name || "Error");
    res.status(503).json({error:"KITSAMBA AI is temporarily unavailable. Please try again."});
  }
}
