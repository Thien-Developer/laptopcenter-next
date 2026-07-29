import Groq from 'groq-sdk';

let client = null;

export function getGroqClient() {
  if (!client) {
    if (!process.env.GROQ_API_KEY) {
      throw new Error('Thiếu GROQ_API_KEY trong .env.local');
    }
    client = new Groq({ apiKey: process.env.GROQ_API_KEY });
  }
  return client;
}

// Kiểm tra lại tại console.groq.com/docs/models nếu Groq đổi tên model.
export const GROQ_TEXT_MODEL = 'llama-3.1-8b-instant';
export const GROQ_VISION_MODEL = 'qwen/qwen3.6-27b';
