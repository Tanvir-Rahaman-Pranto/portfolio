'use client';
export default function ErrorPage({ reset }: { reset: () => void }) {
  return <div className="panel"><p>Something went wrong while loading this page. Check the database connection.</p><button className="btn" type="button" onClick={reset}>Try again</button></div>;
}
