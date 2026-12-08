from pathlib import Path
from typing import Any
import joblib
import numpy as np
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from sklearn.metrics.pairwise import cosine_similarity

ROOT = Path(__file__).resolve().parents[1]
MODEL_PATH = ROOT / 'artifacts' / 'ccampus_recommender.joblib'
app = FastAPI(title='C.Campus AI Recommendation Service', version='1.0.0', description='Model-serving microservice for student opportunity and project recommendations.')
_model = None

def load_model():
    global _model
    if _model is None and MODEL_PATH.exists():
        _model = joblib.load(MODEL_PATH)
    return _model

class Profile(BaseModel):
    skills: list[str] = Field(default_factory=list)
    course: str = ''
    year: str = ''
    interests: list[str] = Field(default_factory=list)

class Listing(BaseModel):
    id: str = ''
    title: str
    description: str = ''
    category: str = ''
    type: str = ''
    skills: list[str] = Field(default_factory=list)

class RecommendRequest(BaseModel):
    profile: Profile
    items: list[Listing] = Field(default_factory=list, max_length=500)
    top_k: int = Field(default=8, ge=1, le=30)

@app.get('/ai/health')
def health():
    return {'status': 'ok', 'service': 'ccampus-ai', 'model_loaded': load_model() is not None}

@app.get('/ai/model-info')
def model_info():
    model = load_model()
    if model is None:
        raise HTTPException(status_code=503, detail='Model artifact not found. Run python training/train.py first.')
    return {'model': 'TF-IDF cosine-similarity recommender', 'version': model['version'], 'trained_at': model['trained_at'], 'training_rows': model['training_rows'], 'features': len(model['vectorizer'].get_feature_names_out()), 'evaluation': model.get('evaluation', {})}

@app.post('/ai/recommend')
def recommend(payload: RecommendRequest):
    model = load_model()
    if model is None:
        raise HTTPException(status_code=503, detail='Model artifact not found. Run python training/train.py first.')
    if not payload.items:
        return {'recommendations': [], 'model_version': model['version']}
    profile_text = ' '.join(payload.profile.skills + payload.profile.interests + [payload.profile.course, payload.profile.year]).lower()
    item_texts = [(x.title + ' ' + x.description + ' ' + x.category + ' ' + x.type + ' ' + ' '.join(x.skills)).lower() for x in payload.items]
    if not profile_text.strip():
        profile_text = payload.profile.course.lower() or 'student campus learning internship project'
    query = model['vectorizer'].transform([profile_text])
    vectors = model['vectorizer'].transform(item_texts)
    scores = cosine_similarity(query, vectors).flatten()
    # Do not surface unrelated zero-similarity results in the student UI.
    eligible = np.where(scores > 0.0)[0]
    order = eligible[np.argsort(scores[eligible])[::-1]][:payload.top_k] if len(eligible) else []
    results = []
    for idx in order:
        item = payload.items[int(idx)].model_dump()
        item['score'] = round(float(scores[idx]), 4)
        item['reason'] = 'Matched your skills, interests or study profile.' if scores[idx] > 0 else 'Suggested as a general campus opportunity.'
        results.append(item)
    return {'recommendations': results, 'model': 'TF-IDF cosine-similarity', 'model_version': model['version']}
