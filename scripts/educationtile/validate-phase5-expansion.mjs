#!/usr/bin/env node
import fs from "node:fs";

const file=process.argv[2];
if(!file){console.error("Usage: node scripts/educationtile/validate-phase5-expansion.mjs <pack.json>");process.exit(2);}
const pack=JSON.parse(fs.readFileSync(file,"utf8"));
const errors=[];
const langs=new Set(["en","ms","zh"]),types=["Q","T","L","B"],diffs=["beginner","intermediate","advanced"];
const questions=Array.isArray(pack.questions)?pack.questions:[];
const same=pack.learning_language_code===pack.translation_language_code;
const norm=x=>String(x??"").normalize("NFKC").replace(/[\s\p{P}\p{S}]+/gu,"").toLocaleLowerCase();
const add=(condition,message)=>{if(!condition)errors.push(message);};
add(pack.schema_version===1,"schema_version must be 1");
add(pack.status==="draft","pack must remain draft");
add(pack.learning_language_code==="zh","Phase 5 expansion learning language must be Chinese");
add(langs.has(pack.translation_language_code),"translation language is unsupported");
add(typeof pack.content_version==="string"&&pack.content_version.includes("u3.5-phase5"),"content_version must identify the Phase 5 expansion");
add(questions.length===60,"Phase 5 supplemental pack must contain exactly 60 questions");
const ids=new Set(),prompts=new Set(),reuseIds=new Set();
const counts=Object.fromEntries(types.map(t=>[t,0]));
const byDifficulty=Object.fromEntries(types.map(t=>[t,Object.fromEntries(diffs.map(d=>[d,0]))]));
const sources={educationtile_original:0,quiz_reuse:0,lesson_reuse:0};
for(const [i,q] of questions.entries()){
 const at="questions["+i+"]";
 add(typeof q.question_id==="string"&&q.question_id.length>0,at+" needs question_id");
 add(!ids.has(q.question_id),at+" duplicates question_id "+q.question_id);ids.add(q.question_id);
 add(types.includes(q.question_type),at+" has invalid question_type");
 add(diffs.includes(q.difficulty),at+" has invalid difficulty");
 if(types.includes(q.question_type)&&diffs.includes(q.difficulty)){counts[q.question_type]++;byDifficulty[q.question_type][q.difficulty]++;}
 add(q.answer_language_code==="zh",at+" answer_language_code must be zh");
 add(q.review?.status==="pending"&&q.review?.reviewer_id==null&&q.review?.reviewed_at==null,at+" must remain pending review");
 add(typeof q.prompt_learning==="string"&&q.prompt_learning.trim().length>0,at+" needs prompt_learning");
 add(typeof q.explanation_learning==="string"&&q.explanation_learning.trim().length>0,at+" needs explanation_learning");
 const promptKey=norm(q.prompt_learning);
 add(!prompts.has(promptKey),at+" duplicates a learning prompt");prompts.add(promptKey);
 if(same){
  add(q.prompt_translation==null&&q.explanation_translation==null&&q.hint_translation==null,at+" same-language pack must not contain translated prompt/explanation fields");
  add((q.options??[]).every(o=>o.translation_text==null),at+" same-language options must not contain translation_text");
  add(q.source_kind==="educationtile_original",at+" same-language adaptations must be EducationTile-original");
  add(q.adapted_from&&q.adapted_from.pair==="zh→en"&&typeof q.adapted_from.question_id==="string"&&q.adapted_from.question_id.length>0,at+" must identify its Chinese EducationTile source");
 }else{
  add(typeof q.prompt_translation==="string"&&q.prompt_translation.trim().length>0,at+" needs prompt_translation");
  add(typeof q.explanation_translation==="string"&&q.explanation_translation.trim().length>0,at+" needs explanation_translation");
  if(pack.translation_language_code==="ms"){
   const malayMarker=/\\b(?:yang|ialah|apakah|manakah|untuk|dalam|pada|sebelum|selepas|walaupun|kerana|boleh|biasanya|menunjukkan|digunakan|dengan|perlu|lengkapkan|ayat|kata|hubung|apabila|daripada|lebih|sebagai|pernyataan|frasa|memerlukan|penjodoh|bilangan|perkataan|bahawa|sedang|penutur|struktur|mereka|seseorang|tempoh|waktu|senja|masa|menyatakan|tindakan|tidak|bertentangan|dahulu|kemudian|sakit|cedera|rawatan|identiti|sifat|pertama|jamak|pilihan|kedua|bertolak|perbuatan|serentak|perpustakaan|kertas|leper|esok|menerangkan|maklumat|contoh|puisi|baris|mengandungi|sopan|menambah|menjelaskan|mengelakkan|sekolah|taman|laporan|keputusan|kajian|berasaskan|empirikal|mencukupi|penilaian|ketidakpastian|inferens|penulis|mentakrifkan|konsep|utama|dompet|cuaca|panas|minum|gelas|suasana|kuat|setiap|malam|lewat|mengulang|menyusun|bahan|mula|menulis|bertutur|data|hujah|munasabah|mempunyai|penyelidik|mesti|kelajuan|hasil|peta|arah|kanan|kiri|bahasa|cina|kerja|subjek|menghubungkan|merujuk|diri|bersama|sekurang|seorang|pergi|mendapatkan|angka|tengah|petang|berlaku|selesai|sebelumnya|ekstrem|dijangka|rumah|disiapkan|sepenuhnya)\\b/i;
   add(malayMarker.test(q.prompt_translation),at+" support-language prompt must contain Malaysian Malay text");
  }
 }
 if(q.source_kind==="educationtile_original"){
  sources.educationtile_original++;
  add(q.source_question_id==null&&q.source_revision==null,at+" original content cannot claim a reused source question");
 }else if(q.source_kind==="quiz_reuse"){
  sources.quiz_reuse++;
  add(!same,at+" same-language packs cannot reuse Quiz items");
  add(typeof q.source_question_id==="string"&&q.source_question_id.length>0,at+" Quiz reuse needs the exact source question ID");
  add(Number.isInteger(q.source_revision)&&q.source_revision>0,at+" Quiz reuse needs a positive source revision");
  add(!reuseIds.has(q.source_question_id),at+" duplicates a reused Quiz source identity");reuseIds.add(q.source_question_id);
 }else errors.push(at+" has an unsupported source_kind");
 if(q.question_type==="Q"){
  add(Array.isArray(q.options)&&q.options.length===4,at+" Q requires exactly four options");
  const learning=(q.options??[]).map(o=>norm(o.learning_text));
  add(learning.every(Boolean)&&new Set(learning).size===4,at+" Q learning options must be four distinct non-empty values");
  if(!same){const translated=(q.options??[]).map(o=>norm(o.translation_text));add(translated.every(Boolean)&&new Set(translated).size===4,at+" Q support-language options must be four distinct non-empty values");}
  add((q.options??[]).some(o=>o.id===q.correct_option_id),at+" Q correct_option_id must match an option");
 }else if(q.question_type==="T"){
  add(typeof q.expected_boolean==="boolean",at+" T requires expected_boolean");
 }else if(q.question_type==="L"||q.question_type==="B"){
  add(Array.isArray(q.accepted_answers)&&q.accepted_answers.length>0,at+" L/B requires accepted_answers");
  const answers=(q.accepted_answers??[]).map(norm);
  add(answers.every(Boolean)&&new Set(answers).size===answers.length,at+" accepted_answers must be unique");
  add(String(q.prompt_learning??"").includes("{{blank}}"),at+" L/B prompt_learning must contain {{blank}}");
  for(const answer of q.accepted_answers??[]){
   const visible=String(q.prompt_learning??"").replace(/\{\{blank\}\}/g," ").replace(/[＿_]/g," ");
   add(!visible.includes(answer),at+" exposes an accepted answer in prompt_learning");
  }
 }
}
if(same){
 for(const type of types)add(counts[type]===15,"same-language pack must have 15 "+type+" questions");
 add(sources.educationtile_original===60&&sources.quiz_reuse===0,"same-language pack must contain 60 native EducationTile adaptations");
 for(const type of types)for(const diff of diffs)add(byDifficulty[type][diff]===5,"same-language pack must have five "+type+" questions at "+diff);
 for(const diff of diffs)add(types.reduce((sum,type)=>sum+byDifficulty[type][diff],0)===20,"same-language pack must have 20 questions at "+diff);
}else{
 add(sources.educationtile_original===48&&sources.quiz_reuse===12,"cross-language pack must retain an exact 80/20 mix (48 original, 12 Quiz reuse)");
 add(counts.Q===24&&counts.T===12&&counts.L===12&&counts.B===12,"cross-language type distribution must be Q24/T12/L12/B12");
 for(const diff of diffs){
  add(diffs.includes(diff),"valid difficulty");
  const total=types.reduce((sum,t)=>sum+byDifficulty[t][diff],0);
  add(total===20,"each difficulty must contain 20 questions");
  add(byDifficulty.Q[diff]===8,"each difficulty must contain eight Q questions");
  for(const type of ["T","L","B"])add(byDifficulty[type][diff]===4,"each difficulty must contain four "+type+" questions");
 }
}
if(errors.length){console.error("Phase 5 EducationTile validation failed:");for(const e of errors)console.error(" - "+e);process.exit(1);}
console.log("Phase 5 EducationTile draft passed: "+questions.length+" questions; "+JSON.stringify(counts)+"; source mix "+JSON.stringify(sources)+".");
