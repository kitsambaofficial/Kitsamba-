// Temporary one-shot diagnostic for the Cloudflare service referenced by the supplied archive.
export default async function handler(req,res){
  if(req.method!=="GET")return res.status(405).json({error:"Use GET"});
  const endpoint="https://kwa-ai-backend.kitsambawritesafrica-ug.workers.dev";
  try{
    const response=await fetch(endpoint,{
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({messages:[{role:"user",content:"Say hello briefly."}]}),
      signal:AbortSignal.timeout(18000)
    });
    const text=await response.text();
    let body;try{body=JSON.parse(text)}catch{body={preview:text.slice(0,170)}}
    res.setHeader("Cache-Control","no-store");
    return res.status(200).json({reachable:true,status:response.status,hasReply:typeof body.reply==="string"&&body.reply.length>0,reply:typeof body.reply==="string"?body.reply.slice(0,140):null,error:typeof body.error==="string"?body.error.slice(0,140):null,other:body.preview||null});
  }catch(e){return res.status(200).json({reachable:false,kind:e?.name||"Error",message:String(e?.message||"").slice(0,180)})}
}