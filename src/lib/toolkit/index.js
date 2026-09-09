export * as ocr from './ocr';
export * as chat from './chat';
export { pollTask } from './tasks';
export * as transcribe from './transcribe';

export function viewerUrl(fileUrl) {
  const base = process.env.NEXT_PUBLIC_VIEWER_URL || 'https://view.uln.me';
  return `${base.replace(/\/$/, '')}/?url=${encodeURIComponent(fileUrl)}`;
}
