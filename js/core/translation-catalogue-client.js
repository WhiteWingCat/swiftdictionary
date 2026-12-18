/* U3.11 — bounded read-only client for QA-published translation catalogue rows. */
(() => {
 "use strict";
 const MAX_IDS=200,TTL_MS=5*60*1000;
 let client=null;
 const cache=new Map(),inflight=new Map();
 const normalise=value=>String(value||"").trim().toLowerCase();
 const validCode=value=>/^[a-z]{2,3}$/.test(value);
 function configure(supabaseClient){
  if(!supabaseClient||typeof supabaseClient.rpc!=="function") throw new TypeError("A Supabase client with rpc() is required.");
  client=supabaseClient;
 }
 function keyFor(type,source,target,ids){
  return [type,source,target,[...ids].sort().join(",")].join("|");
 }
 async function fetchBatch(contentType,sourceLanguage,targetLanguage,sourceIds){
  if(!client) throw new Error("Translation catalogue client has not been configured.");
  if(!/^[a-z][a-z0-9_]{1,63}$/.test(contentType)) throw new TypeError("Invalid translation content type.");
  const source=normalise(sourceLanguage),target=normalise(targetLanguage);
  if(!validCode(source)||!validCode(target)||source===target) throw new TypeError("Distinct supported source and target language codes are required.");
  const ids=[...new Set((sourceIds||[]).map(x=>String(x||"").trim()).filter(Boolean))];
  if(!ids.length) return new Map();
  const result=new Map();
  for(let offset=0;offset<ids.length;offset+=MAX_IDS){
   const batch=ids.slice(offset,offset+MAX_IDS),key=keyFor(contentType,source,target,batch);
   const cached=cache.get(key);
   if(cached&&cached.expiresAt>Date.now()){for(const row of cached.rows)result.set(row.source_id,row);continue;}
   let pending=inflight.get(key);
   if(!pending){
    pending=(async()=>{
     const {data,error}=await client.rpc("u311_get_published_translations",{
      p_content_type:contentType,p_source_language:source,p_target_language:target,p_source_ids:batch
     });
     if(error) throw new Error("Published translation lookup failed: "+(error.message||"unknown error"));
     const rows=Array.isArray(data)?data:[];
     for(const row of rows){
      if(!row||row.content_type!==contentType||row.source_language!==source||row.target_language!==target
       ||!batch.includes(row.source_id)||!row.translated_payload||row.automated_qa_status==="failed")
       throw new Error("Published translation response failed client-side scope validation.");
     }
     cache.set(key,{rows,expiresAt:Date.now()+TTL_MS});
     return rows;
    })().finally(()=>inflight.delete(key));
    inflight.set(key,pending);
   }
   for(const row of await pending)result.set(row.source_id,row);
  }
  return result;
 }
 function invalidate(contentType,sourceLanguage,targetLanguage,sourceId){
  const prefix=[contentType,normalise(sourceLanguage),normalise(targetLanguage)].join("|")+"|";
  for(const key of cache.keys()) if(key.startsWith(prefix)&&(!sourceId||key.split("|").at(-1).split(",").includes(sourceId))) cache.delete(key);
 }
 const api=Object.freeze({configure,fetch:fetchBatch,invalidate,clear(){cache.clear();}});
 window.SWIFT_TRANSLATION_CATALOGUE_CLIENT=api;
})();