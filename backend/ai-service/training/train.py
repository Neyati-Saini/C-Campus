from pathlib import Path
import json
import pandas as pd
import joblib
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / 'training' / 'listings.csv'
EVAL = ROOT / 'training' / 'evaluation.json'
ARTIFACTS = ROOT / 'artifacts'
ARTIFACTS.mkdir(exist_ok=True)
df = pd.read_csv(DATA).fillna('')
df['text'] = (df['title'] + ' ' + df['description'] + ' ' + df['category'] + ' ' + df['type'] + ' ' + df['skills']).str.lower()
vectorizer = TfidfVectorizer(ngram_range=(1, 2), min_df=1, max_features=12000, stop_words='english')
matrix = vectorizer.fit_transform(df['text'])
queries = json.loads(EVAL.read_text())
metrics = {'precision_at_3': [], 'recall_at_3': [], 'mrr': []}
for sample in queries:
    q = vectorizer.transform([sample['query']])
    ranking = cosine_similarity(q, matrix).flatten().argsort()[::-1][:3].tolist()
    relevant = set(sample['relevant_indices'])
    hits = [idx for idx in ranking if idx in relevant]
    metrics['precision_at_3'].append(len(hits) / 3)
    metrics['recall_at_3'].append(len(hits) / max(1, len(relevant)))
    metrics['mrr'].append(1 / (next((rank + 1 for rank, idx in enumerate(ranking) if idx in relevant), 0) or 999999))
summary = {key: round(sum(values) / len(values), 4) for key, values in metrics.items()}
joblib.dump({'vectorizer': vectorizer, 'matrix': matrix, 'records': df.drop(columns=['text']).to_dict(orient='records'), 'version': '1.0.0', 'trained_at': pd.Timestamp.utcnow().isoformat(), 'training_rows': len(df), 'evaluation': summary}, ARTIFACTS / 'ccampus_recommender.joblib')
print(f'Trained TF-IDF retrieval model with {len(df)} records.')
print('Held-out-style query-set retrieval metrics:', summary)
print('These metrics are a small illustrative baseline; use a larger, independently labelled dataset before real deployment.')
