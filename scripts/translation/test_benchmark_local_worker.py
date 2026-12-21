import importlib.machinery, importlib.util, tempfile, unittest
from pathlib import Path

ROOT=Path(__file__).resolve().parents[2]
SCRIPT=ROOT/"scripts/translation/benchmark-local-worker.py"
loader=importlib.machinery.SourceFileLoader("u311_benchmark",str(SCRIPT))
spec=importlib.util.spec_from_loader(loader.name,loader)
module=importlib.util.module_from_spec(spec)
loader.exec_module(module)

class BenchmarkContractTests(unittest.TestCase):
 def test_samples_have_ten_unique_dictionary_entries(self):
  self.assertEqual(len(module.SAMPLES),10)
  self.assertEqual(len({word for word,_ in module.SAMPLES}),10)
  self.assertTrue(all(word and definition for word,definition in module.SAMPLES))
 def test_benchmark_has_no_database_or_provider_connection(self):
  source=SCRIPT.read_text(encoding="utf-8")
  self.assertNotIn("TRANSLATION_BRIDGE_URL",source)
  self.assertNotIn("createClient",source)
  self.assertIn("in-memory simulation",source)
  worker_source=(ROOT/"scripts/translation/local-worker.py").read_text(encoding="utf-8")
  self.assertIn('TRANSLATOR = "tencent/Hy-MT3-1.8B-GGUF"',worker_source)
  self.assertIn("TRANSLATOR_SHA256",worker_source)
  self.assertNotIn("facebook/m2m100_418M",worker_source)
  self.assertIn("translate_headword",worker_source)
  self.assertIn("review_with_headword_backtranslation",worker_source)
  self.assertIn("translate_headwords_batch",worker_source)
  self.assertIn("FLUENCY_GUIDANCE",worker_source)
 def test_full_cpu_benchmark_is_manual_opt_in(self):
  workflow=(ROOT/".github/workflows/u3-11-local-translation-model.yml").read_text(encoding="utf-8")
  self.assertIn("github.event_name == 'workflow_dispatch' && inputs.run_performance_benchmark",workflow)
  self.assertIn("github.event_name == 'push' && contains(github.event.head_commit.message, '[run-1v10-benchmark]')",workflow)
  self.assertIn("'u3-11-local-translation-benchmark'",workflow)
  self.assertIn("target_language: [zh, ms, ja]",workflow)
  self.assertIn("max-parallel: 2",workflow)
  self.assertIn("needs: [contract-tests, model-smoke-test]",workflow)
  self.assertIn("needs.model-smoke-test.result == 'success' || needs.model-smoke-test.result == 'skipped'",workflow)
  self.assertIn("if: always()",workflow)
  self.assertIn("if-no-files-found: ignore",workflow)
 def test_model_smoke_has_room_for_rate_limit_backoff(self):
  workflow=(ROOT/".github/workflows/u3-11-local-translation-model.yml").read_text(encoding="utf-8")
  self.assertIn("timeout-minutes: 35",workflow)
 def test_pinned_model_cache_is_configured_for_cpu_jobs(self):
  workflow=(ROOT/".github/workflows/u3-11-local-translation-model.yml").read_text(encoding="utf-8")
  self.assertEqual(workflow.count("uses: actions/cache@v4"),2)
  self.assertIn("path: ~/.cache/huggingface/hub",workflow)
  worker_source=(ROOT/"scripts/translation/local-worker.py").read_text(encoding="utf-8")
  self.assertIn("def download_pinned_snapshot",worker_source)
  self.assertIn("status==429",worker_source)
 def test_benchmark_reports_throughput_and_grouped_semantic_fluency_review(self):
  benchmark_source=SCRIPT.read_text(encoding="utf-8")
  worker_source=(ROOT/"scripts/translation/local-worker.py").read_text(encoding="utf-8")
  self.assertIn('"records_per_second"',benchmark_source)
  self.assertIn("translate_payload_batch",benchmark_source)
  self.assertIn('"model_generation_calls"',benchmark_source)
  self.assertIn('"translation_batching"',benchmark_source)
  self.assertIn("indexed JSON result mapping",benchmark_source)
  self.assertIn('"--target-language"',benchmark_source)
  self.assertIn('"comparison_complete"',benchmark_source)
  self.assertIn('"complete":False',benchmark_source)
  self.assertIn('"semantic_fluency_review_ms"',benchmark_source)
  self.assertNotIn("review_fluency_batch",benchmark_source)
  self.assertIn('"fluency_review_ms"',benchmark_source)
  self.assertIn("reviewer.review_batch",benchmark_source)
  self.assertIn("Do not run a duplicate Qwen pass",benchmark_source)
  self.assertIn('"review_inference_calls"',benchmark_source)
  self.assertIn('"expected_comparisons":2 if args.target_language!="all" else 6',benchmark_source)
  self.assertIn("TARGET-LANGUAGE FLUENCY IS A REQUIRED PART",worker_source)
 def test_target_and_batch_matrix_is_explicit(self):
  source=SCRIPT.read_text(encoding="utf-8")
  for target in ('"zh"','"ms"','"ja"'): self.assertIn(target,source)
  self.assertIn("(1,10)",source)
  self.assertIn('choices=("all","zh","ms","ja")',source)
if __name__=="__main__": unittest.main()
