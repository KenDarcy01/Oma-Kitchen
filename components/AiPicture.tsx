"use client";

import { useState } from "react";

/**
 * Shows a picture of the dish made by the picture maker, with a way to ask for another one.
 * The parent owns the picture (url), the busy state and the "try again" action.
 */
export function AiPicture({
  url,
  busy,
  error,
  onRetry,
  dim = false,
  children,
}: {
  url: string | null;
  busy: boolean;
  error: string | null;
  onRetry: (wish: string) => void;
  dim?: boolean;
  children?: React.ReactNode;
}) {
  const [wish, setWish] = useState("");
  return (
    <div className="ai-pic">
      <div className="ai-pic-frame">
        {url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt="A picture of the finished dish" style={dim || busy ? { opacity: 0.4 } : undefined} />
        )}
        {busy && (
          <div className="ai-pic-busy" role="status">
            <span className="spinner" />
            <span>Making a picture of the dish… (about 20 seconds)</span>
          </div>
        )}
        {!url && !busy && <div className="ai-pic-busy">{error ? "No picture yet" : "A picture of the dish will appear here"}</div>}
      </div>
      {error && <div className="error" role="alert">{error}</div>}
      <div className="ai-pic-again">
        <input
          type="text"
          aria-label="How should it look? (optional)"
          placeholder="How should it look? e.g. with custard, on a blue plate (optional)"
          value={wish}
          onChange={(e) => setWish(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !busy) onRetry(wish);
          }}
        />
        <button type="button" className="btn alt small" disabled={busy} onClick={() => onRetry(wish)}>
          {url ? "↻ Try another picture" : "✦ Make a picture"}
        </button>
      </div>
      {children}
    </div>
  );
}
