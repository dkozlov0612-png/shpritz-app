#!/usr/bin/env bash
# Собирает страницы приложения внутрь: код, запасной каталог, шрифт остаётся с Google Fonts
set -e
cd "$(dirname "$0")"; rm -rf www; mkdir -p www/data
cp ../public/*.js ../public/*.html ../public/icon-192.png www/; rm -f www/sw.js www/parse.js
cp ../public/data/*.json www/data/
curl -sf https://shpritz-app.web.app/__/firebase/init.json -o www/data/fb.json || echo '{}' > www/data/fb.json
python3 -c 'import json;print("Вход Firebase:", "настроен" if json.load(open("www/data/fb.json")).get("apiKey") else "ещё нет ключа")'
