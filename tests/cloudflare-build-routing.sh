#!/usr/bin/env bash
set -euo pipefail

trap 'echo "ERROR: cloudflare-build-routing assertion failed at line ${LINENO}: ${BASH_COMMAND}" >&2' ERR

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

# U2.9.1/U3.2 regression: Collections remains a production runtime, but is
# requested through the feature loader only after the signed-in Profile route.
COLLECTION_SCRIPT='favorite-collections.js?v=3.2.1-p3'
FLASHCARDS_SCRIPT='flashcards.js?v=3.10.0-ja55'
GAMES_SCRIPT='games.js?v=3.10.0-ja55'
QUIZ_SCRIPT='quiz.js?v=3.10.0-ja55'
QUIZ_TYPING_SCRIPT='quiz-typing-practice.js?v=3.1.0-p6'
LESSONS_SCRIPT='lessons.js?v=4.0.0-ja-preview1'
LESSON_TYPING_SCRIPT='lesson-typing-practice.js?v=3.1.0-p4'
LESSON_CONFIRMATION_SCRIPT='permanent-lesson-confirmation.js?v=2.8.0-r4'
LESSON_HIGHLIGHTS_SCRIPT='lesson-topic-highlights.js?v=2.7.0-r7'
LESSONS_STYLE='lessons-ui.css?v=4.0.0-ja1'
LESSONS_STYLE_BUILD='lessons-ui.css?v=4.0.0-ja1'
FEATURE_LOADER_TAG='<script src="js/core/feature-loader.js?v=4.0.0-ja-preview1"></script>'
CONTENT_LOADER_TAG='<script src="js/core/content-loader.js?v=4.0.0-ja1"></script>'
RELEASE_NOTES_SCRIPT='release-notes.js?v=3.10.0-r1'
DAILY_LEARNING_SCRIPT='daily-learning.js?v=3.10.0-ja55'
failed=0
check_file() {
  if [[ ! -f "$ROOT/$1" ]]; then
    echo "ERROR: required file is missing: $1" >&2
    failed=1
  fi
}
check_contains() {
  if ! grep -Fq "$2" "$ROOT/$1"; then
    echo "ERROR: expected '$2' in $1" >&2
    failed=1
  fi
}
check_absent() {
  if grep -Fq "$2" "$ROOT/$1"; then
    echo "ERROR: unexpected '$2' in $1" >&2
    failed=1
  fi
}
check_file "favorite-collections.js"
check_file "quiz.js"
check_file "quiz-typing-practice.js"
check_file "js/core/feature-loader.js"
check_contains "index.html" "$FEATURE_LOADER_TAG"
check_contains "index.html" "$CONTENT_LOADER_TAG"
check_contains "index.html" "$RELEASE_NOTES_SCRIPT"
check_contains "build.sh" "3.10.0-ja55"
check_absent "build.sh" "daily-learning.js?v=3.6.0-p20"
check_contains "js/core/feature-loader.js" "$COLLECTION_SCRIPT"
check_contains "js/core/feature-loader.js" "$FLASHCARDS_SCRIPT"
check_contains "js/core/feature-loader.js" "$GAMES_SCRIPT"
check_contains "js/core/feature-loader.js" "$QUIZ_SCRIPT"
check_contains "js/core/feature-loader.js" "$QUIZ_TYPING_SCRIPT"
check_contains "js/core/feature-loader.js" "$LESSONS_SCRIPT"
check_contains "js/core/feature-loader.js" "$LESSON_TYPING_SCRIPT"
check_contains "js/core/feature-loader.js" "$LESSON_CONFIRMATION_SCRIPT"
check_contains "js/core/feature-loader.js" "$LESSON_HIGHLIGHTS_SCRIPT"
check_contains "js/core/feature-loader.js" "$LESSONS_STYLE"
check_absent "index.html" "lessons-ui.css"
check_absent "index.html" "premium-plan.css"
check_contains "index.html" "initialiseFavoriteCollections"
check_contains "quiz.js" "initialiseQuizPage"
if (( failed )); then
  echo "ERROR: Cloudflare build-routing assertions failed; inspect the specific errors above." >&2
  exit 1
fi
if grep -q '<script[^>]*favorite-collections\.js' "$ROOT/index.html" || grep -q '<script[^>]*quiz-typing-practice\.js' "$ROOT/index.html" || grep -q '<script[^>]*quiz\.js' "$ROOT/index.html" || grep -q '<script[^>]*src="lesson-typing-practice\.js' "$ROOT/index.html" || grep -q '<script[^>]*src="permanent-lesson-confirmation\.js' "$ROOT/index.html" || grep -q '<script[^>]*src="lessons\.js' "$ROOT/index.html" || grep -q '<script[^>]*src="lesson-topic-highlights\.js' "$ROOT/index.html"; then
  echo "ERROR: Dashboard Collections is still eagerly downloaded" >&2
  exit 1
fi
account_line="$(grep -nF '<script src="account-deletion.js' "$ROOT/index.html" | tail -n1 | cut -d: -f1)"
if [[ -z "$account_line" ]]; then
  echo "ERROR: account-deletion.js must remain in the shared application shell" >&2
  exit 1
fi
if grep -q 'loadFavoriteCollections\|swiftFavoriteCollectionsScript' "$ROOT/supabase-config.js"; then
  echo "ERROR: Collections must not depend on the generated Supabase config loader" >&2
  exit 1
fi

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
cp "$ROOT/build.sh" "$TMP/build.sh"
cp "$ROOT/index.html" "$TMP/index.html"
cp "$ROOT/favorite-collections.js" "$TMP/favorite-collections.js"
cp "$ROOT/quiz.js" "$TMP/quiz.js"
cp "$ROOT/quiz-typing-practice.js" "$TMP/quiz-typing-practice.js"
cp "$ROOT/lessons.js" "$TMP/lessons.js"
cp "$ROOT/lessons-ui.css" "$TMP/lessons-ui.css"
cp "$ROOT/premium-plan.css" "$TMP/premium-plan.css"
cp "$ROOT/premium-plan.html" "$TMP/premium-plan.html"
cp "$ROOT/premium-plan-account.js" "$TMP/premium-plan-account.js"
cp "$ROOT/release-notes.js" "$TMP/release-notes.js"
mkdir -p "$TMP/data"
cp "$ROOT/data/premium-plan-config.json" "$TMP/data/premium-plan-config.json"
cp "$ROOT/data/release-notes.json" "$TMP/data/release-notes.json"
cp "$ROOT/lesson-typing-practice.js" "$TMP/lesson-typing-practice.js"
cp "$ROOT/permanent-lesson-confirmation.js" "$TMP/permanent-lesson-confirmation.js"
cp "$ROOT/lesson-topic-highlights.js" "$TMP/lesson-topic-highlights.js"
mkdir -p "$TMP/js/core"
cp "$ROOT/js/core/feature-loader.js" "$TMP/js/core/feature-loader.js"
cp "$ROOT/js/core/ui-notifications.js" "$TMP/js/core/ui-notifications.js"
cp "$ROOT/favicon.svg" "$TMP/favicon.svg"
cp "$ROOT/mock-testing.js" "$TMP/mock-testing.js"
cp "$ROOT/README.md" "$TMP/README.md"
cp "$ROOT/playwright.config.js" "$TMP/playwright.config.js"
cp "$ROOT/ARPHICPL.TXT" "$TMP/ARPHICPL.TXT"
cp "$ROOT/THIRD_PARTY_NOTICES.md" "$TMP/THIRD_PARTY_NOTICES.md"
cp "$ROOT/SUPABASE-MIGRATION-2.2.0.sql" "$TMP/SUPABASE-MIGRATION-2.2.0.sql"
cp "$ROOT/SUPABASE-MIGRATION-2.2.0-TESTING-ALLOWANCE.sql" "$TMP/SUPABASE-MIGRATION-2.2.0-TESTING-ALLOWANCE.sql"
mkdir -p "$TMP/.github/workflows" "$TMP/content/quiz" "$TMP/content/flashcards" "$TMP/docs" "$TMP/scripts" "$TMP/supabase/migrations" "$TMP/tests" "$TMP/ops/staging" "$TMP/content/educationtile"
printf "fixture" > "$TMP/.github/workflows/example.yml"
printf "fixture" > "$TMP/content/quiz/example.json"
printf "fixture" > "$TMP/docs/example.md"
printf "fixture" > "$TMP/scripts/example.sh"
printf "fixture" > "$TMP/supabase/migrations/example.sql"
printf "fixture" > "$TMP/tests/example.test.js"
printf "staging seed fixture" > "$TMP/ops/staging/example.sql"
printf "unreviewed answer key fixture" > "$TMP/content/educationtile/example.draft.json"
printf "flashcard answer key fixture" > "$TMP/content/flashcards/example.draft.json"
cd "$TMP"
cp build.sh build-test.sh

write_sample_config() {
  cat > supabase-config.js <<'EOF'
window.SWIFT_SUPABASE_CONFIG = {
  url: "https://ivatvkfrtifgfheeaelj.supabase.co",
  anonKey: "sb_publishable_preview_test"
};
window.SWIFT_SUPABASE_PRODUCTION_CONFIG = {
  url: "https://pzymiesazmpyvnfvsbsc.supabase.co",
  anonKey: "sb_publishable_production_test"
};
EOF
}

# Local development must not overwrite the checked-in configuration.
printf '%s\n' 'local-config-sentinel' > supabase-config.js
bash build-test.sh >/dev/null
grep -q '^local-config-sentinel$' supabase-config.js

# Preview branches use the Singapore staging project and its checked-in key.
write_sample_config
env CF_PAGES=1 CF_PAGES_BRANCH=feature/test \
  SWIFT_SUPABASE_URL=https://ivatvkfrtifgfheeaelj.supabase.co \
  SWIFT_SUPABASE_PUBLISHABLE_KEY=sb_publishable_preview_test bash build-test.sh >/dev/null
grep -q 'ivatvkfrtifgfheeaelj.supabase.co' supabase-config.js
grep -q 'sb_publishable_preview_test' supabase-config.js
grep -Fq "$DAILY_LEARNING_SCRIPT" js/core/feature-loader.js
if grep -q '<script[^>]*src="lesson-typing-practice\.js' index.html || grep -q '<script[^>]*src="permanent-lesson-confirmation\.js' index.html || grep -q '<script[^>]*src="lessons\.js' index.html || grep -q '<script[^>]*src="lesson-topic-highlights\.js' index.html; then
  echo "ERROR: preview build reintroduced an eager Lessons runtime" >&2
  exit 1
fi
if grep -q 'mock-testing.js' index.html; then
  echo "ERROR: preview HTML still loads the local mock adapter" >&2
  exit 1
fi
for path in mock-testing.js README.md playwright.config.js SUPABASE-MIGRATION-2.2.0.sql SUPABASE-MIGRATION-2.2.0-TESTING-ALLOWANCE.sql .github content docs scripts supabase tests ops build.sh; do
  if [[ -e "$path" ]]; then
    echo "ERROR: staging preview artifact still contains development-only path: $path" >&2
    exit 1
  fi
done
if [[ -e content/flashcards ]]; then
  echo "ERROR: preview artifact exposes Flashcard authoring answer keys" >&2
  exit 1
fi
grep -q 'swiftdictionary-anonymous-saved' supabase-config.js
grep -Fq "$COLLECTION_SCRIPT" js/core/feature-loader.js
grep -Fq "$FLASHCARDS_SCRIPT" js/core/feature-loader.js
grep -Fq "$GAMES_SCRIPT" js/core/feature-loader.js
grep -Fq "$FEATURE_LOADER_TAG" index.html
grep -Fq "$CONTENT_LOADER_TAG" index.html
test -f favorite-collections.js
test -f premium-plan.html
test -f premium-plan.css
test -f premium-plan-account.js
test -f release-notes.js
test -f data/premium-plan-config.json
test -f data/release-notes.json
grep -q '3.10.0' data/release-notes.json
if grep -Eqi '3\\.8\\.0|Premium|Paddle' data/release-notes.json; then
  echo "ERROR: public What's New manifest exposes unreleased Premium implementation details" >&2
  exit 1
fi
grep -q "$RELEASE_NOTES_SCRIPT" index.html
test -f js/core/feature-loader.js
test -f quiz.js
test -f quiz-typing-practice.js
grep -Fq "$QUIZ_SCRIPT" js/core/feature-loader.js
grep -Fq "$QUIZ_TYPING_SCRIPT" js/core/feature-loader.js
grep -Fq "$LESSONS_SCRIPT" js/core/feature-loader.js
grep -Fq "$LESSON_TYPING_SCRIPT" js/core/feature-loader.js
grep -Fq "$LESSON_CONFIRMATION_SCRIPT" js/core/feature-loader.js
grep -Fq "$LESSON_HIGHLIGHTS_SCRIPT" js/core/feature-loader.js
grep -Fq "$LESSONS_STYLE_BUILD" js/core/feature-loader.js
! grep -Fq 'lessons-ui.css' index.html
! grep -Fq 'premium-plan.css' index.html
test -f lessons-ui.css
test -f premium-plan.css
test -f premium-plan.html
test -f premium-plan-account.js
test -f release-notes.js
test -f data/premium-plan-config.json
test -f data/release-notes.json
grep -q 'premium-plan-account.js' premium-plan.html
grep -q 'data/premium-plan-config.json' premium-plan-account.js
grep -q '3.10.0' data/release-notes.json
grep -q "$RELEASE_NOTES_SCRIPT" index.html
test -f lessons.js
test -f lesson-typing-practice.js
test -f permanent-lesson-confirmation.js
test -f lesson-topic-highlights.js
test -f js/core/ui-notifications.js
test -f favicon.svg
if grep -q 'favorite-collections.js' supabase-config.js; then
  echo "ERROR: generated preview config should not load Collections" >&2
  exit 1
fi

# Production requires its explicit environment variables and project URL.
env CF_PAGES=1 CF_PAGES_BRANCH=main \
  SWIFT_SUPABASE_URL=https://pzymiesazmpyvnfvsbsc.supabase.co \
  SWIFT_SUPABASE_PUBLISHABLE_KEY=sb_publishable_production_test bash build-test.sh >/dev/null
grep -q 'pzymiesazmpyvnfvsbsc.supabase.co' supabase-config.js
grep -q 'sb_publishable_production_test' supabase-config.js
grep -Fq "$DAILY_LEARNING_SCRIPT" js/core/feature-loader.js
if grep -q 'mock-testing.js' index.html; then
  echo "ERROR: production HTML still loads the local mock adapter" >&2
  exit 1
fi
for path in mock-testing.js README.md playwright.config.js SUPABASE-MIGRATION-2.2.0.sql SUPABASE-MIGRATION-2.2.0-TESTING-ALLOWANCE.sql .github content docs scripts supabase tests ops build.sh; do
  if [[ -e "$path" ]]; then
    echo "ERROR: production artifact still contains development-only path: $path" >&2
    exit 1
  fi
done
test -f ARPHICPL.TXT
test -f THIRD_PARTY_NOTICES.md
grep -q 'swiftdictionary-anonymous-saved' supabase-config.js
grep -Fq "$COLLECTION_SCRIPT" js/core/feature-loader.js
grep -Fq "$FLASHCARDS_SCRIPT" js/core/feature-loader.js
grep -Fq "$GAMES_SCRIPT" js/core/feature-loader.js
grep -Fq "$FEATURE_LOADER_TAG" index.html
test -f favorite-collections.js
test -f js/core/feature-loader.js
test -f quiz.js
test -f quiz-typing-practice.js
grep -Fq "$QUIZ_SCRIPT" js/core/feature-loader.js
grep -Fq "$QUIZ_TYPING_SCRIPT" js/core/feature-loader.js
grep -Fq "$LESSONS_SCRIPT" js/core/feature-loader.js
grep -Fq "$LESSON_TYPING_SCRIPT" js/core/feature-loader.js
grep -Fq "$LESSON_CONFIRMATION_SCRIPT" js/core/feature-loader.js
test -f lessons.js
test -f lesson-typing-practice.js
test -f permanent-lesson-confirmation.js
test -f lesson-topic-highlights.js
test -f favicon.svg

# Cross-environment mistakes and invalid keys must fail closed.
if env CF_PAGES=1 CF_PAGES_BRANCH=main \
  SWIFT_SUPABASE_URL=https://ivatvkfrtifgfheeaelj.supabase.co \
  SWIFT_SUPABASE_PUBLISHABLE_KEY=sb_publishable_production_test bash build-test.sh >/dev/null 2>&1; then
  echo "ERROR: production accepted the staging project URL" >&2
  exit 1
fi
write_sample_config
env CF_PAGES=1 CF_PAGES_BRANCH=feature/test \
  SWIFT_SUPABASE_URL=https://pzymiesazmpyvnfvsbsc.supabase.co \
  SWIFT_SUPABASE_PUBLISHABLE_KEY=legacy-anon-key bash build-test.sh >/dev/null
grep -q 'ivatvkfrtifgfheeaelj.supabase.co' supabase-config.js
grep -q 'sb_publishable_preview_test' supabase-config.js
if env CF_PAGES=1 SWIFT_SUPABASE_URL=https://ivatvkfrtifgfheeaelj.supabase.co \
  SWIFT_SUPABASE_PUBLISHABLE_KEY=sb_publishable_preview_test bash build-test.sh >/dev/null 2>&1; then
  echo "ERROR: build accepted a missing branch identifier" >&2
  exit 1
fi

# Preview builds can omit optional Cloudflare variables and still resolve staging safely.
write_sample_config
env -u SWIFT_SUPABASE_URL -u SWIFT_SUPABASE_PUBLISHABLE_KEY \
  CF_PAGES=1 CF_PAGES_BRANCH=feature/test bash build-test.sh >/dev/null
grep -q 'ivatvkfrtifgfheeaelj.supabase.co' supabase-config.js
grep -q 'sb_publishable_preview_test' supabase-config.js

# Preview ignores production-scoped Cloudflare variables and remains pinned to staging.
write_sample_config
env CF_PAGES=1 CF_PAGES_BRANCH=feature/test \
  SWIFT_SUPABASE_URL=https://pzymiesazmpyvnfvsbsc.supabase.co \
  SWIFT_SUPABASE_PUBLISHABLE_KEY=sb_publishable_production_test bash build-test.sh >/dev/null
grep -q 'ivatvkfrtifgfheeaelj.supabase.co' supabase-config.js
grep -q 'sb_publishable_preview_test' supabase-config.js

# Missing staging key and missing production variables both fail closed.
printf '%s\n' 'no-staging-key' > supabase-config.js
if env -u SWIFT_SUPABASE_URL -u SWIFT_SUPABASE_PUBLISHABLE_KEY \
  CF_PAGES=1 CF_PAGES_BRANCH=feature/test bash build-test.sh >/dev/null 2>&1; then
  echo "ERROR: preview accepted a missing staging publishable key" >&2
  exit 1
fi
if env -u SWIFT_SUPABASE_URL -u SWIFT_SUPABASE_PUBLISHABLE_KEY \
  CF_PAGES=1 CF_PAGES_BRANCH=main bash build-test.sh >/dev/null 2>&1; then
  echo "ERROR: production accepted missing environment variables" >&2
  exit 1
fi

echo "PASS: local preservation, staging preview fallback, production routing, and fail-closed configuration checks"
