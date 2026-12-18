import { structuralErrors, semanticReview } from "./qa.ts";

const source={prompt:"Choose the correct answer.",explanation:"This explains the greeting.",question_type:"Q",difficulty:"beginner"};
const good={prompt:"正しい答えを選んでください。",explanation:"これは挨拶についての説明です。",question_type:"Q",difficulty:"beginner"};
const structural=structuralErrors(source,good,"en","ja","quiz_question");
if(structural.length)throw new Error("Expected valid Japanese structure: "+structural.join("; "));
const leaked={...good,prompt:"Choose the correct answer."};
if(!structuralErrors(source,leaked,"en","ja","quiz_question").some(x=>x.includes("untranslated")))throw new Error("Expected source-language leakage to fail structural QA");

const job={content_type:"quiz_question",source_language:"en",target_language:"ja",source_payload:source};
const accept=async()=>new Response(JSON.stringify({choices:[{message:{content:JSON.stringify({approved:true,issues:[]})}}]}),{status:200,headers:{"Content-Type":"application/json"}});
await semanticReview(job,good,"test-key","https://qa.example.invalid/v1","qa-model",accept);
const reject=async()=>new Response(JSON.stringify({choices:[{message:{content:JSON.stringify({approved:false,issues:["prompt meaning is inaccurate"]})}}]}),{status:200,headers:{"Content-Type":"application/json"}});
let rejected=false;
try{await semanticReview(job,good,"test-key","https://qa.example.invalid/v1","qa-model",reject);}catch(error){rejected=String(error).includes("prompt meaning is inaccurate");}
if(!rejected)throw new Error("Semantic QA must reject a translation with reported meaning defects");
const malformed=async()=>new Response(JSON.stringify({choices:[{message:{content:"not json"}}]}),{status:200});
let malformedRejected=false;
try{await semanticReview(job,good,"test-key","https://qa.example.invalid/v1","qa-model",malformed);}catch(error){malformedRejected=String(error).includes("invalid JSON");}
if(!malformedRejected)throw new Error("Semantic QA must fail closed on malformed reviewer output");
console.log("U3.11 structural and independent semantic QA tests passed.");
