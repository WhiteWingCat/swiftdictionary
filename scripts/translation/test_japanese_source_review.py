#!/usr/bin/env python3
"""Offline contracts for the real Japanese-source Translation Bus review harness."""
import importlib.util
import pathlib
import unittest

ROOT = pathlib.Path(__file__).resolve().parents[2]
SCRIPT = ROOT / "scripts" / "translation" / "smoke-japanese-source.py"


def load_harness():
    spec = importlib.util.spec_from_file_location("swift_japanese_source_review", SCRIPT)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


class JapaneseSourceReviewContractTests(unittest.TestCase):
    def test_fixed_sample_contains_ten_real_revision_pinned_japanese_records(self):
        harness = load_harness()
        source, rows = harness.load_sample(harness.DEFAULT_SOURCE, 10)
        self.assertEqual(len(rows), 10)
        self.assertEqual(source["languageCode"], "ja")
        self.assertEqual(len({row["source_id"] for row in rows}), 10)
        self.assertTrue(all(row["source_revision"] > 0 for row in rows))
        self.assertTrue(all(row["source"]["headword"] for row in rows))
        self.assertTrue(all(row["source"]["senses"] for row in rows))
        self.assertTrue(all(sense["definition"] and sense["examples"] for row in rows for sense in row["source"]["senses"]))

    def test_sample_is_bounded_and_missing_records_fail_closed(self):
        harness = load_harness()
        with self.assertRaises(ValueError):
            harness.load_sample(harness.DEFAULT_SOURCE, 11)
        with self.assertRaises(ValueError):
            harness.load_sample(pathlib.Path("/does/not/exist/japanese.json"), 10)

    def test_payload_preserves_sense_identity_and_maps_japanese_pos(self):
        harness = load_harness()
        source, rows = harness.load_sample(harness.DEFAULT_SOURCE, 1)
        payload = rows[0]["source"]
        self.assertEqual(payload["part_of_speech"], "noun")
        self.assertEqual(payload["senses"][0]["id"], source["words"][next(
            i for i, word in enumerate(source["words"]) if word["id"] == rows[0]["source_id"]
        )]["senses"][0]["id"])
        self.assertEqual(payload["headword"], "おか")


    def test_review_pipeline_uses_batched_worker_and_both_review_gates(self):
        harness = load_harness()

        class FakeTranslator:
            def translate(self, texts, source, target):
                value = {"en": "A clear translated definition.", "zh": "清楚的中文翻译。", "ms": "Terjemahan yang jelas."}[target]
                return [value for _ in texts]

            def translate_headwords_batch(self, items, source, target):
                value = {"en": "hill", "zh": "丘", "ms": "bukit"}[target]
                return [value for _ in items]

        class FakeGate:
            def score(self, source, target):
                return 0.95

        class FakeReviewer:
            def review_batch(self, records, debug=False):
                return [{"approved": True, "issues": []} for _ in records]

            def review_fluency_batch(self, records, debug=False):
                return [{"approved": True, "issues": []} for _ in records]

        result = harness.run_review(
            harness.DEFAULT_SOURCE, limit=2, targets=("en", "zh", "ms"),
            translator=FakeTranslator(), gate=FakeGate(), reviewer=FakeReviewer()
        )
        self.assertEqual(result["totals"]["recordsReviewed"], 6)
        self.assertEqual(result["totals"]["accepted"], 6)
        self.assertEqual(result["totals"]["rejected"], 0)
        self.assertTrue(all(row["accepted"] == 2 for row in result["targetResults"]))


if __name__ == "__main__":
    unittest.main()
