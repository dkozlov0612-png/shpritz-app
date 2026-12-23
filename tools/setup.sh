#!/usr/bin/env bash
# Один раз в Cloud Shell: разрешает репозиторию выкладывать приложение, без ключей
set -e
P=shpritz-app; R=dkozlov0612-png/shpritz-app
gcloud config set project $P
N=$(gcloud projects describe $P --format='value(projectNumber)')
gcloud services enable iamcredentials.googleapis.com sts.googleapis.com iam.googleapis.com firebasehosting.googleapis.com firebaserules.googleapis.com firestore.googleapis.com firebase.googleapis.com identitytoolkit.googleapis.com
gcloud iam service-accounts describe gh-deploy@$P.iam.gserviceaccount.com >/dev/null 2>&1 || gcloud iam service-accounts create gh-deploy
gcloud iam workload-identity-pools describe github --location=global >/dev/null 2>&1 || gcloud iam workload-identity-pools create github --location=global
gcloud iam workload-identity-pools providers describe github --location=global --workload-identity-pool=github >/dev/null 2>&1 || gcloud iam workload-identity-pools providers create-oidc github --location=global --workload-identity-pool=github --issuer-uri=https://token.actions.githubusercontent.com --attribute-mapping=google.subject=assertion.sub,attribute.repository=assertion.repository --attribute-condition="assertion.repository=='$R'"
sleep 15
gcloud projects add-iam-policy-binding $P --member=serviceAccount:gh-deploy@$P.iam.gserviceaccount.com --role=roles/firebasehosting.admin --condition=None >/dev/null
for role in firebaserules.admin datastore.viewer; do gcloud projects add-iam-policy-binding $P --member=serviceAccount:gh-deploy@$P.iam.gserviceaccount.com --role=roles/$role --condition=None >/dev/null; done
gcloud iam service-accounts add-iam-policy-binding gh-deploy@$P.iam.gserviceaccount.com --role=roles/iam.workloadIdentityUser --member="principalSet://iam.googleapis.com/projects/$N/locations/global/workloadIdentityPools/github/attribute.repository/$R" >/dev/null
gcloud firestore databases describe --database='(default)' >/dev/null 2>&1 || gcloud firestore databases create --location=europe-west1 --quiet >/dev/null
# вход для администратора
T=$(gcloud auth print-access-token)
call() { curl -s -X "$1" -H "Authorization: Bearer $T" -H "x-goog-user-project: $P" -H 'Content-Type: application/json' "$2" ${3:+--data-binary @-} <<<"${3:-}"; }
call GET "https://firebase.googleapis.com/v1beta1/projects/$P/webApps" | grep -q '"appId"' || { call POST "https://firebase.googleapis.com/v1beta1/projects/$P/webApps" '{"displayName":"Shpritz"}' >/dev/null; echo "Веб-приложение зарегистрировано"; }
IT=https://identitytoolkit.googleapis.com
C=$(call PATCH "$IT/admin/v2/projects/$P/config?updateMask=signIn.email.enabled,signIn.email.passwordRequired" '{"signIn":{"email":{"enabled":true,"passwordRequired":true}}}')
if ! grep -q '"signIn"' <<<"$C"; then
  echo; echo "ОСТАЛСЯ ОДИН ШАГ: откройте https://console.firebase.google.com/project/$P/authentication и нажмите Get started."
  echo "Потом запустите эту команду ещё раз."; exit 0
fi
DOC="https://firestore.googleapis.com/v1/projects/$P/databases/(default)/documents/admins"
if [ "$1" != "пароль" ] && call GET "$DOC" | grep -q '/admins/'; then echo "Администратор уже есть"; else
  echo; echo "Логин администратора: admin. Придумайте пароль, на экране он не показывается."
  while :; do read -rsp "Пароль, не меньше 10 знаков: " W; echo; [ ${#W} -ge 10 ] || { echo "Слишком короткий."; continue; }; read -rsp "Ещё раз: " W2; echo; [ "$W" = "$W2" ] && break; echo "Пароли не совпали."; done
  js() { W="$W" U="$1" python3 -c 'import json,os;d={"email":"admin@shpritz.lv","password":os.environ["W"],"emailVerified":True};u=os.environ["U"];d.update({"localId":u} if u else {});print(json.dumps(d))'; }
  # если такой вход уже есть, пароль заменяется на новый
  U=$(call POST "$IT/v1/projects/$P/accounts:lookup" '{"email":["admin@shpritz.lv"]}' | python3 -c 'import json,sys;print((json.load(sys.stdin).get("users") or [{}])[0].get("localId",""))')
  R=$(call POST "$IT/v1/projects/$P/accounts${U:+:update}" "$(js "$U")"); unset W W2
  U=$(python3 -c 'import json,sys;d=json.load(sys.stdin);print(d.get("localId",""));print(d.get("error",{}).get("message",""),file=sys.stderr)' <<<"$R")
  [ -n "$U" ] || { echo "Не получилось создать вход, пришлите фото экрана"; exit 1; }
  call PATCH "$DOC/$U" '{"fields":{"ok":{"booleanValue":true}}}' | grep -q '/admins/' && echo "Администратор создан"
fi
echo "ГОТОВО"; echo "projects/$N/locations/global/workloadIdentityPools/github/providers/github"
