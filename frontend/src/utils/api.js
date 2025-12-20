import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Check if backend API is healthy
 */
export const checkHealth = async () => {
  try {
    const response = await api.get('/health');
    return response.status === 200;
  } catch (error) {
    console.error('Health check failed:', error);
    return false;
  }
};

/**
 * Submit a comment for toxicity classification
 * @param {string} text - Vietnamese comment text
 * @returns {Promise<{label: string, confidence: number}>}
 */
export const submitComment = async (text) => {
  try {
    const response = await api.post('/predict', { text });
    const data = response.data;
    
    // Validate response structure
    if (!data || typeof data.label === 'undefined' || typeof data.confidence === 'undefined') {
      console.error('Invalid backend response structure:', data);
      throw new Error('Invalid response from backend');
    }
    
    // Log the actual confidence value received
    console.log(`[API] Backend returned - Label: ${data.label}, Confidence: ${data.confidence} (type: ${typeof data.confidence})`);
    
    return data;
  } catch (error) {
    console.error('Error submitting comment:', error);
    if (error.response) {
      console.error('Backend error response:', error.response.data);
    }
    throw error;
  }
};

/**
 * Fetch recent predictions from backend
 * @param {number} limit - Maximum number of predictions to fetch
 * @returns {Promise<Array>}
 */
export const getRecentPredictions = async (limit = 50) => {
  try {
    const response = await api.get('/recent-predictions', {
      params: { limit }
    });
    return response.data.predictions || [];
  } catch (error) {
    console.error('Error fetching recent predictions:', error);
    return [];
  }
};

export default api;


