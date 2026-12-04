#!/bin/sh
# Cache-busting: stamp CSS/JS URLs in index.html with a short content hash.
# Run before every commit that changes assets/css or assets/js.
set -e
cd "$(dirname "$0")/.."
css=$(shasum assets/css/site.css | cut -c1-10)
js=$(shasum assets/js/main.js | cut -c1-10)
sed -i '' -E "s#/assets/css/site\.css(\?v=[a-f0-9]+)?#/assets/css/site.css?v=$css#; s#/assets/js/main\.js(\?v=[a-f0-9]+)?#/assets/js/main.js?v=$js#" index.html
grep -o '/assets/[a-z]*/[a-z]*\.[a-z]*?v=[a-f0-9]*' index.html
