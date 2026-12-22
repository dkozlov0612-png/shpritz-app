#!/usr/bin/env bash
# Один раз в Cloud Shell: разрешает репозиторию выкладывать приложение, без ключей
set -e
P=shpritz-app; R=dkozlov0612-png/shpritz-app
gcloud config set project $P
N=$(gcloud projects describe $P --format='value(projectNumber)')
gcloud services enable iamcredentials.googleapis.com sts.googleapis.com iam.googleapis.com firebasehosting.googleapis.com firebaserules.googleapis.com firestore.googleapis.com
gcloud iam service-accounts describe gh-deploy@$P.iam.gserviceaccount.com >/dev/null 2>&1 || gcloud iam service-accounts create gh-deploy
gcloud iam workload-identity-pools describe github --location=global >/dev/null 2>&1 || gcloud iam workload-identity-pools create github --location=global
gcloud iam workload-identity-pools providers describe github --location=global --workload-identity-pool=github >/dev/null 2>&1 || gcloud iam workload-identity-pools providers create-oidc github --location=global --workload-identity-pool=github --issuer-uri=https://token.actions.githubusercontent.com --attribute-mapping=google.subject=assertion.sub,attribute.repository=assertion.repository --attribute-condition="assertion.repository=='$R'"
sleep 15
gcloud projects add-iam-policy-binding $P --member=serviceAccount:gh-deploy@$P.iam.gserviceaccount.com --role=roles/firebasehosting.admin --condition=None >/dev/null
for role in firebaserules.admin datastore.viewer; do gcloud projects add-iam-policy-binding $P --member=serviceAccount:gh-deploy@$P.iam.gserviceaccount.com --role=roles/$role --condition=None >/dev/null; done
gcloud iam service-accounts add-iam-policy-binding gh-deploy@$P.iam.gserviceaccount.com --role=roles/iam.workloadIdentityUser --member="principalSet://iam.googleapis.com/projects/$N/locations/global/workloadIdentityPools/github/attribute.repository/$R" >/dev/null
echo "ГОТОВО"; echo "projects/$N/locations/global/workloadIdentityPools/github/providers/github"
