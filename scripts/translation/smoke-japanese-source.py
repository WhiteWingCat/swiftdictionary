#!/usr/bin/env python3
"""Offline, read-only review of real U4.0 Japanese Dictionary source records.

Uses the pinned local translator, LaBSE gate and independent semantic/fluency
reviewers. It does not connect to Supabase, enqueue jobs, or publish translations.
"""
from __future__ import annotations

import argparse
import importlib.util
import json
import pathlib
import sys
import time
from typing import Any

ROOT = pathlib.Path(__file__).resolve().parents[2]
WORKER_PATH = ROOT / "scripts" / "translation" / "local-worker.py"
DEFAULT_SOURCE = ROOT / "content" / "languages" / "ja" / "dictionary" / "source-content.json"
SAMPLE_IDS = [
    "ja.word.oka",
    "ja.word.kougen",
    "ja.word.benkyou",
    "ja.word.shigoto-b03",
    "ja.word.toshokan",
    "ja.word.momo",
    "ja.word.sakura",
    "ja.word.kazan-b03",
    "ja.word.kippu",
    "ja.word.kusuri",
    "ja.word.hayai-b04",
    "ja.word.setsumei",
    "ja.word.taion",
    "ja.word.sushi",
    "ja.word.hanabi-b04",
]
TARGETS = ("en", "zh", "ms")


def load_worker():
    spec = importlib.util.spec_from_file_location("swift_u311_local_worker", WORKER_PATH)
    if spec is None or spec.loader is None:
        raise RuntimeError("Could not load the pinned U3.11 local worker.")
    module = importlib.util.module_from_spec(spec)
    sys.modules[spec.name] = module
    spec.loader.exec_module(module)
    return module


def build_payload(word: dict[str, Any]) -> dict[str, Any]:
    senses = word.get("senses")
    if not isinstance(senses, list) or not senses:
        raise ValueError(f"{word.get('id')}: at least one sense is required")
    pos = word.get("partOfSpeech")
    if not isinstance(pos, list) or not pos or any(not isinstance(x, str) for x in pos):
        raise ValueError(f"{word.get('id')}: canonical partOfSpeech metadata is required")
    first = senses[0]
    payload_senses = []
    for sense in senses:
        definition = sense.get("definitionJa")
        examples = sense.get("examples")
        if not isinstance(definition, str) or not definition.strip():
            raise ValueError(f"{word.get('id')}: Japanese sense definition is missing")
        if not isinstance(examples, list) or not examples:
            raise ValueError(f"{word.get('id')}: contextual Japanese example is missing")
        payload_senses.append({
            "id": sense["id"],
            "part": ", ".join(pos),
            "definition": definition,
            "examples": [example["sentence"] for example in examples],
        })
    headword = word.get("writtenForm")
    if not isinstance(headword, str) or not headword.strip():
        raise ValueError(f"{word.get('id')}: writtenForm is required")
    return {
        "headword": headword,
        "part_of_speech": ", ".join(pos),
        "definition": first["definitionJa"],
        "senses": payload_senses,
    }


def load_sample(source_path: pathlib.Path, limit: int = 10):
    if not 1 <= limit <= len(SAMPLE_IDS):
        raise ValueError(f"Sample limit must be between 1 and {len(SAMPLE_IDS)}")
    source = json.loads(source_path.read_text(encoding="utf-8"))
    by_id = {word.get("id"): word for word in source.get("words", [])}
    missing = [record_id for record_id in SAMPLE_IDS[:limit] if record_id not in by_id]
    if missing:
        raise ValueError("Japanese source sample is incomplete: " + ", ".join(missing))
    selected = [by_id[record_id] for record_id in SAMPLE_IDS[:limit]]
    rows = []
    for word in selected:
        rows.append({
            "source_id": word["id"],
            "source_revision": word["revision"],
            "source": build_payload(word),
        })
    return source, rows


def apply_headword_guard(record: dict[str, Any], verdict: dict[str, Any], worker) -> dict[str, Any]:
    """Reapply deterministic known-concept checks at the harness boundary.

    This is deliberately independent of the LLM reviewer so a model's false
    approval cannot override a high-confidence Japanese headword contradiction.
    """
    issue = worker.known_headword_contradiction(record)
    if issue:
        return {"approved": False, "issues": [issue]}
    return verdict


def run_review(source_path: pathlib.Path, limit: int = 10, targets=TARGETS,
               translator=None, gate=None, reviewer=None, worker=None):
    worker = worker or load_worker()
    source, sample = load_sample(source_path, limit)
    translator = translator or worker.Translator()
    gate = gate or worker.SimilarityGate()
    reviewer = reviewer or worker.LocalSemanticReviewer()
    output = {
        "schemaVersion": 1,
        "sourceLanguage": "ja",
        "sourceContentVersion": source.get("contentVersion"),
        "sampleSize": len(sample),
        "targetResults": [],
        "models": {
            "translator": worker.TRANSLATOR + "@" + worker.TRANSLATOR_REV,
            "semanticReviewer": worker.REVIEWER + "@" + worker.REVIEWER_REV,
            "similarityModel": worker.EMBEDDER + "@" + worker.EMBEDDER_REV,
            "qaProfile": worker.QA_VERSION,
        },
    }
    for target in targets:
        if target not in TARGETS:
            raise ValueError("Only en, zh and ms are valid U4.0 Japanese support targets.")
        source_payloads = [row["source"] for row in sample]
        generation_started = time.perf_counter()
        translated_rows = worker.translate_payload_batch(
            source_payloads, "dictionary_entry", "ja", target, translator
        )
        generation_seconds = time.perf_counter() - generation_started

        records = []
        row_results = []
        for row, translated in zip(sample, translated_rows):
            translated_payload, source_fields, target_fields = translated
            errors = worker.structural_errors(
                row["source"], translated_payload, "ja", target, "dictionary_entry"
            )
            similarity = gate.score(" ".join(source_fields), " ".join(target_fields))
            preflight_ok = not errors and similarity >= worker.MIN_SIMILARITY
            row_results.append({
                "sourceId": row["source_id"],
                "sourceRevision": row["source_revision"],
                "headword": row["source"]["headword"],
                "translatedHeadword": translated_payload.get("headword"),
                "similarity": round(similarity, 4),
                "preflightApproved": preflight_ok,
                "preflightIssues": errors if errors else (
                    [] if preflight_ok else [f"LaBSE similarity {similarity:.4f} is below {worker.MIN_SIMILARITY:.2f}"]
                ),
                "semanticApproved": None,
                "semanticIssues": [],
                "fluencyApproved": None,
                "fluencyIssues": [],
                "approved": False,
            })
            if preflight_ok:
                records.append({
                    "source": row["source"],
                    "target": translated_payload,
                    "source_language": "ja",
                    "target_language": target,
                    "content_type": "dictionary_entry",
                })

        semantic_seconds = 0.0
        fluency_seconds = 0.0
        if records:
            started = time.perf_counter()
            semantic = reviewer.review_batch(records, debug=False)
            semantic_seconds = time.perf_counter() - started
            started = time.perf_counter()
            fluency = reviewer.review_fluency_batch(records, debug=False)
            fluency_seconds = time.perf_counter() - started
            if len(semantic) != len(records) or len(fluency) != len(records):
                raise RuntimeError("Reviewer returned an incomplete Japanese sample verdict set")
            index = 0
            for result in row_results:
                if not result["preflightApproved"]:
                    continue
                sem = semantic[index]
                flu = fluency[index]
                record = records[index]
                index += 1
                sem = apply_headword_guard(record, sem, worker)
                semantic_approved = bool(sem.get("approved"))
                semantic_issues = sem.get("issues", [])
                if not semantic_approved and set(str(issue).strip().lower() for issue in semantic_issues) == {"wrong headword"}:
                    try:
                        fallback = worker.review_with_headword_backtranslation(
                            record["source"], record["target"], "ja", target,
                            "dictionary_entry", translator, reviewer, debug=False
                        )
                        semantic_approved = True
                        result["headwordBacktranslationUsed"] = bool(fallback.get("used"))
                    except Exception as error:
                        semantic_issues = [str(error)[:300]]
                result["semanticApproved"] = semantic_approved
                result["semanticIssues"] = semantic_issues
                result["fluencyApproved"] = bool(flu.get("approved"))
                result["fluencyIssues"] = flu.get("issues", [])
                result["approved"] = result["semanticApproved"] and result["fluencyApproved"]

        accepted = sum(1 for result in row_results if result["approved"])
        rejected = len(row_results) - accepted
        output["targetResults"].append({
            "targetLanguage": target,
            "sampleSize": len(row_results),
            "accepted": accepted,
            "rejected": rejected,
            "acceptanceRate": round(accepted / len(row_results), 4) if row_results else 0,
            "generationSeconds": round(generation_seconds, 3),
            "semanticReviewSeconds": round(semantic_seconds, 3),
            "fluencyReviewSeconds": round(fluency_seconds, 3),
            "generationRecordsPerSecond": round(len(row_results) / generation_seconds, 4) if generation_seconds else 0,
            "reviewedRecordsPerSecond": round(len(records) / (semantic_seconds + fluency_seconds), 4)
                if records and semantic_seconds + fluency_seconds else 0,
            "records": row_results,
        })
    output["totals"] = {
        "recordsReviewed": sum(result["sampleSize"] for result in output["targetResults"]),
        "accepted": sum(result["accepted"] for result in output["targetResults"]),
        "rejected": sum(result["rejected"] for result in output["targetResults"]),
        "acceptanceRate": round(
            sum(result["accepted"] for result in output["targetResults"]) /
            max(1, sum(result["sampleSize"] for result in output["targetResults"])), 4
        ),
    }
    return output


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--source", type=pathlib.Path, default=DEFAULT_SOURCE)
    parser.add_argument("--limit", type=int, default=10)
    parser.add_argument("--targets", default="en,zh,ms")
    parser.add_argument("--out", type=pathlib.Path)
    args = parser.parse_args()
    targets = tuple(value.strip() for value in args.targets.split(",") if value.strip())
    result = run_review(args.source, args.limit, targets)
    rendered = json.dumps(result, ensure_ascii=False, indent=2)
    if args.out:
        args.out.parent.mkdir(parents=True, exist_ok=True)
        args.out.write_text(rendered + "\n", encoding="utf-8")
    print(json.dumps({"event": "japanese_source_review_complete", **result["totals"]}, ensure_ascii=False))
    print(rendered)


if __name__ == "__main__":
    main()
