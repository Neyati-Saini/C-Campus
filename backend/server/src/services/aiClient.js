import axios from 'axios';
const ai = axios.create({ baseURL: process.env.AI_SERVICE_URL || 'http://127.0.0.1:8000', timeout: 12000 });
export async function getRecommendations(payload) { const { data } = await ai.post('/ai/recommend', payload); return data; }
export async function getModelInfo() { const { data } = await ai.get('/ai/model-info'); return data; }
