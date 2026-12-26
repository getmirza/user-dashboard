'use client';

// The page a user sees when rendering fails. It never shows the error text,
// stack or digest. It uses only inline styles and no theme, provider, MUI or
// motion, so it still renders when the theme or a provider is what broke.

export const SUPPORT_URL = 'mailto:support@getmirza.ir';

const styles = {
  root: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    boxSizing: 'border-box',
    fontFamily: "'Estedad Variable', Tahoma, system-ui, sans-serif",
    background: '#ffffff',
    color: '#1c252e',
    textAlign: 'center',
  },
  box: { maxWidth: 420 },
  title: { fontSize: 22, fontWeight: 700, margin: '0 0 12px' },
  text: { fontSize: 15, lineHeight: 1.8, color: '#637381', margin: '0 0 24px' },
  actions: { display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center' },
  primary: {
    padding: '10px 20px',
    border: 'none',
    borderRadius: 8,
    background: '#1c252e',
    color: '#ffffff',
    fontSize: 15,
    fontFamily: 'inherit',
    cursor: 'pointer',
  },
  link: {
    padding: '10px 20px',
    border: '1px solid #c4cdd5',
    borderRadius: 8,
    color: '#1c252e',
    fontSize: 15,
    textDecoration: 'none',
  },
};

function reload() {
  window.location.reload();
}

export function PlainErrorPage() {
  return (
    <main dir="rtl" lang="fa" style={styles.root}>
      <div style={styles.box}>
        <h1 style={styles.title}>مشکلی پیش آمد.</h1>
        <p style={styles.text}>
          صفحه را دوباره بارگیری کنید. اگر مشکل ماند، به صفحهٔ اصلی بروید یا به پشتیبانی پیام بدهید.
        </p>
        <div style={styles.actions}>
          <button type="button" onClick={reload} style={styles.primary}>
            بارگیری دوباره
          </button>
          <a href="/" style={styles.link}>
            صفحهٔ اصلی
          </a>
          <a href={SUPPORT_URL} style={styles.link}>
            پشتیبانی
          </a>
        </div>
      </div>
    </main>
  );
}
