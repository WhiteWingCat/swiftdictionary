import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { structuralErrors, semanticReview } from "./qa.ts";

type Job = { id:number; content_type:string; source_id:string; source_revision:string; source_language:string; target_language:string; source_payload:Record<string,unknown>; attempts:number };
const headers = { "Content-Type":"application/json", "Access-Control-Allow-Origin":"null", "Access-Control-Allow-Headers":"authorization, apikey, content-type", "Access-Control-Allow-Methods":"POST, OPTIONS" };
const reply = (status:number, body:unknown) => new Response(JSON.stringify(body), {status,headers});

async function translate(job:Job,key:string,base:string,model:string,qaModel:string) {
 const system=[
  "You are a professional multilingual educational-content translator.",
  "Translate natural-language string values from "+job.source_language+" to "+job.target_language+".",
  "Return only valid JSON. Preserve every key, identifier, code, array length/order, number, boolean and null exactly.",
  "Translate natural-language values only. Never change answer semantics, correct option IDs, codes, question types or difficulty metadata.",
  "Preserve sense distinctions, register, examples and punctuation. Never invent, omit or summarize content.",
  job.content_type==="lesson" ? "For lesson content, preserve target-language vocabulary, headwords, phrases, pinyin, pronunciation, answer values and learning targets exactly; translate titles, summaries, prompts, instructional prose, practice instructions, options, explanations and examples." : job.content_type==="daily_learning_item" ? "For Daily Learning content, preserve vocabulary headwords, parts of speech, phonetic forms, topic/category identifiers, difficulty and record identity exactly. Translate only the supplied supporting titles, explanations, examples and question prompts; do not add answer choices or alter assessment structure." : job.content_type==="flashcard_item" ? "For Flashcards, preserve learning-language headwords and phrases, Pinyin, parts of speech, difficulty, available modes and card identity exactly. Translate only the supplied definitions and example sentences." : ""
 ].join("\n");
 const response=await fetch(base.replace(/\/$/,"")+"/chat/completions",{
  method:"POST",headers:{"Authorization":"Bearer "+key,"Content-Type":"application/json"},
  body:JSON.stringify({model,temperature:0.1,max_tokens:4096,response_format:{type:"json_object"},messages:[
   {role:"system",content:system},{role:"user",content:"Translate this JSON:\n"+JSON.stringify(job.source_payload)}
  ]}),signal:AbortSignal.timeout(45000)
 });
 if(!response.ok) throw new Error("Provider HTTP "+response.status);
 const body=await response.json(),content=body?.choices?.[0]?.message?.content;
 if(typeof content!=="string") throw new Error("Provider returned no content");
 let parsed:unknown;try{parsed=JSON.parse(content);}catch{throw new Error("Provider returned invalid JSON");}
 const errors=structuralErrors(job.source_payload,parsed,job.source_language,job.target_language,job.content_type);
 if(errors.length) throw new Error("Structural QA: "+errors.slice(0,6).join("; "));
 await semanticReview(job,parsed,key,base,qaModel);
 return parsed;
}

Deno.serve(async(req:Request)=>{
 if(req.method==="OPTIONS") return new Response("ok",{headers});
 if(req.method!=="POST") return reply(405,{error:"Method not allowed"});
 if(Deno.env.get("TRANSLATION_WORKER_ENABLED")!=="true") return reply(503,{error:"Worker disabled"});
 const url=Deno.env.get("SUPABASE_URL"),service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
 const key=Deno.env.get("TRANSLATION_PROVIDER_API_KEY"),base=Deno.env.get("TRANSLATION_PROVIDER_BASE_URL");
 const model=Deno.env.get("TRANSLATION_PROVIDER_MODEL");
 const semanticQaEnabled=Deno.env.get("TRANSLATION_SEMANTIC_QA_ENABLED")==="true";
 const qaModel=Deno.env.get("TRANSLATION_SEMANTIC_QA_MODEL");
 const dailyBudget=Math.max(0,Math.min(10000,Number(Deno.env.get("TRANSLATION_MAX_JOBS_PER_DAY")||0)));
 if(!url||!service||!key||!base||!model||!semanticQaEnabled||!qaModel||qaModel===model) return reply(503,{error:"Worker configuration incomplete; semantic QA must be explicitly enabled with a distinct reviewer model"});
 if(dailyBudget===0) return reply(503,{error:"A positive daily job budget is required."});
 if(req.headers.get("apikey")!==service) return reply(403,{error:"Service API key required"});
 const db=createClient(url,service,{auth:{persistSession:false,autoRefreshToken:false}});
 const workerId=crypto.randomUUID();
 const batch=Math.min(2,Math.max(1,Number(Deno.env.get("TRANSLATION_WORKER_BATCH_SIZE")||1)));
 const {data:jobs,error}=await db.rpc("u311_claim_translation_jobs",{p_worker_id:workerId,p_batch_size:batch,p_daily_budget:dailyBudget});
 if(error) return reply(500,{error:"Could not claim jobs"});
 const results=await Promise.all(((jobs||[]) as Job[]).map(async(job)=>{
  try{
   const translated=await translate(job,key,base,model,qaModel);
   const {data:ok,error:publishError}=await db.rpc("u311_publish_translation_job",{
    p_job_id:job.id,p_worker_id:workerId,p_translated_payload:translated,
    p_qa_version:"u3.11-structural-semantic-1",p_provider_profile:"translator="+model+"|semantic_qa="+qaModel
   });
   if(publishError) throw new Error("Publish failed");
   return {id:job.id,status:ok?"published":"superseded"};
  }catch(e){
   const message=e instanceof Error?e.message:"Unknown failure";
   await db.rpc("u311_fail_translation_job",{
    p_job_id:job.id,p_worker_id:workerId,p_error:message,
    p_retry_seconds:Math.min(86400,30*(2**Math.min(job.attempts,10)))
   });
   return {id:job.id,status:"failed_or_retried"};
  }
 }));
 return reply(200,{claimed:(jobs||[]).length,results});
});