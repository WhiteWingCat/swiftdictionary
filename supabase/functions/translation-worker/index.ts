import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

type Job = { id:number; content_type:string; source_id:string; source_revision:string; source_language:string; target_language:string; source_payload:Record<string,unknown>; attempts:number };
const headers = { "Content-Type":"application/json", "Access-Control-Allow-Origin":"null", "Access-Control-Allow-Headers":"authorization, apikey, content-type", "Access-Control-Allow-Methods":"POST, OPTIONS" };
const reply = (status:number, body:unknown) => new Response(JSON.stringify(body), {status,headers});
const isObject = (x:unknown):x is Record<string,unknown> => !!x && typeof x==="object" && !Array.isArray(x);

function structuralErrors(source:unknown,translated:unknown,sourceLanguage:string,targetLanguage:string,contentType:string):string[] {
 const errors:string[]=[];
 const lessonImmutable=new Set(["word","headword","term","targetWord","phrase","pinyin","reading","furigana","pronunciation","phonetic","audio","image","url","answer","answer_index","answerIndex","order","level"]);
 const immutableKey=(key:string)=>key==="id"||key==="code"||key==="question_type"||key==="difficulty"
  ||key==="correct_option_id"||key==="expected_boolean"||key==="accepted_answers"
  ||(contentType==="daily_learning_item"&&["topicId","part","category",...lessonImmutable].includes(key))
  ||(contentType==="flashcard_item"&&["word","pinyin","part","hskLevel","difficulty","availableModes","cardKind"].includes(key))
  ||key.endsWith("_id")||key.endsWith("_code")||key.endsWith("_revision")
  ||(contentType==="lesson"&&lessonImmutable.has(key));
 const placeholders=(value:string)=>value.match(/\{\{[^}]+\}\}|\{[A-Za-z0-9_.-]+\}|%[sd]|<\/?[A-Za-z][^>]*>/g)||[];
 const numbers=(value:string)=>value.match(/\d+(?:[.,]\d+)?/g)||[];
 const walk=(a:unknown,b:unknown,path:string,key=""):void=>{
  if(immutableKey(key)){
   if(JSON.stringify(a)!==JSON.stringify(b))errors.push(path+" is immutable metadata");
   return;
  }
  if(typeof a==="string"){
   if(typeof b!=="string"||!b.trim()){errors.push(path+" must be a non-empty string");return;}
   if(JSON.stringify([...placeholders(a)].sort())!==JSON.stringify([...placeholders(b)].sort()))errors.push(path+" must preserve placeholders and markup tokens");
   if(JSON.stringify([...numbers(a)].sort())!==JSON.stringify([...numbers(b)].sort()))errors.push(path+" must preserve numeric values");
   const substantial=[...a].length>=4,sourceLatin=/[A-Za-z]/.test(a),sourceHan=/\p{Script=Han}/u.test(a);
   if(substantial&&(targetLanguage==="ja"||targetLanguage==="zh")&&sourceLatin&&!(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(b)))errors.push(path+" appears untranslated for the requested CJK target");
   if(substantial&&(targetLanguage==="en"||targetLanguage==="ms")&&sourceHan&&!/[A-Za-z]/.test(b))errors.push(path+" appears untranslated for the requested Latin-script target");
   if(substantial&&targetLanguage==="ja"&&sourceLanguage==="zh"&&sourceHan&&!/[\p{Script=Hiragana}\p{Script=Katakana}]/u.test(b))errors.push(path+" appears untranslated from Chinese into Japanese");
   return;
  }
  if(typeof a==="number"||typeof a==="boolean"||a===null){if(a!==b)errors.push(path+" must preserve its non-text value");return;}
  if(Array.isArray(a)){
   if(!Array.isArray(b)||a.length!==b.length){errors.push(path+" must preserve array length");return;}
   a.forEach((value,index)=>walk(value,b[index],path+"["+index+"]",key));return;
  }
  if(isObject(a)){
   if(!isObject(b)){errors.push(path+" must remain an object");return;}
   const sourceKeys=Object.keys(a).sort(),translatedKeys=Object.keys(b).sort();
   if(sourceKeys.join("|")!==translatedKeys.join("|"))errors.push(path+" must preserve exact keys");
   sourceKeys.forEach(childKey=>walk(a[childKey],b[childKey],path+"."+childKey,childKey));return;
  }
  if(typeof a!==typeof b)errors.push(path+" must preserve value type");
 };
 walk(source,translated,"payload");
 const naturalStrings:string[]=[];
 const collect=(value:unknown,key="")=>{
  if(typeof value==="string"){if(!immutableKey(key))naturalStrings.push(value);}
  else if(Array.isArray(value))value.forEach(item=>collect(item,key));
  else if(isObject(value))Object.entries(value).forEach(([childKey,childValue])=>collect(childValue,childKey));
 };
 collect(translated);
 const sample=naturalStrings.join(" ");
 const targetScript=targetLanguage==="ja"?/[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u
  :targetLanguage==="zh"?/[\p{Script=Han}]/u:/[A-Za-z]/;
 if(!targetScript.test(sample))errors.push("Translated natural-language fields do not contain expected target-language script.");
 return errors;
}

async function translate(job:Job,key:string,base:string,model:string) {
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
 return parsed;
}

Deno.serve(async(req:Request)=>{
 if(req.method==="OPTIONS") return new Response("ok",{headers});
 if(req.method!=="POST") return reply(405,{error:"Method not allowed"});
 if(Deno.env.get("TRANSLATION_WORKER_ENABLED")!=="true") return reply(503,{error:"Worker disabled"});
 const url=Deno.env.get("SUPABASE_URL"),service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
 const key=Deno.env.get("TRANSLATION_PROVIDER_API_KEY"),base=Deno.env.get("TRANSLATION_PROVIDER_BASE_URL");
 const model=Deno.env.get("TRANSLATION_PROVIDER_MODEL");
 const dailyBudget=Math.max(0,Math.min(10000,Number(Deno.env.get("TRANSLATION_MAX_JOBS_PER_DAY")||0)));
 if(!url||!service||!key||!base||!model) return reply(503,{error:"Worker configuration incomplete"});
 if(dailyBudget===0) return reply(503,{error:"A positive daily job budget is required."});
 if(req.headers.get("apikey")!==service) return reply(403,{error:"Service API key required"});
 const db=createClient(url,service,{auth:{persistSession:false,autoRefreshToken:false}});
 const workerId=crypto.randomUUID();
 const batch=Math.min(2,Math.max(1,Number(Deno.env.get("TRANSLATION_WORKER_BATCH_SIZE")||1)));
 const {data:jobs,error}=await db.rpc("u311_claim_translation_jobs",{p_worker_id:workerId,p_batch_size:batch,p_daily_budget:dailyBudget});
 if(error) return reply(500,{error:"Could not claim jobs"});
 const results=await Promise.all(((jobs||[]) as Job[]).map(async(job)=>{
  try{
   const translated=await translate(job,key,base,model);
   const {data:ok,error:publishError}=await db.rpc("u311_publish_translation_job",{
    p_job_id:job.id,p_worker_id:workerId,p_translated_payload:translated,
    p_qa_version:"u3.11-structural-1",p_provider_profile:"default"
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