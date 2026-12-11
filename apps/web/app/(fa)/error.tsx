"use client";
import "../social-footer.css";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="err-shell" dir="rtl">
      <div className="err-card" role="alert">
        <span className="err-badge" aria-hidden="true">!</span>
        <h1>خطای غیرمنتظره‌ای رخ داد</h1>
        <p>مشکلی در بارگذاری این بخش پیش آمد. می‌توانید صفحه را دوباره امتحان کنید یا به صفحه اصلی بازگردید.</p>
        <div className="err-actions">
          <button type="button" className="err-btn err-btn-primary" onClick={() => reset()}>تلاش مجدد</button>
          <a className="err-btn err-btn-outline" href="/">بازگشت به صفحه اصلی</a>
        </div>
      </div>
    </main>
  );
}
