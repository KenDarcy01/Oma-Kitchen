#!/usr/bin/env bash
# Builds the static cookbook for the native apps into out/.
# Unlike the website, the app has no landing page: it opens straight onto the recipes.
set -euo pipefail
cd "$(dirname "$0")/.."

export NEXT_PUBLIC_SUPABASE_URL="${NEXT_PUBLIC_SUPABASE_URL:-https://fpgrghfzlpfxoshlamjo.supabase.co}"
export NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY="${NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:-sb_publishable_NPOaC0P4Yx5KfJ2f7NHKtQ_oK317wRY}"
export NEXT_PUBLIC_BASE_PATH=""
export NEXT_PUBLIC_NATIVE_APP=1

npx next build

# The app starts on the recipe list. Capacitor serves the root index.html for "/" (and, on
# Android, for any path without a file extension), so make it the recipe list page itself.
# A tiny script first sets the address to /recipes/ so the page wakes up where it belongs;
# every later move is an in-app navigation that fetches the pages' .txt data files.
sed 's#<head>#<head><script>if(location.pathname==="/")history.replaceState(null,"","/recipes/"+location.search)</script>#' \
  out/recipes/index.html > out/index.html
grep -q 'history.replaceState' out/index.html

test -f out/recipes/index.html
echo "Native web bundle ready in out/"
