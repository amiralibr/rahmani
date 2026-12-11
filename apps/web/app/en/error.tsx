"use client";
import "../social-footer.css";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="err-shell" dir="ltr">
      <div className="err-card" role="alert">
        <span className="err-badge" aria-hidden="true">!</span>
        <h1>Something went wrong</h1>
        <p>We ran into an unexpected error loading this view. Please try again or return to the home page.</p>
        <div className="err-actions">
          <button type="button" className="err-btn err-btn-primary" onClick={() => reset()}>Try again</button>
          <a className="err-btn err-btn-outline" href="/en/">Back to home</a>
        </div>
      </div>
    </main>
  );
}
