import { structuralErrors, semanticReview } from "./qa.ts";

function assert(condition:unknown,message:string):asserts condition{
 if(!condition)throw new Error(message);
}
const source={prompt:"Choose the correct answer.",explanation:"This explains the greeting.",question_type:"Q",difficulty:"beginner"};
const good={prompt:"正しい答えを選んでください。",explanation:"これは挨拶についての説明です。",question_type:"Q",difficulty:"beginner"};
const job={content_type:"quiz_question",source_language:"en",target_language:"ja",source_payload:source};

Deno.test("structural QA accepts target-language text and preserves immutable metadata",()=>{
 const errors=structuralErrors(source,good,"en","ja","quiz_question");
 assert(errors.length===0,"Expected valid Japanese structure: "+errors.join("; "));
});
Deno.test("structural QA rejects untranslated source-language leakage",()=>{
 const leaked={...good,prompt:"Choose the correct answer."};
 assert(structuralErrors(source,leaked,"en","ja","quiz_question").some(x=>x.includes("untranslated")),"Expected source-language leakage to fail structural QA");
});
Deno.test("semantic reviewer treats Dictionary headwords as translatable but preserves sense identity",async()=>{
 const dictionaryJob={content_type:"dictionary_entry",source_language:"en",target_language:"ja",source_payload:{headword:"apple",part_of_speech:"noun",definition:"A fruit.",senses:[{id:"1",part:"noun",definition:"A fruit."}]}};
 let requestBody:Record<string,unknown>|null=null;
 const capture:typeof fetch=async(_input,init)=>{requestBody=JSON.parse(String(init?.body));return new Response(JSON.stringify({choices:[{message:{content:JSON.stringify({approved:true,issues:[]})}}]}),{status:200});};
 await semanticReview(dictionaryJob,{headword:"りんご",part_of_speech:"名詞",definition:"果物。",senses:[{id:"1",part:"noun",definition:"果物。"}]},"test-key","https://qa.example.invalid/v1","qa-model",capture);
 const messages=(requestBody as any)?.messages||[];
 assert(String(messages[0]?.content||"").includes("headword and part_of_speech fields are translatable"),"Dictionary semantic QA must explicitly review translated headwords");
});
Deno.test("independent semantic reviewer approves a clean translation",async()=>{
 const accept:typeof fetch=async()=>new Response(JSON.stringify({choices:[{message:{content:JSON.stringify({approved:true,issues:[]})}}]}),{status:200,headers:{"Content-Type":"application/json"}});
 await semanticReview(job,good,"test-key","https://qa.example.invalid/v1","qa-model",accept);
});
Deno.test("semantic reviewer rejects reported meaning defects and malformed verdicts",async()=>{
 const reject:typeof fetch=async()=>new Response(JSON.stringify({choices:[{message:{content:JSON.stringify({approved:false,issues:["prompt meaning is inaccurate"]})}}]}),{status:200});
 let rejected=false;
 try{await semanticReview(job,good,"test-key","https://qa.example.invalid/v1","qa-model",reject);}catch(error){rejected=String(error).includes("prompt meaning is inaccurate");}
 assert(rejected,"Semantic QA must reject a translation with reported meaning defects");
 const malformed:typeof fetch=async()=>new Response(JSON.stringify({choices:[{message:{content:"not json"}}]}),{status:200});
 let malformedRejected=false;
 try{await semanticReview(job,good,"test-key","https://qa.example.invalid/v1","qa-model",malformed);}catch(error){malformedRejected=String(error).includes("invalid JSON");}
 assert(malformedRejected,"Semantic QA must fail closed on malformed reviewer output");
 const extraField:typeof fetch=async()=>new Response(JSON.stringify({choices:[{message:{content:JSON.stringify({approved:true,issues:[],extra:"unexpected"})}}]}),{status:200});
 let extraRejected=false;
 try{await semanticReview(job,good,"test-key","https://qa.example.invalid/v1","qa-model",extraField);}catch(error){extraRejected=String(error).includes("without a valid approval verdict");}
 assert(extraRejected,"Semantic QA must reject verdicts outside the exact approved/issues schema");
});
