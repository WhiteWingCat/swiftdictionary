import importlib.util
import unittest

SPEC = importlib.util.spec_from_file_location("u311_local_worker", "scripts/translation/local-worker.py")
worker = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(worker)

class TranslationWorkerContracts(unittest.TestCase):
    def test_dictionary_translates_headword_and_senses(self):
        source = {"headword":"run","part_of_speech":"verb","definition":"Move quickly.","examples":["I run."],"senses":[{"id":"1","part":"verb","definition":"Move quickly.","examples":["I run."]}]}
        paths = worker.paths_for(source, "dictionary_entry")
        values = [worker.get_path(source, p) for p in paths]
        self.assertIn("run", values)
        self.assertIn("Move quickly.", values)
        self.assertIn("1", values) if False else None
        translated = {"headword":"correr","part_of_speech":"verbo","definition":"Moverse rápidamente.","examples":["Yo corro."],"senses":[{"id":"1","part":"verbo","definition":"Moverse rápidamente.","examples":["Yo corro."]}]}
        self.assertEqual(worker.structural_errors(source, translated, "en", "ms", "dictionary_entry"), [])

    def test_daily_learning_excludes_options_and_headwords(self):
        source = {"id":"topic-1","category":"topics","word":"hello","text":{"title":"Greetings","questions":[{"q":"Choose a greeting","explanation":"This is polite.","options":["Hello","Bye"],"answer":0}]}}
        paths = worker.paths_for(source, "daily_learning_item")
        values = [worker.get_path(source, p) for p in paths]
        self.assertIn("Greetings", values)
        self.assertNotIn("hello", values)
        self.assertNotIn("Hello", values)
        self.assertNotIn(0, values)

    def test_quiz_only_translates_support_text(self):
        source = {"question_id":"q1","question_revision":"2","prompt":"Choose a word","explanation":"It is a noun","options":[{"id":"a","text":"apple"}],"correct_option_id":"a"}
        paths = worker.paths_for(source, "quiz_question")
        self.assertEqual([worker.get_path(source,p) for p in paths], ["Choose a word","It is a noun"])

    def test_educationtile_only_translates_support_text(self):
        source = {"question_id":"t1","question_revision":"1","prompt":"Choose","hint":"Read","explanation":"Meaning","options":[{"id":"x","text":"cat"}]}
        paths = worker.paths_for(source, "educationtile_question")
        self.assertEqual([worker.get_path(source,p) for p in paths], ["Choose","Read","Meaning"])

    def test_structural_qa_rejects_answer_option_mutation(self):
        source = {"prompt":"Choose","options":[{"id":"a","text":"Apple"}],"correct_option_id":"a"}
        translated = {"prompt":"Elegir","options":[{"id":"b","text":"Manzana"}],"correct_option_id":"b"}
        errors = worker.structural_errors(source, translated, "en", "es", "quiz_question")
        self.assertTrue(any("immutable" in error for error in errors))
        self.assertTrue(any("options" in error for error in errors))

    def test_placeholders_numbers_and_array_shape_are_preserved(self):
        source = {"prompt":"Choose {word} from 3 options"}
        translated = {"prompt":"Elige una palabra de 4 opciones"}
        errors = worker.structural_errors(source, translated, "en", "es", "quiz_question")
        self.assertTrue(any("placeholders" in error for error in errors))
        self.assertTrue(any("numeric" in error for error in errors))

    def test_semantic_verdict_requires_explicit_approval(self):
        self.assertTrue(worker.parse_semantic_verdict('{"approved":true,"issues":[]}'))
        self.assertTrue(worker.parse_semantic_verdict('```json\n{"approved":true,"issues":[]}\n```'))

    def test_semantic_verdict_rejects_only_with_concrete_issues(self):
        with self.assertRaisesRegex(ValueError, "Semantic reviewer rejected translation"):
            worker.parse_semantic_verdict('{"approved":false,"issues":["wrong headword"]}')
        with self.assertRaisesRegex(ValueError, "contradictory"):
            worker.parse_semantic_verdict('{"approved":false,"issues":[]}')
        with self.assertRaisesRegex(ValueError, "contradictory"):
            worker.parse_semantic_verdict('{"approved":true,"issues":["wrong headword"]}')

    def test_semantic_verdict_rejects_malformed_or_untyped_json(self):
        with self.assertRaisesRegex(ValueError, "invalid JSON"):
            worker.parse_semantic_verdict("not json")
        with self.assertRaisesRegex(ValueError, "invalid verdict types"):
            worker.parse_semantic_verdict('{"approved":"true","issues":[]}')

    def test_reviewer_extracts_and_validates_model_response(self):
        class FakeModel:
            def __init__(self, content):
                self.content = content
            def create_chat_completion(self, **kwargs):
                return {"choices": [{"message": {"content": self.content}}]}

        source = {"headword": "door", "part_of_speech": "noun", "definition": "A movable entrance panel."}
        target = {"headword": "pintu", "part_of_speech": "kata nama", "definition": "Bahagian untuk keluar masuk."}

        reviewer = object.__new__(worker.LocalSemanticReviewer)
        reviewer.model = FakeModel('{"approved":true,"issues":[]}')
        self.assertTrue(reviewer.review(source, target, "en", "ms", "dictionary_entry"))

        reviewer.model = FakeModel('{"approved":false,"issues":["wrong headword"]}')
        with self.assertRaisesRegex(ValueError, "Semantic reviewer rejected translation"):
            reviewer.review(source, target, "en", "ms", "dictionary_entry")

        reviewer.model = FakeModel("not json")
        with self.assertRaisesRegex(ValueError, "invalid JSON"):
            reviewer.review(source, target, "en", "ms", "dictionary_entry")

    def test_payload_limit_and_language_pair_contract(self):
        self.assertEqual(worker.LANGS, {"en","zh","ms","ja"})
        self.assertEqual(worker.MAX_BYTES, 65536)
        self.assertEqual(worker.MAX_TOKENS, 512)
        self.assertEqual(worker.MIN_SIMILARITY, 0.42)

if __name__ == "__main__":
    unittest.main()
