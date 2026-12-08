# C.Campus AI model-serving microservice

FastAPI service for campus listing recommendations.

## Train and serve

```bash
python -m venv .venv
# Activate the virtual environment, then:
pip install -r requirements.txt
python training/train.py
uvicorn app.main:app --reload --port 8000
```

## Endpoints

- `GET /ai/health` — service/model readiness
- `GET /ai/model-info` — model version, training time, feature count and retrieval evaluation metrics
- `POST /ai/recommend` — accepts a profile (skills/course/year/interests) and active listing candidates; returns ranked recommendations and similarity scores

## Model details

The starter model uses scikit-learn `TfidfVectorizer` and cosine similarity. `training/listings.csv` is a tiny illustrative corpus. `training/evaluation.json` contains hand-labelled relevance examples; the training script reports Precision@3, Recall@3 and MRR on that small evaluation set. These numbers are only a smoke-test baseline and are not evidence of real-world recommendation quality. Replace the sample corpus and relevance labels with consented, anonymized campus data before evaluating it for real use.

The trained artifact is written to `artifacts/ccampus_recommender.joblib` and loaded by the FastAPI service. Node/Express calls this service using `AI_SERVICE_URL`.
