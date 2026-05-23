import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import SummarizerForm from './components/SummarizerForm';
import Spinner from './components/Spinner';
import Results from './components/Results';
import ErrorMessage from './components/ErrorMessage';
import { summarizeText } from './utils/api';

export default function App() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  
  // Settings state (persisted to localStorage)
  const [showSettings, setShowSettings] = useState(false);
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('summify_api_key') || '');
  const [apiUrl, setApiUrl] = useState(() => localStorage.getItem('summify_api_url') || '');
  const [forceMock, setForceMock] = useState(() => {
    const saved = localStorage.getItem('summify_force_mock');
    return saved !== null ? JSON.parse(saved) : true; // Default to local sandbox mode for safety
  });

  // Sync settings with localStorage
  useEffect(() => {
    localStorage.setItem('summify_api_key', apiKey);
  }, [apiKey]);

  useEffect(() => {
    localStorage.setItem('summify_api_url', apiUrl);
  }, [apiUrl]);

  useEffect(() => {
    localStorage.setItem('summify_force_mock', JSON.stringify(forceMock));
  }, [forceMock]);

  const handleSubmit = async (text) => {
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const options = {
        useMock: forceMock,
        apiKey: apiKey.trim(),
        apiUrl: apiUrl.trim() || undefined
      };

      const data = await summarizeText(text, options);
      setResult(data);
    } catch (err) {
      console.error(err);
      setError(err.message || 'An unexpected processing failure occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const isMockActive = forceMock || !apiKey.trim();

  return (
    <div className="app-container">
      {/* Top Action / Settings Toggle Bar */}
      <div style={{ alignSelf: 'flex-end', marginBottom: '-2rem', zIndex: 10 }}>
        <button
          type="button"
          className="btn-action"
          onClick={() => setShowSettings(!showSettings)}
          style={{ 
            background: showSettings ? 'hsla(250, 85%, 62%, 0.15)' : 'hsla(217, 30%, 15%, 0.8)',
            borderColor: showSettings ? 'var(--primary)' : 'var(--card-border)',
            color: showSettings ? 'var(--text-primary)' : 'var(--text-secondary)'
          }}
          aria-label="Toggle API Settings"
        >
          <span aria-hidden="true">{showSettings ? '⚙️ Close Settings' : '⚙️ API Settings'}</span>
        </button>
      </div>

      {/* Brand Header */}
      <Header isMockActive={isMockActive} />

      {/* Interactive Settings Drawer */}
      {showSettings && (
        <div 
          className="glass-card" 
          style={{ 
            width: '100%', 
            marginBottom: '2rem', 
            borderTop: '3px solid var(--primary)',
            animation: 'fadeInDown 0.3s cubic-bezier(0.16, 1, 0.3, 1) both'
          }}
        >
          <h3 className="card-title" style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>
            🔌 API Integrations Settings
          </h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.25rem' }}>
            By default, Summify AI runs in <strong>Local Sandbox Mode</strong> using simulated natural language modeling. 
            Connect your own API key to switch to a live OpenAI-compatible LLM endpoint.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.25rem' }}>
            <div className="form-group" style={{ margin: 0 }}>
              <label htmlFor="api-key-input" style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                OpenAI API Key
              </label>
              <input
                id="api-key-input"
                type="password"
                placeholder="sk-..."
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                style={{
                  width: '100%',
                  background: 'hsla(222, 47%, 6%, 0.6)',
                  border: '1px solid var(--card-border)',
                  color: 'var(--text-primary)',
                  padding: '0.75rem 1rem',
                  borderRadius: '8px',
                  outline: 'none'
                }}
              />
            </div>

            <div className="form-group" style={{ margin: 0 }}>
              <label htmlFor="api-url-input" style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                API Endpoint URL (Optional)
              </label>
              <input
                id="api-url-input"
                type="text"
                placeholder="https://api.openai.com/v1/chat/completions"
                value={apiUrl}
                onChange={(e) => setApiUrl(e.target.value)}
                style={{
                  width: '100%',
                  background: 'hsla(222, 47%, 6%, 0.6)',
                  border: '1px solid var(--card-border)',
                  color: 'var(--text-primary)',
                  padding: '0.75rem 1rem',
                  borderRadius: '8px',
                  outline: 'none'
                }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <input
              id="force-mock-toggle"
              type="checkbox"
              checked={forceMock}
              onChange={(e) => setForceMock(e.target.checked)}
              style={{
                width: '18px',
                height: '18px',
                accentColor: 'var(--primary)',
                cursor: 'pointer'
              }}
            />
            <label 
              htmlFor="force-mock-toggle" 
              style={{ fontSize: '0.9rem', cursor: 'pointer', userSelect: 'none', fontWeight: 500 }}
            >
              Force Local Sandbox Mode (Offline simulated summarizer)
            </label>
          </div>
        </div>
      )}

      {/* Main Form/Result Layout */}
      <main className="main-grid">
        {/* Left Column: Form Inputs */}
        <section aria-label="Input Document Section" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {error && <ErrorMessage message={error} />}
          <SummarizerForm isLoading={isLoading} onSubmit={handleSubmit} />
        </section>

        {/* Right Column: Loading or Results */}
        <section aria-label="Results Section">
          {isLoading ? (
            <div className="glass-card" style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Spinner message="Analyzing text structure and extracting key highlights..." />
            </div>
          ) : (
            <Results result={result} />
          )}
        </section>
      </main>

      {/* Footer */}
      <footer style={{ marginTop: 'auto', width: '100%', padding: '2rem 0' }}>
        <p className="footer-text">
          Crafted with premium design systems and advanced AI workflows. 
          View our <a href="https://github.com" className="footer-link" target="_blank" rel="noopener noreferrer">Source Code</a>.
        </p>
      </footer>
    </div>
  );
}
