// Temporary live deployment smoke test. Remove immediately after verification.
import chat from "../netlify/functions/chat.mjs";
export default async function handler(req,res){
  if(req.method!=="GET")return res.status(405).end("Use GET");
  const url=new URL("https://kitsambawritesafrica.com/api/chat");
  const request=new Request(url,{
    method:"POST",
    headers:{"Content-Type":"application/json"},
    body:JSON.stringify({messages:[{role:"user",content:"Hello! Introduce KITSAMBA AI in one sentence."}]})
  });
  try {
    const response=await chat(request);
    const data=await response.json();
    res.setHeader("Cache-Control","no-store");
    return res.status(response.status).json({
      ok:response.ok,
      mode:data.mode||null,
      reply:typeof data.reply==="string"?data.reply.slice(0,280):null,
      error:data.error||null
    });
  }catch(error){
    console.error("KITSAMBA AI smoke test",error?.name||"Error");
    return res.status(500).json({ok:false,error:"Smoke test encountered an error."});
  }
}
