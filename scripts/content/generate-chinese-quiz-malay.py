import importlib.util
import json
import re
from pathlib import Path

import argostranslate.package
import argostranslate.translate

ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / "content/quiz/questions.zh-en.draft.json"
TARGET = ROOT / "content/quiz/questions.zh-ms.draft.json"

def clean(value):
    return " ".join(str(value or "").replace("\u0000", "").split()).strip()

def load_malay_normaliser():
    source = ROOT / "scripts/content/generate-malay-dictionary-translations.py"
    spec = importlib.util.spec_from_file_location("malay_dictionary_translations", source)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module.normalise_malay

normalise_malay = load_malay_normaliser()
def install_english_malay():
    available = argostranslate.package.get_available_packages()
    package = next((p for p in available if p.from_code == "en" and p.to_code == "ms"), None)
    if package is None:
        raise RuntimeError("Argos Translate en-ms model is unavailable")
    installed = argostranslate.translate.get_installed_languages()
    source = next((x for x in installed if x.code == "en"), None)
    target = next((x for x in installed if x.code == "ms"), None)
    if source and target:
        try:
            source.get_translation(target)
            return
        except Exception:
            pass
    argostranslate.package.install_from_path(package.download())

# Idempotence contract: stable question IDs are merged into the existing draft pack;
# rerunning this generator on committed output must not create new records or drift.
def main():
    source_pack = json.loads(SOURCE.read_text(encoding="utf-8"))
    target_pack = json.loads(TARGET.read_text(encoding="utf-8"))
    existing = {q["question_id"]: q for q in target_pack.get("questions", [])}
    argostranslate.package.update_package_index()
    install_english_malay()
    installed = argostranslate.translate.get_installed_languages()
    en = next(x for x in installed if x.code == "en")
    ms = next(x for x in installed if x.code == "ms")
    translator = en.get_translation(ms)

    translation_cache = {}

    def translate(value):
        source_text = clean(value)
        if not source_text:
            raise RuntimeError("Refusing to translate an empty source field")
        if source_text in translation_cache:
            return translation_cache[source_text]

        # Preserve Chinese lexical targets in sentence-translation templates.
        # The offline model can drop these tokens and collapse distinct distractors.
        sentence_match = re.fullmatch(
            r"In what situation would you use [“\"']?(.+?)[”\"']?\??",
            source_text,
            flags=re.IGNORECASE,
        )
        prompt_match = re.fullmatch(
            r"In the context of (.+?), which Chinese sentence means: [“\"']In what situation would you use (.+?)[”\"']\??",
            source_text,
            flags=re.IGNORECASE,
        )
        conjunction_prompt = re.fullmatch(
            r"Which Chinese word means [“\"'](although|even though)[”\"']\??",
            source_text,
            flags=re.IGNORECASE,
        )
        if sentence_match:
            target = sentence_match.group(1).strip().rstrip("?").strip("“”\"'")
            result = "Dalam situasi apakah anda akan menggunakan “" + target + "”?"
        elif prompt_match:
            topic = prompt_match.group(1).strip()
            target = prompt_match.group(2).strip().rstrip("?").strip("“”\"'")
            result = (
                "Dalam konteks " + topic.lower()
                + ", ayat bahasa Cina yang manakah bermaksud: "
                + "“Dalam situasi apakah anda akan menggunakan " + target + "?”"
            )
        elif conjunction_prompt:
            term = conjunction_prompt.group(1).casefold()
            result = (
                "Perkataan bahasa Cina yang manakah bermaksud “walaupun”?"
                if term == "although"
                else "Ungkapan bahasa Cina yang manakah bermaksud “walaupun begitu”?"
            )
        else:
            # Curated Malaysian Malay glosses prevent close conjunctions from
            # collapsing to one distractor label in the offline translation.
            authored = {
                "so; therefore": "jadi; oleh itu",
                "even though": "walaupun begitu",
                "although": "walaupun",
                "however; nevertheless": "namun begitu",
                "still; nevertheless": "masih; walaupun begitu",
            }
            result = authored.get(source_text.casefold())
            if result is None:
                result = normalise_malay(translator.translate(source_text))
        if not result:
            raise RuntimeError("Malay translation returned empty text: " + source_text)
        translation_cache[source_text] = result
        return result

    added = 0
    for source in source_pack["questions"]:
        source_id = source["question_id"]
        target_id = source_id.replace("zh-en-", "zh-ms-", 1)
        if target_id in existing and str(existing[target_id].get("provenance", "")).startswith(
            "Original SwiftDictionary Chinese Quiz item with machine-assisted Malaysian Standard Malay support text"
        ):
            continue
        question = dict(source)
        question["question_id"] = target_id
        if source["question_type"] == "knowledge":
            question["prompt_learning"] = source["prompt_learning"]
            question["prompt_translation"] = translate(source["prompt_translation"])
            question["options"] = [
                {**option, "translation_text": translate(option["translation_text"])}
                for option in source["options"]
            ]
        elif source["question_type"] == "chinese_translation":
            question["prompt_learning"] = translate(source["prompt_learning"])
            question["prompt_translation"] = translate(source["prompt_translation"])
            question["options"] = [
                {**option, "learning_text": translate(option["learning_text"])}
                for option in source["options"]
            ]
        else:
            raise RuntimeError("Unsupported question type: " + str(source.get("question_type")))
        question["explanation_learning"] = source["explanation_learning"]
        question["explanation_translation"] = translate(source["explanation_translation"])
        question["contentStatus"] = "approved"
        question["reviewBasis"] = "ai_assisted_owner_approved_for_live_review"
        question["provenance"] = (
            "Original SwiftDictionary Phase 4 Chinese Quiz item with offline Argos en-ms "
            "support translation, Malaysian Malay normalisation and owner-approved live-review metadata. "
            "Not independently human-reviewed."
        )
        question.pop("release_approved", None)
        existing[target_id] = question
        added += 1

    merged = [existing[q["question_id"].replace("zh-en-", "zh-ms-", 1)] for q in source_pack["questions"]]
    target_pack["schema_version"] = 1
    target_pack["status"] = "draft"
    target_pack["learning_language_code"] = "zh"
    target_pack["translation_language_code"] = "ms"
    target_pack["description"] = (
        "Chinese-learning Quiz with Malaysian Standard Malay support. Includes the original 145-question "
        "baseline plus 440 Phase 4 additions across all 55 new lessons, for 585 total questions. "
        "English prompts/glosses/explanations are translated locally with the offline Argos en-ms model "
        "and normalised for Malaysian Malay. All new translations are owner-approved for live community "
        "review, not independently human-reviewed. This is a draft import pack only."
    )
    target_pack["questions"] = merged
    if len(merged) != len(source_pack["questions"]):
        raise RuntimeError("Malay pack and English source bank question counts differ")
    TARGET.write_text(json.dumps(target_pack, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Generated {added} new Malay translations; pack now contains {len(merged)} questions.")

if __name__ == "__main__":
    main()
