import React from 'react';

/**
 * ErrorMessage Component
 * Displays application and network fetch errors in a beautiful alert layout.
 * 
 * @param {Object} props
 * @param {string} props.message - The error description text.
 * @param {string} [props.title="Processing Failure"] - Optional error banner heading.
 */
export default function ErrorMessage({ message, title = "Processing Failure" }) {
  if (!message) return null;

  return (
    <div 
      className="error-banner" 
      role="alert" 
      aria-live="assertive"
    >
      <span className="error-icon" aria-hidden="true">⚠️</span>
      <div className="error-content">
        <h4>{title}</h4>
        <p>{message}</p>
      </div>
    </div>
  );
}
