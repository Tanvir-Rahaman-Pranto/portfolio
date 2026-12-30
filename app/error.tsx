'use client';

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="status-page">
      <h1>Something went wrong</h1>
      <p>The site could not load right now. Please try again in a moment.</p>
      <button type="button" className="button button-primary" onClick={reset}>Try again</button>
    </main>
  );
}
