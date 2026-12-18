#!/usr/bin/env python3
"""Controlled CPU-only U3.11 translation bus benchmark; never contacts Supabase."""
from __future__ import annotations
import argparse, importlib.machinery, importlib.util, json, statistics, time
from pathlib import Path

ROOT=Path(__file__).resolve().parents[2]
WORKER=ROOT/"scripts/translation/local-worker.py"
loader=importlib.machinery.SourceFileLoader("u311_local_worker",str(WORKER))
spec=importlib.util.spec_from_loader(loader.name,loader)
worker=importlib.util.module_from_spec(spec)
loader.exec_module(worker)

SAMPLES=[
 ("door","A movable part of a room or building that opens and closes to let people enter or leave."),
 ("water","A clear liquid that people, animals and plants need to live."),
 ("book","A set of written or printed pages joined together inside a cover."),
 ("house","A building where people live."),
 ("school","A place where people go to learn."),
 ("friend","A person whom you know and like."),
 ("food","Things that people and animals eat to stay alive."),
 ("family","A group of people related to one another."),
 ("travel","The activity of going from one place to another."),
 ("weather","The condition of the air outside at a particular time.")
]

def timed(fn):
 start=time.perf_counter(); value=fn(); return value,(time.perf_counter()-start)*1000

def main():
 parser=argparse.ArgumentParser()
 parser.add_argument("--output",default="u311-translation-benchmark.json")
 parser.add_argument("--repeats",type=int,default=1)
 parser.add_argument("--target-language",default="all",choices=("all","zh","ms","ja"))
 args=parser.parse_args()
 if not 1<=args.repeats<=3: parser.error("--repeats must be 1..3")
 translator=worker.Translator()
 similarity=worker.SimilarityGate()
 reviewer=worker.LocalSemanticReviewer()
 results=[]
 targets=("zh","ms","ja") if args.target_language=="all" else (args.target_language,)
 for target in targets:
  for size in (1,10):
   print(json.dumps({"event":"comparison_started","target_language":target,"batch_size":size,"repeats":args.repeats}),flush=True)
   trial_rows=[]
   for repeat in range(args.repeats):
    sources=[{"headword":word,"part_of_speech":"noun","definition":definition}
             for word,definition in SAMPLES[:size]]
    enqueued=time.perf_counter()
    claimed=time.perf_counter()
    queue_wait=(claimed-enqueued)*1000
    generation_calls_before=getattr(translator,"generation_calls",0)
    translated_batch,translation_ms=timed(lambda: worker.translate_payload_batch(
     sources,"dictionary_entry","en",target,translator
    ))
    payloads=[(source,*translated) for source,translated in zip(sources,translated_batch)]
    model_generation_calls=getattr(translator,"generation_calls",0)-generation_calls_before
    print(json.dumps({"event":"translation_complete","target_language":target,"batch_size":size,
      "generation_ms":round(translation_ms,3),"model_generation_calls":model_generation_calls}),flush=True)
    structural_ms=similarity_ms=semantic_ms=0.0
    similarities=[]
    statuses=[]
    for source,payload,source_fields,target_fields in payloads:
     errors,elapsed=timed(lambda: worker.structural_errors(source,payload,"en",target,"dictionary_entry"))
     structural_ms+=elapsed
     field_debug={"source_fields":source_fields,"translated_fields":target_fields}
     if errors:
      statuses.append({"status":"failed","stage":"structural","source_id":source["headword"],"issues":errors,**field_debug})
      print(json.dumps({"event":"record_qa_complete","target_language":target,"batch_size":size,"source_id":source["headword"],"status":"failed","stage":"structural"}),flush=True)
      continue
     score,elapsed=timed(lambda: similarity.score(" ".join(source_fields)," ".join(target_fields)))
     similarity_ms+=elapsed; similarities.append(score)
     if score<worker.MIN_SIMILARITY:
      statuses.append({"status":"failed","stage":"similarity","source_id":source["headword"],"score":score,**field_debug})
      print(json.dumps({"event":"record_qa_complete","target_language":target,"batch_size":size,"source_id":source["headword"],"status":"failed","stage":"similarity"}),flush=True)
      continue
     semantic_start=time.perf_counter()
     try:
      headword_check=worker.review_with_headword_backtranslation(
       source,payload,"en",target,"dictionary_entry",translator,reviewer
      )
     except Exception as error:
      semantic_ms+=(time.perf_counter()-semantic_start)*1000
      statuses.append({"status":"failed","stage":"semantic_review","source_id":source["headword"],"score":score,"reason":str(error)[:240],**field_debug})
     else:
      semantic_ms+=(time.perf_counter()-semantic_start)*1000
      statuses.append({"status":"qa_passed","source_id":source["headword"],"score":score,
       "headword_backtranslation_used":headword_check["used"],
       "headword_backtranslation_ms":headword_check["backtranslation_ms"],**field_debug})
     print(json.dumps({"event":"record_qa_complete","target_language":target,"batch_size":size,
       "source_id":source["headword"],"status":statuses[-1]["status"]}),flush=True)
    publish_start=time.perf_counter()
    published=[p for p,status in zip(payloads,statuses) if status["status"]=="qa_passed"]
    in_memory_catalogue=[]
    for row in published: in_memory_catalogue.append(row[1])
    publication_ms=(time.perf_counter()-publish_start)*1000
    completed=time.perf_counter()
    trial_rows.append({
      "repeat":repeat+1,"records":size,"queue_wait_ms_simulated":round(queue_wait,3),
      "translation_generation_ms":round(translation_ms,3),
      "model_generation_calls":model_generation_calls,
      "structural_qa_ms":round(structural_ms,3),"similarity_screen_ms":round(similarity_ms,3),
      "semantic_fluency_review_ms":round(semantic_ms,3),"publication_ms_simulated":round(publication_ms,3),
      "total_local_processing_ms":round((completed-claimed)*1000,3),
      "qa_passed":len(published),"failed":len(statuses)-len(published),
      "similarity_scores":[round(x,4) for x in similarities],"statuses":statuses,
      "publication_mode":"in-memory simulation; no database write"
    })
   metric_keys=["queue_wait_ms_simulated","translation_generation_ms","model_generation_calls","structural_qa_ms","similarity_screen_ms","dual_review_ms","publication_ms_simulated","total_local_processing_ms"]
   summary={k:round(statistics.median(row[k] for row in trial_rows),3) for k in metric_keys}
   summary.update({"target_language":target,"batch_size":size,"repeats":args.repeats,"trials":trial_rows})
   summary["records_per_second"]=round(size/(summary["total_local_processing_ms"]/1000),4) if summary["total_local_processing_ms"]>0 else 0.0
   results.append(summary)
   # Persist a durable checkpoint after every language/batch-size comparison.
   checkpoint={
    "benchmark":"SwiftDictionary U3.11 local translation pipeline",
    "execution":"CPU-only GitHub Actions runner or local CPU; no hosted inference API; no Supabase connection",
    "complete":False,
    "completed_comparisons":len(results),
    "expected_comparisons":2 if args.target_language!="all" else 6,
    "results":results
   }
   out=Path(args.output)
   out.write_text(json.dumps(checkpoint,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
   print(json.dumps({"event":"comparison_complete","target_language":target,"batch_size":size,
     "qa_passed":summary["trials"][0]["qa_passed"],"failed":summary["trials"][0]["failed"],
     "records_per_second":summary["records_per_second"],"checkpoint":str(out)},ensure_ascii=False),flush=True)
 report={
  "benchmark":"SwiftDictionary U3.11 local translation pipeline",
  "complete":True,
  "completed_comparisons":len(results),
  "expected_comparisons":2 if args.target_language!="all" else 6,
  "execution":"CPU-only GitHub Actions runner or local CPU; no hosted inference API; no Supabase connection",
  "models":{"translator":worker.TRANSLATOR+"@"+worker.TRANSLATOR_REV+":"+worker.TRANSLATOR_FILE+":sha256="+worker.TRANSLATOR_SHA256,
            "similarity":worker.EMBEDDER+"@"+worker.EMBEDDER_REV,
            "semantic_reviewer":worker.REVIEWER+"@"+worker.REVIEWER_REV,"fluency_review":"separate target-language fluency review in LocalSemanticReviewer"},
  "methodology":"Warm models once, then run English dictionary samples for target zh/ms/ja at sizes 1 and 10. Each size uses the same cross-record batching path as a compatible queue claim; text fields are sent in chunks of at most eight with indexed result mapping, while Dictionary headwords retain per-entry POS/definition context. Timings separate translation, Hy-MT3 generation-call count, deterministic QA, similarity screening, combined semantic and target-language fluency review, and explicitly simulated in-memory queue/publication overhead.",
  "translation_batching":"cross-record compatible-job batch; field chunk limit 8; indexed JSON result mapping; single-field fallback on malformed batch output",
  "limitations":["Queue waiting and publication timings are in-memory simulations, not real Supabase measurements.",
                 "A 10-record sample is a controlled performance comparison, not a representative linguistic quality certification.",
                 "CPU timing depends on GitHub-hosted runner contention and model cache state."],
  "results":results
 }
 out=Path(args.output); out.write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
 print(json.dumps({"output":str(out),"results":[{k:v for k,v in r.items() if k not in ("trials",)} for r in results]},ensure_ascii=False,indent=2))

if __name__=="__main__": main()
