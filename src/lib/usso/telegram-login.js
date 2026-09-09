const TELEGRAM_LOGIN_SCRIPT = 'https://oauth.telegram.org/js/telegram-login.js';

function waitForTelegramLogin() {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Telegram login is browser-only'));
  }
  if (window.Telegram?.Login) {
    return Promise.resolve(window.Telegram.Login);
  }

  return new Promise((resolve, reject) => {
    const existing = document.getElementById('telegram-login-oidc');
    const onReady = () => {
      if (window.Telegram?.Login) resolve(window.Telegram.Login);
      else reject(new Error('Telegram login SDK failed to initialize'));
    };

    if (existing) {
      existing.addEventListener('load', onReady, { once: true });
      existing.addEventListener(
        'error',
        () => reject(new Error('Telegram login SDK failed to load')),
        { once: true }
      );
      return;
    }

    const script = document.createElement('script');
    script.id = 'telegram-login-oidc';
    script.src = TELEGRAM_LOGIN_SCRIPT;
    script.async = true;
    script.onload = onReady;
    script.onerror = () => reject(new Error('Telegram login SDK failed to load'));
    document.head.appendChild(script);
  });
}

/**
 * Open Telegram OIDC popup and return the id_token.
 * Origin must be registered in BotFather → Login Widget / Web Login.
 */
export async function startTelegramLogin({ clientId, lang = 'fa' } = {}) {
  const Login = await waitForTelegramLogin();
  const numericId = Number(clientId);
  const options = {
    client_id: Number.isFinite(numericId) && numericId > 0 ? numericId : clientId,
    scope: ['profile'],
    lang: lang === 'fa' ? 'fa' : 'en',
  };

  return new Promise((resolve, reject) => {
    const onResult = (data) => {
      if (data?.id_token) {
        resolve(data.id_token);
        return;
      }
      reject(new Error(data?.error || 'ورود تلگرام لغو شد'));
    };

    if (typeof Login.auth === 'function') {
      Login.auth(options, onResult);
      return;
    }
    Login.init(options, onResult);
    Login.open(onResult);
  });
}
