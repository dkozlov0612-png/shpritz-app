#!/usr/bin/env bash
# ИИ-консультант: ключ, хранилище секрета и маленький сервер. Запускать в Cloud Shell после подключения оплаты
set -e
cd "$(dirname "$0")/.."
P=shpritz-app; REG=europe-west1; SA=shpritz-ai@$P.iam.gserviceaccount.com
gcloud config set project $P 2>/dev/null
[ "$(gcloud billing projects describe $P --format='value(billingEnabled)')" = True ] || { echo; echo "СНАЧАЛА ОПЛАТА: к проекту shpritz-app ещё не подключена карта."; exit 0; }
gcloud services enable run.googleapis.com secretmanager.googleapis.com generativelanguage.googleapis.com apikeys.googleapis.com iam.googleapis.com firestore.googleapis.com
gcloud iam service-accounts describe $SA >/dev/null 2>&1 || { gcloud iam service-accounts create shpritz-ai; sleep 10; }
gcloud projects add-iam-policy-binding $P --member=serviceAccount:$SA --role=roles/datastore.user --condition=None >/dev/null
if ! gcloud secrets describe gemini-key >/dev/null 2>&1; then
  K=$(gcloud services api-keys list --filter='displayName=shpritz-ai' --format='value(name)' | head -1)
  [ -n "$K" ] || { gcloud services api-keys create --display-name=shpritz-ai --api-target=service=generativelanguage.googleapis.com >/dev/null 2>&1; sleep 5; K=$(gcloud services api-keys list --filter='displayName=shpritz-ai' --format='value(name)' | head -1); }
  gcloud services api-keys get-key-string "$K" --format='value(keyString)' | tr -d '\n' | gcloud secrets create gemini-key --replication-policy=automatic --data-file=- >/dev/null
fi
gcloud secrets add-iam-policy-binding gemini-key --member=serviceAccount:$SA --role=roles/secretmanager.secretAccessor >/dev/null
gcloud run deploy shpritz-ai --region=$REG --image=docker.io/library/node:22-alpine --service-account=$SA --allow-unauthenticated --max-instances=2 --memory=256Mi --timeout=30 \
  --set-env-vars="CODE=$(base64 -w0 server/ai.mjs)" --set-secrets=GEMINI_KEY=gemini-key:latest --command=node --args="^@^-e@import('data:text/javascript;base64,'+process.env.CODE)" --quiet
M=$(python3 -c 'import json;print(json.load(open("public/data/ai.json"))["model"])')
echo; echo "Проверяю Gemini…"
gcloud secrets versions access latest --secret=gemini-key | { read -r K || true; curl -s "https://generativelanguage.googleapis.com/v1beta/models/$M:generateContent" -H @<(echo "x-goog-api-key: $K") -H 'content-type: application/json' -d '{"contents":[{"parts":[{"text":"Ответь одним словом: да"}]}]}'; } | python3 -c 'import json,sys;d=json.load(sys.stdin);print("Gemini отвечает" if d.get("candidates") else "Gemini пока не отвечает: "+d.get("error",{}).get("message","")[:300])'
echo "ГОТОВО"; gcloud run services describe shpritz-ai --region=$REG --format='value(status.url)'
