// Facts shown on the public API page (/developers). Everything a customer
// copies or reads as a number lives here, so the page text never has to change
// when a model name or a price does.
//
// Verified live on 2026-11-03 against https://getmirza.ir (see the PR).

export const API_BASE = 'https://getmirza.ir/v1';
export const TASK_API_BASE = 'https://getmirza.ir/api/ai/v1';
export const API_KEY_HEADER = 'x-api-key';

// Model sent in the OpenAI-style call. Swap these when the stable Mirza model
// names ship (ai-toolkit PR #87), then set MIRZA_MODEL_NAMES_LIVE to true.
export const MIRZA_MODEL_NAMES_LIVE = false;
export const SYNC_MODEL = 'soniox/stt-async-v5';

// Task API provider switch: the only difference between the two price tiers.
export const PROVIDER_STANDARD = 'soniox';
export const PROVIDER_ECONOMY = 'shenava';

// Coins per audio minute.
export const STT_PRICE = {
  standard: '۱٫۲',
  economy: '۰٫۱۲',
};

// The workspace credit limit, in coins.
export const CREDIT_LIMIT_COINS = '۱۰۰';

export const syncExample = `curl ${API_BASE}/audio/transcriptions \\
  -H "${API_KEY_HEADER}: $MIRZA_API_KEY" \\
  -F file=@audio.mp3 \\
  -F model=${SYNC_MODEL} \\
  -F language=fa`;

export const syncReply = `{"text": "متن پیاده‌شدهٔ فایل صوتی..."}`;

export const taskCreateExample = (
  provider
) => `curl -X POST ${TASK_API_BASE}/transcribes/upload/file \\
  -H "${API_KEY_HEADER}: $MIRZA_API_KEY" \\
  -F file=@audio.mp3 \\
  -F provider=${provider}`;

export const taskCreateByUrlExample = (provider) => `curl -X POST ${TASK_API_BASE}/transcribes \\
  -H "${API_KEY_HEADER}: $MIRZA_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"file_url": "https://example.com/audio.mp3", "provider": "${provider}"}'`;

export const taskPollExample = `curl ${TASK_API_BASE}/transcribes/UID \\
  -H "${API_KEY_HEADER}: $MIRZA_API_KEY"
# هر چند ثانیه تکرار کن تا "task_status" برابر "completed" شود`;

export const taskResultExample = `curl ${TASK_API_BASE}/transcribes/UID/result \\
  -H "${API_KEY_HEADER}: $MIRZA_API_KEY"`;

export const keyExample = `export MIRZA_API_KEY=uak-...   # کلید خودت را اینجا بگذار`;
