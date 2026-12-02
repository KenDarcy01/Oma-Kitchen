#!/usr/bin/env bash
# Run by pages.yml after the build: copies the cookbook's dish photos into out/img/dishes/ as small WebP
# files for the landing page, and lists them in out/dishes.json. Usage: landing/fetch-dishes.sh out
set -euo pipefail
OUT="${1:-out}"
SUPABASE_URL="https://fpgrghfzlpfxoshlamjo.supabase.co"
# Public by design: row-level security only allows reading published recipes with this key.
KEY="sb_publishable_NPOaC0P4Yx5KfJ2f7NHKtQ_oK317wRY"

curl -fsS "$SUPABASE_URL/rest/v1/oma_recipes?select=slug,title,subtitle,category,photo_path&published=eq.true&photo_path=not.is.null&order=created_at.desc" \
  -H "apikey: $KEY" -H "Authorization: Bearer $KEY" > /tmp/recipes.json

mkdir -p "$OUT/img/dishes"
jq -c '.[]' /tmp/recipes.json | while read -r r; do
  slug=$(jq -r .slug <<<"$r"); path=$(jq -r .photo_path <<<"$r")
  out="$OUT/img/dishes/$slug.webp"
  [ -f "$out" ] && continue
  curl -fsS "$SUPABASE_URL/storage/v1/object/public/oma-photos/$path" -o /tmp/dish
  cwebp -quiet -resize 900 0 -q 74 /tmp/dish -o "$out"
  echo "added $out"
done

jq '[.[] | {slug, title, subtitle, category, img: ("/img/dishes/" + .slug + ".webp")}]' /tmp/recipes.json > "$OUT/dishes.json"
