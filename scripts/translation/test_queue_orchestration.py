import importlib.util
import unittest
from unittest import mock

SPEC = importlib.util.spec_from_file_location("u311_local_worker_queue", "scripts/translation/local-worker.py")
worker = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(worker)

def sample_job(job_id, headword="door"):
    return {
        "id": job_id,
        "attempts": 1,
        "content_type": "dictionary_entry",
        "source_language": "en",
        "target_language": "ms",
        "source_payload": {
            "headword": headword,
            "part_of_speech": "noun",
            "definition": "A movable barrier.",
            "examples": ["Open the door."]
        }
    }

class FakeBridge:
    def __init__(self, jobs=None, published=None, claim_batches=None):
        self.claim_batches = list(claim_batches) if claim_batches is not None else [list(jobs or [])]
        self.published = published or {}
        self.calls = []
    def call(self, payload):
        self.calls.append(payload)
        action = payload["action"]
        if action == "claim":
            jobs = self.claim_batches.pop(0) if self.claim_batches else []
            # The real bridge returns the lock owner set by the claim RPC.
            jobs = [{**job, "locked_by": payload["worker_id"]} for job in jobs]
            return {"ok": True, "jobs": jobs}
        if action == "reuse":
            return {"ok": True, "reused": False}
        if action == "publish":
            return {"ok": True, "published": self.published.get(payload["job_id"], True)}
        if action == "fail":
            return {"ok": True, "status": "failed"}
        raise AssertionError("Unexpected bridge action: " + action)

class FakeTranslator:
    def translate(self, values, source, target):
        return ["Terjemahan: " + value for value in values]

class FakeGate:
    def score(self, source, target):
        return 0.95

class FakeBatchReviewer:
    def __init__(self,reject_fluency=None):
        self.batches=[]
        self.fluency_batches=[]
        self.reject_fluency=set(reject_fluency or [])
    def review_batch(self,records):
        self.batches.append(records)
        verdicts=[]
        for record in records:
            headword=record["source"].get("headword")
            if headword=="reject":
                verdicts.append({"approved":False,"issues":["definition meaning mismatch"]})
            elif headword in self.reject_fluency:
                verdicts.append({"approved":False,"issues":["unnatural wording"]})
            else:
                verdicts.append({"approved":True,"issues":[]})
        return verdicts
    def review_fluency_batch(self,records):
        self.fluency_batches.append(records)
        return [
            {"approved":record["source"].get("headword") not in self.reject_fluency,
             "issues":[] if record["source"].get("headword") not in self.reject_fluency else ["unnatural wording"]}
            for record in records
        ]
    def review(self,*args,**kwargs):
        raise AssertionError("Dictionary queue should use grouped review when available")

class FakeReviewer:
    def review(self, source, target, source_language, target_language, content_type):
        if source.get("headword") == "reject":
            raise ValueError("Adversarial reviewer rejection")
        return True
    def review_fluency(self, source, target, target_language, content_type):
        return True

def fake_models():
    return FakeTranslator(), FakeGate(), FakeReviewer()

class TranslationQueueOrchestration(unittest.TestCase):
    def test_disabled_or_empty_queue_does_not_initialize_models(self):
        bridge = FakeBridge([])
        def forbidden_factory():
            raise AssertionError("Models must not load when there are no jobs")
        result = worker.run_queue(2, bridge, forbidden_factory)
        self.assertEqual(result["claimed"], 0)
        self.assertEqual(result["published"], 0)

    def test_published_and_superseded_jobs_are_counted(self):
        bridge = FakeBridge([sample_job(1), sample_job(2)], published={1: True, 2: False})
        result = worker.run_queue(2, bridge, fake_models)
        self.assertEqual(result, {"claimed": 2, "published": 1, "reused": 0, "superseded": 1, "failed": 0})
        actions = [call["action"] for call in bridge.calls]
        self.assertEqual(actions.count("publish"), 2)
        self.assertNotIn("fail", actions)
        for action in ("claim","reuse","publish"):
            self.assertTrue(all(call.get("qa_version")==worker.QA_VERSION
                                for call in bridge.calls if call["action"]==action))

    def test_worker_claims_multiple_bounded_batches_until_run_limit(self):
        jobs = [sample_job(i) for i in range(10, 16)]
        bridge = FakeBridge(claim_batches=[
            jobs[:4],
            jobs[4:5],
            jobs[5:6],
            jobs[6:],
        ])
        result = worker.run_queue(6, bridge, fake_models)
        self.assertEqual(result, {"claimed": 6, "published": 6, "reused": 0, "superseded": 0, "failed": 0})
        claim_sizes = [call["batch_size"] for call in bridge.calls if call["action"] == "claim"]
        self.assertEqual(claim_sizes, [6, 2, 1])
        self.assertEqual(len([call for call in bridge.calls if call["action"] == "publish"]), 6)

    def test_compatible_claimed_records_share_one_translation_field_batch(self):
        class CountingTranslator:
            def __init__(self): self.calls=[]
            def translate(self,values,source,target):
                self.calls.append(list(values))
                return ["Malay: "+value for value in values]
        translator=CountingTranslator()
        models=(translator,FakeGate(),FakeReviewer())
        bridge=FakeBridge([sample_job(21),sample_job(22,headword="book")])
        result=worker.run_queue(2,bridge,lambda:models)
        self.assertEqual(result["published"],2)
        # One combined call for definitions/examples, then one contextual
        # fallback call per headword because this fixture uses a minimal fake.
        self.assertEqual(len(translator.calls),3)
        self.assertEqual(len(translator.calls[0]),4)
        self.assertEqual(translator.calls[0],[
            "A movable barrier.","Open the door.",
            "A movable barrier.","Open the door."
        ])

    def test_compatible_dictionary_jobs_share_one_semantic_fluency_batch(self):
        reviewer=FakeBatchReviewer()
        models=(FakeTranslator(),FakeGate(),reviewer)
        bridge=FakeBridge([sample_job(31),sample_job(32,headword="book")])
        result=worker.run_queue(2,bridge,lambda:models)
        self.assertEqual(result,{"claimed":2,"published":2,"reused":0,"superseded":0,"failed":0})
        self.assertEqual(len(reviewer.batches),1)
        self.assertEqual(len(reviewer.batches[0]),2)
        self.assertEqual(reviewer.fluency_batches,[])
        self.assertEqual(len([call for call in bridge.calls if call["action"]=="publish"]),2)

    def test_mixed_targets_share_one_semantic_fluency_batch(self):
        reviewer=FakeBatchReviewer()
        models=(FakeTranslator(),FakeGate(),reviewer)
        jobs=[sample_job(37),sample_job(38),sample_job(39)]
        for job,target in zip(jobs,("en","zh","ms")):
            job["source_language"]="ja"
            job["target_language"]=target
        bridge=FakeBridge(jobs)
        with mock.patch.object(worker,"structural_errors",return_value=[]):
            result=worker.run_queue(3,bridge,lambda:models)
        self.assertEqual(result,{"claimed":3,"published":3,"reused":0,"superseded":0,"failed":0})
        self.assertEqual(len(reviewer.batches),1)
        self.assertEqual({record["target_language"] for record in reviewer.batches[0]},{"en","zh","ms"})
        self.assertEqual(reviewer.fluency_batches,[])
        self.assertEqual(len([call for call in bridge.calls if call["action"]=="publish"]),3)

    def test_mixed_target_reviewer_batches_are_context_bounded(self):
        reviewer=FakeBatchReviewer()
        models=(FakeTranslator(),FakeGate(),reviewer)
        jobs=[sample_job(50+i) for i in range(10)]
        targets=("en","zh","ms")
        for index,job in enumerate(jobs):
            job["source_language"]="ja"
            job["target_language"]=targets[index%len(targets)]
        bridge=FakeBridge(jobs)
        with mock.patch.object(worker,"structural_errors",return_value=[]):
            result=worker.run_queue(10,bridge,lambda:models)
        self.assertEqual(result["published"],10)
        self.assertEqual([len(batch) for batch in reviewer.batches],[10])
        batch_targets=[{record["target_language"] for record in batch} for batch in reviewer.batches]
        self.assertEqual(set().union(*batch_targets),{"en","zh","ms"})
        self.assertTrue(any(len(targets)>1 for targets in batch_targets))
        self.assertEqual(reviewer.fluency_batches,[])

    def test_batch_fluency_rejection_fails_only_the_affected_job(self):
        reviewer=FakeBatchReviewer(reject_fluency={"bad"})
        models=(FakeTranslator(),FakeGate(),reviewer)
        bridge=FakeBridge([sample_job(35),sample_job(36,headword="bad")])
        result=worker.run_queue(2,bridge,lambda:models)
        self.assertEqual(result,{"claimed":2,"published":1,"reused":0,"superseded":0,"failed":1})
        self.assertEqual(len(reviewer.batches),1)
        self.assertEqual(reviewer.fluency_batches,[])
        published=[call["job_id"] for call in bridge.calls if call["action"]=="publish"]
        failed=[call["job_id"] for call in bridge.calls if call["action"]=="fail"]
        self.assertEqual(published,[35])
        self.assertEqual(failed,[36])

    def test_batch_semantic_rejection_fails_only_the_affected_job(self):
        reviewer=FakeBatchReviewer()
        models=(FakeTranslator(),FakeGate(),reviewer)
        bridge=FakeBridge([sample_job(33),sample_job(34,headword="reject")])
        result=worker.run_queue(2,bridge,lambda:models)
        self.assertEqual(result,{"claimed":2,"published":1,"reused":0,"superseded":0,"failed":1})
        published=[call["job_id"] for call in bridge.calls if call["action"]=="publish"]
        failed=[call["job_id"] for call in bridge.calls if call["action"]=="fail"]
        self.assertEqual(published,[33])
        self.assertEqual(failed,[34])

    def test_semantic_rejection_fails_job_without_publication(self):
        bridge = FakeBridge([sample_job(3, "reject")])
        result = worker.run_queue(1, bridge, fake_models)
        self.assertEqual(result["failed"], 1)
        self.assertEqual(result["published"], 0)
        self.assertIn("fail", [call["action"] for call in bridge.calls])
        self.assertNotIn("publish", [call["action"] for call in bridge.calls])

    def test_model_initialization_failure_releases_every_claimed_job(self):
        bridge = FakeBridge([sample_job(4), sample_job(5)])
        def broken_factory():
            raise RuntimeError("model download failed")
        with self.assertRaisesRegex(RuntimeError, "model download failed"):
            worker.run_queue(2, bridge, broken_factory)
        failures = [call for call in bridge.calls if call["action"] == "fail"]
        self.assertEqual({call["job_id"] for call in failures}, {4, 5})

    def test_batch_review_failure_splits_and_uses_single_pass_without_duplicate_fluency(self):
        class SplitReviewer(FakeBatchReviewer):
            def review_batch(self,records):
                self.batches.append(records)
                if len(records)>1:
                    raise ValueError("simulated malformed grouped response")
                return [{"approved":True,"issues":[]} for _ in records]
        reviewer=SplitReviewer()
        models=(FakeTranslator(),FakeGate(),reviewer)
        bridge=FakeBridge([sample_job(71),sample_job(72,headword="book")])
        result=worker.run_queue(2,bridge,lambda:models)
        self.assertEqual(result,{"claimed":2,"published":2,"reused":0,"superseded":0,"failed":0})
        self.assertEqual([len(batch) for batch in reviewer.batches],[2,1,1])
        self.assertEqual(reviewer.fluency_batches,[])
        self.assertEqual(len([call for call in bridge.calls if call["action"]=="publish"]),2)
        self.assertEqual(len([call for call in bridge.calls if call["action"]=="fail"]),0)

if __name__ == "__main__":
    unittest.main()
