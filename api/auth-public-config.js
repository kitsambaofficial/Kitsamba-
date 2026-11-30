// KITSAMBA AI public browser configuration.
// Never return Supabase service-role/secret keys. Only publishable or anon keys
// are intended for client-side use; database permissions must rely on Supabase RLS.
const PROJECT_URL = "https://jvyhvnkfwxumwsbtxmve.supabase.co";
function safePublicKey(raw) {
  const key=String(raw||"").trim();
  if(/^sb_publishable_[A-Za-z0-9_-]{12,}$/.test(key))return key;
  if(!/^eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(key))return "";
  try {
    const payload=JSON.parse(Buffer.from(key.split(".")[1],"base64url").toString("utf8"));
    return payload.role==="anon"?key:"";
  } catch {return ""}
}
export default function handler(req,res) {
  res.setHeader("Content-Type","application/json; charset=utf-8");
  res.setHeader("Cache-Control","no-store, max-age=0");
  res.setHeader("X-Content-Type-Options","nosniff");
  if(req.method!=="GET")return res.status(405).json({error:"GET only"});
  const key=safePublicKey(process.env.SUPABASE_PUBLISHABLE_KEY||process.env.SUPABASE_ANON_KEY);
  if(!key)return res.status(200).json({configured:false,provider:"supabase"});
  return res.status(200).json({configured:true,provider:"supabase",url:PROJECT_URL,publishableKey:key});
}
