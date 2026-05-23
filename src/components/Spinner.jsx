import React from 'react';

/**
 * Spinner Component
 * A premium Glassmorphic SVG loading spinner used during async network fetches.
 * Includes accessibility parameters.
 * 
 * @param {Object} props
 * @param {string} [props.message="Analyzing document structure..."] - Optional custom loading description text.
 */
export default function Spinner({ message = "Analyzing document structure..." }) {
  return (
    <div 
      className="spinner-container" 
      role="status" 
      aria-live="polite"
      aria-label="Loading summary"
    >
      <svg 
        className="premium-spinner" 
        viewBox="0 0 50 50" 
        aria-hidden="true"
      >
        <circle cx="25" cy="25" r="20" />
      </svg>
      <span className="spinner-text">{message}</span>
    </div>
  );
}
