import importlib.util
import json
from pathlib import Path

import argostranslate.translate

ROOT = Path(__file__).resolve().parents[2]
LESSONS_FILE = ROOT / "tmp/chinese-lessons-phase3.js"
SUPPORT_FILE = ROOT / "data/languages/malay-learning-support-translations.js"
QUIZ_TRANSLATOR_PATH = ROOT / "scripts/content/generate-chinese-quiz-malay.py"

def read_assigned_json(path, marker):
    text = path.read_text(encoding="utf-8")
    start = text.index(marker) + len(marker)
    end = text.rfind(";")
    return json.loads(text[start:end].strip())

def load_malay_normaliser():
    spec = importlib.util.spec_from_file_location("chinese_quiz_malay", QUIZ_TRANSLATOR_PATH)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    module.install_english_malay()
    return module.normalise_malay

BASELINE_CHINESE_LESSON_IDS = {
    "zh-b-pinyin-foundations",
    "zh-b-greetings-introductions",
    "zh-b-numbers-dates-time",
    "zh-b-pronouns-basic-sentences",
    "zh-b-common-actions",
    "zh-b-places-getting-around",
    "zh-b-questions-negation",
    "zh-i-measure-words",
    "zh-i-grammar-particles",
    "zh-i-time-expressions",
    "zh-i-comparisons",
    "zh-i-sentence-expansion",
    "zh-a-complex-sentences",
    "zh-a-connectors",
    "zh-a-idioms-proverbs",
    "zh-a-nuanced-vocabulary",
    "zh-a-natural-expression-literature",
}
# Idempotence contract: rerunning against the same Phase 3 lesson source must
# preserve the existing practice prompt inventory without duplicate records or drift.
def main():
    lessons = read_assigned_json(LESSONS_FILE, "window.SWIFT_CHINESE_LESSONS = ")
    support = read_assigned_json(SUPPORT_FILE, "window.SWIFT_MALAY_LEARNING_SUPPORT_TRANSLATIONS = ")
    support.setdefault("lessons", {})
    support["lessons"].setdefault("zh", {})
    existing = support["lessons"]["zh"]

    normalise_malay = load_malay_normaliser()
    installed = argostranslate.translate.get_installed_languages()
    en = next(x for x in installed if x.code == "en")
    ms = next(x for x in installed if x.code == "ms")
    translator = en.get_translation(ms)

    translation_cache = {}

    def translate(value):
        source = " ".join(str(value or "").split()).strip()
        if not source:
            raise RuntimeError("A Chinese lesson practice prompt or option has no English source text")
        if source in translation_cache:
            return translation_cache[source]
        result = normalise_malay(translator.translate(source))
        if not result:
            raise RuntimeError("Malay practice translation returned empty text: " + source)
        translation_cache[source] = result
        return result

    added_questions = 0
    added_options = 0
    for level in ("beginner", "intermediate", "advanced"):
        for lesson in lessons.get(level, []):
            lesson_id = lesson["id"]
            source_practices = lesson.get("practices") or []
            current = existing.get(lesson_id, [])
            completed = []
            for index, practice in enumerate(source_practices):
                old = current[index] if index < len(current) else None
                old_options = old.get("options", []) if isinstance(old, dict) else []
                if lesson_id in BASELINE_CHINESE_LESSON_IDS and isinstance(old, dict) and old.get("q") and len(old_options) == len(practice.get("options", [])) and all(str(x or "").strip() for x in old_options):
                    completed.append(old)
                    continue
                q_text = translate(practice.get("q", {}).get("en"))
                option_texts = [translate(option.get("en")) for option in practice.get("options", [])]
                if len(option_texts) != 4:
                    raise RuntimeError(f"{lesson_id} practice {index} does not have exactly four options")
                completed.append({"q": q_text, "options": option_texts})
                added_questions += 1
                added_options += len(option_texts)
            existing[lesson_id] = completed

    lesson_count = sum(len(items) for items in lessons.values())
    if len(existing) != lesson_count:
        missing = sorted(set(lesson["id"] for items in lessons.values() for lesson in items) - set(existing))
        raise RuntimeError(f"Malay practice support covers {len(existing)} of {lesson_count} lessons; missing {missing[:10]}")
    support["ownerApprovalStatus"] = "approved_for_live_community_review"
    support["reviewBasis"] = "ai_assisted_owner_approved_for_live_review"
    provenance_note = (
        "Phase 3 Chinese lesson practice prompts and options are translated locally with offline Argos en-ms, "
        "normalised for Malaysian Malay, and owner-approved for live community review; not independently human-reviewed."
    )
    current_provenance = str(support.get("provenance", "")).strip()
    if provenance_note not in current_provenance:
        support["provenance"] = (current_provenance + " " + provenance_note).strip()
    SUPPORT_FILE.write_text(
        "window.SWIFT_MALAY_LEARNING_SUPPORT_TRANSLATIONS = "
        + json.dumps(support, ensure_ascii=False, indent=2)
        + ";\n",
        encoding="utf-8"
    )
    print(f"Malay practice support covers {lesson_count} Chinese lessons; generated {added_questions} questions and {added_options} option translations.")

if __name__ == "__main__":
    main()
