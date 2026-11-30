/*
 * KITSAMBA AI cloud conversation sync.
 * Existing device chats are always kept locally. Only authenticated Supabase
 * users can sync, and PostgreSQL RLS is the security boundary.
 */
(function(){
'use strict';
const MAX_CHATS=45,MAX_MESSAGES=100;
const safeTime=(value,fallback=Date.now())=>{
  const number=Number(value);
  return Number.isFinite(number)&&number>0&&number<253402300800000?number:fallback;
};
const iso=value=>new Date(safeTime(value)).toISOString();
const normalizeChat=value=>{
  if(!value||typeof value.id!=='string'||!Array.isArray(value.messages))return null;
  const time=safeTime(value.time);
  return {
    id:value.id.slice(0,100),
    title:String(value.title||'New conversation').slice(0,160),
    time,updatedAt:safeTime(value.updatedAt,time),
    messages:value.messages.slice(-MAX_MESSAGES)
      .filter(m=>m&&['user','assistant','error'].includes(m.role)&&typeof m.text==='string')
      .map(m=>({role:m.role,text:m.text.slice(0,16000)}))
  };
};
const fromRemote=row=>normalizeChat({
  id:row.chat_id,title:row.title,time:Date.parse(row.created_at),
  updatedAt:Date.parse(row.updated_at),messages:row.messages
});
const toRow=(chat,userId)=>{
  // Limit cloud payloads, without editing the full device-local copy.
  const messages=chat.messages.slice(-MAX_MESSAGES).map(m=>({role:m.role,text:m.text}));
  while(messages.length>1&&JSON.stringify(messages).length>650000)messages.shift();
  return {
    user_id:userId,chat_id:chat.id,title:chat.title||'New conversation',
    created_at:iso(chat.time),updated_at:iso(chat.updatedAt),
    deleted_at:null,messages
  };
};
const toDeletedRow=(chatId,time,userId)=>({
  user_id:userId,chat_id:chatId,title:'Deleted conversation',messages:[],
  created_at:iso(time),updated_at:iso(time),deleted_at:iso(time)
});
window.createKitsambaCloudHistory=function({getState,applyChats,onStatus}){
  let supabase=null,userId='guest',generation=0,timer=0,running=false;
  let tombstones=new Map();
  const key=()=>('kitsamba-ai-deleted-v1-'+userId);
  function loadDeleted(){
    try{
      const stored=JSON.parse(localStorage.getItem(key())||'[]');
      tombstones=new Map(Array.isArray(stored)?stored.filter(row=>
        Array.isArray(row)&&typeof row[0]==='string'&&row[0].length<=100&&safeTime(row[1],0)>0
      ).slice(-200):[]);
    }catch(e){tombstones=new Map()}
  }
  function persistDeleted(){
    try{
      localStorage.setItem(key(),JSON.stringify([...tombstones.entries()]
        .sort((a,b)=>a[1]-b[1]).slice(-200)));
    }catch(e){console.warn('Could not save chat deletion markers on this device')}
  }
  const current=()=>getState();
  function schedule(wait=700){
    if(!supabase||userId==='guest')return;
    clearTimeout(timer);timer=setTimeout(()=>void sync(),wait);
  }
  async function sync(){
    const state=current();
    if(!supabase||userId==='guest'||state.uid!==userId)return;
    if(running||state.sending){schedule(1200);return}
    running=true;const uid=userId,version=generation;
    onStatus('syncing');
    try{
      const {data,error}=await supabase.from('kitsamba_ai_chats')
        .select('chat_id,title,messages,created_at,updated_at,deleted_at')
        .order('updated_at',{ascending:false}).limit(250);
      if(error)throw error;
      if(uid!==userId||version!==generation||current().uid!==uid)return;
      if(current().sending){schedule(1200);return}
      const localById=new Map(current().chats.map(normalizeChat).filter(Boolean).map(c=>[c.id,c]));
      const remoteById=new Map((data||[]).filter(r=>r&&typeof r.chat_id==='string').map(r=>[r.chat_id,r]));
      const ids=new Set([...remoteById.keys(),...localById.keys(),...tombstones.keys()]);
      const merged=[],uploads=[],deletions=new Map(tombstones);
      for(const chatId of ids){
        const local=localById.get(chatId),remote=remoteById.get(chatId);
        const localDeleted=Number(tombstones.get(chatId)||0);
        const remoteDeleted=remote?.deleted_at?Date.parse(remote.deleted_at)||0:0;
        // Once deleted, stale offline copies must not recreate the chat.
        if(localDeleted||remoteDeleted){
          const timestamp=Math.max(localDeleted,remoteDeleted);
          deletions.set(chatId,timestamp);
          if(localDeleted&&(!remote||!remoteDeleted||localDeleted>remoteDeleted)){
            uploads.push(toDeletedRow(chatId,timestamp,uid));
          }
          continue;
        }
        if(local&&!remote){merged.push(local);uploads.push(toRow(local,uid));continue}
        if(remote&&!local){const chat=fromRemote(remote);if(chat)merged.push(chat);continue}
        if(local&&remote){
          const remoteTime=Date.parse(remote.updated_at)||0;
          if(local.updatedAt>remoteTime+500){merged.push(local);uploads.push(toRow(local,uid))}
          else{const chat=fromRemote(remote);if(chat)merged.push(chat)}
        }
      }
      if(uid!==userId||version!==generation||current().uid!==uid)return;
      if(current().sending){schedule(1200);return}
      if(uploads.length){
        // The Supabase browser client uses only the publishable key + session.
        // RLS requires every upsert to have user_id === auth.uid().
        const {error:saveError}=await supabase.from('kitsamba_ai_chats')
          .upsert(uploads,{onConflict:'user_id,chat_id'});
        if(saveError)throw saveError;
      }
      if(uid!==userId||version!==generation||current().uid!==uid)return;
      if(current().sending){schedule(1200);return}
      tombstones=new Map([...deletions.entries()].sort((a,b)=>a[1]-b[1]).slice(-200));
      persistDeleted();
      applyChats(merged.sort((a,b)=>b.updatedAt-a.updatedAt).slice(0,MAX_CHATS));
      onStatus('synced');
    }catch(error){
      if(uid!==userId||version!==generation||current().uid!==uid)return;
      const code=String(error?.code||'');
      const message=String(error?.message||'');
      const missing=['42P01','PGRST205'].includes(code)
        ||/relation.+does not exist|schema cache|could not find the table/i.test(message);
      console.warn('KITSAMBA AI cloud history',code||error?.name||'Error');
      onStatus(missing?'setup':'offline');
    }finally{
      if(uid===userId&&version===generation)running=false;
    }
  }
  return {
    attach(client){supabase=client;if(userId!=='guest')schedule(80)},
    switchUser(nextId){
      generation++;clearTimeout(timer);running=false;
      userId=nextId||'guest';loadDeleted();
      onStatus(userId==='guest'?'device':'checking');
      if(userId!=='guest')schedule(90);
    },
    deleted(chatId){
      if(userId==='guest')return;
      tombstones.set(chatId,Date.now());persistDeleted();schedule(450);
    },
    changed(){schedule(750)},
    syncNow(){schedule(20)}
  };
};
})();
