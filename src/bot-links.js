// The one place that names Mirza's official bots. Every "open the bot" button
// uses these through CONFIG. Usernames are what the live bots answer to
// (Telegram/Bale getMe); tests/bot-links.test.js guards them.

export const BOT_USERNAMES = {
  telegram: 'mirzabenevisbot',
  bale: 'mirzabenevis_bot',
};

export const TELEGRAM_BOT_URL = `https://t.me/${BOT_USERNAMES.telegram}`;
export const BALE_BOT_URL = `https://ble.ir/${BOT_USERNAMES.bale}`;
