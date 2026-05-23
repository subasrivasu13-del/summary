import React, { useState } from 'react';

/**
 * Results Component
 * Displays the summarized text results, stats grid, and copy actions.
 * If no summary is loaded, renders a premium glassmorphic placeholder.
 * 
 * @param {Object} props
 * @param {Object|null} props.result - The summary result object or null.
 * @param {string} props.result.summary - The generated summary text.
 * @param {number} props.result.originalWordCount - Original text word count.
 * @param {number} props.result.summaryWordCount - Summary text word count.
 * @param {number} props.result.durationMs - Time taken in milliseconds.
 */
export default function Results({ result }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!result?.summary) return;
    try {
      await navigator.clipboard.writeText(result.summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  if (!result) {
    return (
      <div className="glass-card results-container">
        <div className="results-placeholder">
          <span className="placeholder-icon" aria-hidden="true">🔮</span>
          <h3>Awaiting Document</h3>
          <p>Your instant AI summary will appear here once you submit text on the left.</p>
        </div>
      </div>
    );
  }

  const { summary, originalWordCount, summaryWordCount } = result;
  
  // Calculate percentage of reading saved
  const savings = originalWordCount > 0 
    ? Math.max(0, Math.round((1 - summaryWordCount / originalWordCount) * 100))
    : 0;

  return (
    <div className="glass-card results-container">
      {/* Result Header */}
      <div className="result-header">
        <h2 className="card-title" style={{ margin: 0 }}>
          <span aria-hidden="true">✨</span> Summary Result
        </h2>
        <button 
          type="button" 
          className={`btn-action ${copied ? 'copied' : ''}`}
          onClick={handleCopy}
          aria-label={copied ? "Summary copied" : "Copy summary to clipboard"}
        >
          <span aria-hidden="true">{copied ? '✓' : '📋'}</span>
          <span>{copied ? 'Copied!' : 'Copy Summary'}</span>
        </button>
      </div>

      {/* Summary Box */}
      <div className="summary-text-box" tabIndex="0" aria-label="Summarized text output">
        {summary}
      </div>

      {/* Analytics Statistics Grid */}
      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-value">{originalWordCount}</span>
          <span className="stat-label">Source Words</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{summaryWordCount}</span>
          <span className="stat-label">Summary Words</span>
        </div>
        <div className="stat-card">
          <span className="stat-value savings">-{savings}%</span>
          <span className="stat-label">Reading Saved</span>
        </div>
      </div>
    </div>
  );
}
