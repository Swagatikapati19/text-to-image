import React, { useState } from 'react';

export default function TextInput({ onGenerate, loading }) {
  const [prompt, setPrompt] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = prompt.trim();
    if (!trimmed || loading) return;
    onGenerate(trimmed);
  };

  return (
    <form className="input-form" onSubmit={handleSubmit}>
      <div className="input-wrapper">
        <textarea
          className="prompt-textarea"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Describe the image you want to generate…
e.g. 'A futuristic city at night with neon lights reflecting on wet streets'"
          rows={4}
          maxLength={1000}
          disabled={loading}
          aria-label="Image prompt"
        />
        <span className="char-count">{prompt.length} / 1000</span>
      </div>

      <button
        type="submit"
        className="generate-btn"
        disabled={!prompt.trim() || loading}
        aria-busy={loading}
      >
        {loading ? (
          <>
            <span className="spinner" aria-hidden="true" />
            Generating…
          </>
        ) : (
          '✨ Generate Image'
        )}
      </button>
    </form>
  );
}
