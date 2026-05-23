/**
 * API Utility - Text Summarization Service
 * Handles communication with external summarizing services and offers an offline, local fallback mode.
 */

// Define standard configuration tokens
const API_TIMEOUT_MS = 15000; // 15 seconds timeout
const DEFAULT_API_URL = 'https://api.openai.com/v1/chat/completions'; // Example endpoint placeholder

/**
 * Summarizes the provided text.
 * Uses the Fetch API with async/await, abort controllers for timeout handling, and custom error boundaries.
 *
 * @param {string} text - The input text to be summarized.
 * @param {Object} options - Custom execution options.
 * @param {boolean} options.useMock - Force usage of the local simulated summarizer (useful for sandbox environments).
 * @param {string} [options.apiKey] - Optional custom API key.
 * @param {string} [options.apiUrl] - Optional custom endpoint URL.
 * @returns {Promise<{summary: string, durationMs: number, originalWordCount: number, summaryWordCount: number}>}
 */
export async function summarizeText(text, options = {}) {
  const startTime = performance.now();
  const originalWordCount = countWords(text);

  // If mock mode is explicitly forced or if no API key is specified and we want a fallback
  if (options.useMock || !options.apiKey) {
    return await simulateSummarization(text, startTime, originalWordCount);
  }

  // ---------------------------------------------------------
  // Real Network Fetch Implementation (e.g., OpenAI / Gemini Compatible)
  // ---------------------------------------------------------
  const apiUrl = options.apiUrl || DEFAULT_API_URL;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), API_TIMEOUT_MS);

  try {
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${options.apiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo', // or target model
        messages: [
          {
            role: 'system',
            content: 'You are an advanced text summarization AI. Summarize the user text concisely, capture key themes, and keep it readable.'
          },
          {
            role: 'user',
            content: text
          }
        ],
        temperature: 0.5,
        max_tokens: 500
      }),
      signal: controller.signal
    });

    clearTimeout(timeoutId); // Clear timeout since request resolved

    if (!response.ok) {
      // Extract error details if provided by the API
      let errorDetail = 'API call failed';
      try {
        const errorJson = await response.json();
        errorDetail = errorJson.error?.message || errorDetail;
      } catch (e) {
        // Fallback if response is not JSON
      }
      throw new Error(`HTTP Error ${response.status}: ${errorDetail}`);
    }

    const data = await response.json();
    const summary = data.choices?.[0]?.message?.content?.trim();

    if (!summary) {
      throw new Error('The API returned an empty or invalid summary structure.');
    }

    const endTime = performance.now();
    const durationMs = Math.round(endTime - startTime);

    return {
      summary,
      durationMs,
      originalWordCount,
      summaryWordCount: countWords(summary)
    };

  } catch (error) {
    clearTimeout(timeoutId);
    
    // Customize error messages based on failure type
    if (error.name === 'AbortError') {
      throw new Error(`Request timed out after ${API_TIMEOUT_MS / 1000}s. Please try again with shorter text.`);
    }
    
    // Re-throw standardized error
    throw new Error(error.message || 'An unexpected error occurred during network processing.');
  }
}

/**
 * Counts the words in a string.
 * @param {string} str 
 * @returns {number}
 */
export function countWords(str) {
  if (!str || typeof str !== 'string') return 0;
  const cleanStr = str.trim();
  return cleanStr === '' ? 0 : cleanStr.split(/\s+/).length;
}

/**
 * Intelligent Client-Side Simulated Summarizer
 * Mimics network latency and analyzes the source text to generate a readable summary fallback.
 */
async function simulateSummarization(text, startTime, originalWordCount) {
  // Simulate network latency (between 1.5 and 2.5 seconds) to demonstrate loading spinner
  const latency = Math.floor(Math.random() * 1000) + 1500;
  await new Promise(resolve => setTimeout(resolve, latency));

  if (!text || text.trim().length < 20) {
    throw new Error('Input text is too short to be summarized. Please enter at least 20 characters.');
  }

  // If input contains specific trigger words, we can simulate an API error for testing
  if (text.toLowerCase().includes('trigger-error-simulation')) {
    throw new Error('Simulated API Failure: The external summarizing server is currently rate-limited (429).');
  }

  // Basic NLP sentence segmentation
  const sentences = text
    .split(/(?<=[.!?])\s+/)
    .filter(s => s.trim().length > 0);

  let summary = '';
  
  if (sentences.length <= 2) {
    // For very short texts, just structure and clean
    summary = `Key Summary points:\n• ${sentences.join('\n• ')}`;
  } else {
    // extract key sentences (first, middle, last, or longest ones)
    const intro = sentences[0];
    const outro = sentences[sentences.length - 1];
    
    // Sort remaining sentences by length to identify detail-rich points
    const bodySentences = sentences.slice(1, -1);
    const sortedByLength = [...bodySentences].sort((a, b) => b.length - a.length);
    const keyPoint = sortedByLength[0] || '';
    
    summary = `💡 BRIEF SUMMARY:\n${intro}\n\n🔑 KEY HIGHLIGHTS:\n• ${keyPoint}\n• ${outro}`;
    
    // Add additional highlights if available
    if (sortedByLength.length > 1) {
      summary += `\n• Extra context: ${sortedByLength[1]}`;
    }
  }

  const endTime = performance.now();
  const durationMs = Math.round(endTime - startTime) + latency;

  return {
    summary,
    durationMs,
    originalWordCount,
    summaryWordCount: countWords(summary)
  };
}
