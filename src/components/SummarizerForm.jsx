import React, { useState, useEffect } from 'react';
import { countWords } from '../utils/api';

// Pre-defined sample texts for easy user demonstration
const SAMPLE_TEXTS = {
  technology: `Artificial Intelligence has entered a new phase dominated by agentic workflows. Instead of single-turn prompts producing simple text outputs, agentic systems operate iteratively. They execute reasoning loops, design implementation plans, test code locally, research information using search tools, and self-correct their errors before delivering final results. This shift enables AI to solve complex, open-ended engineering problems, making it a critical tool for modern software development. As agents become more integrated, developers shift from being primary coders to orchestrators and reviewers, focusing on system architecture, code reviews, and high-level requirements.`,
  science: `Renewable energy technologies are advancing rapidly, with solar photovoltaics leading the global transition. Next-generation perovskite solar cells are approaching 30% efficiency in research settings, outperforming traditional silicon-based panels. Furthermore, solid-state battery technology is poised to revolutionize energy storage, providing double the energy density of conventional lithium-ion batteries while eliminating fire risks. Together, these breakthroughs are transforming power grids, reducing dependency on fossil fuels, and enabling more reliable, high-capacity electricity delivery even during peak demand periods.`,
  business: `Modern organizational culture is undergoing a structural transition towards hybrid models that balance remote flexibility with in-person collaboration. Research indicates that high-performing teams do not require full-time co-location; instead, they thrive on structured coordination patterns. Organizations that establish clear synchronous touchpoints, unified documentation systems, and asynchronous work schedules report higher employee satisfaction and lower turnover rates. Adapting to this new paradigm requires leaders to focus on outputs rather than seat time, investing in collaborative tools and psychological safety to foster innovation across distributed workspaces.`
};

const CHARACTER_LIMIT = 5000;

/**
 * SummarizerForm Component
 * Renders the input textarea, character/word validation counters, preset options, and form submission controls.
 * 
 * @param {Object} props
 * @param {boolean} props.isLoading - Current loading spinner state.
 * @param {function} props.onSubmit - Callback function when submitting text.
 */
export default function SummarizerForm({ isLoading, onSubmit }) {
  const [text, setText] = useState('');
  const [wordCount, setWordCount] = useState(0);

  // Re-calculate word count on text state edits
  useEffect(() => {
    setWordCount(countWords(text));
  }, [text]);

  const handleChange = (e) => {
    const value = e.target.value;
    if (value.length <= CHARACTER_LIMIT) {
      setText(value);
    }
  };

  const handleLoadSample = (key) => {
    if (SAMPLE_TEXTS[key]) {
      setText(SAMPLE_TEXTS[key]);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (text.trim() && !isLoading) {
      onSubmit(text);
    }
  };

  const isLimitReached = text.length >= CHARACTER_LIMIT;
  const isInputEmpty = text.trim().length === 0;

  return (
    <div className="glass-card">
      <h2 className="card-title">
        <span aria-hidden="true">✍️</span> Input Document
      </h2>
      
      <form onSubmit={handleSubmit}>
        {/* Preset Sample Section */}
        <div className="samples-container">
          <p className="samples-label">Load a sample article:</p>
          <div className="samples-list">
            <button
              type="button"
              className="sample-chip"
              onClick={() => handleLoadSample('technology')}
              disabled={isLoading}
            >
              Technology & AI
            </button>
            <button
              type="button"
              className="sample-chip"
              onClick={() => handleLoadSample('science')}
              disabled={isLoading}
            >
              Science & Energy
            </button>
            <button
              type="button"
              className="sample-chip"
              onClick={() => handleLoadSample('business')}
              disabled={isLoading}
            >
              Business Culture
            </button>
          </div>
        </div>

        {/* Text Input area */}
        <div className="form-group">
          <label htmlFor="summarizer-input" className="sr-only" style={{ display: 'none' }}>
            Text to summarize
          </label>
          <div className="textarea-container">
            <textarea
              id="summarizer-input"
              className="custom-textarea"
              placeholder="Paste your article or draft here (at least 20 characters)..."
              value={text}
              onChange={handleChange}
              disabled={isLoading}
              maxLength={CHARACTER_LIMIT}
              spellCheck="true"
            />
          </div>
          
          <div className="textarea-footer">
            <span>
              {wordCount} {wordCount === 1 ? 'word' : 'words'}
            </span>
            <span className={isLimitReached ? 'counter-alert' : ''}>
              {text.length} / {CHARACTER_LIMIT} characters
            </span>
          </div>
        </div>

        {/* Form Submission */}
        <button
          type="submit"
          className="btn-primary"
          disabled={isLoading || isInputEmpty || text.trim().length < 20}
        >
          {isLoading ? (
            'Processing Text...'
          ) : (
            <>
              <span aria-hidden="true">⚡</span> Summarize Document
            </>
          )}
        </button>
      </form>
    </div>
  );
}
