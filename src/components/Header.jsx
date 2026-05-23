import React from 'react';

/**
 * Header Component
 * Renders the application brand name, description, and state indicators.
 * 
 * @param {Object} props
 * @param {boolean} props.isMockActive - Whether the local simulated API mode is currently active.
 */
export default function Header({ isMockActive }) {
  return (
    <header className="header-wrapper" role="banner">
      <div className="badge-tag">
        <span className="badge-dot" aria-hidden="true"></span>
        <span>{isMockActive ? 'Local Sandbox Mode' : 'Live API Active'}</span>
      </div>
      <h1 id="app-title" className="app-title">Summify AI</h1>
      <p className="app-subtitle">
        Accelerate your reading. Paste any block of text, articles, or notes below, 
        and instantly extract the core insights using advanced summarization.
      </p>
    </header>
  );
}
