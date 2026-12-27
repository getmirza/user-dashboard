import * as tus from 'tus-js-client';

import { CONFIG } from 'src/global-config';
import { mediaClient } from 'src/lib/http/clients';

// ----------------------------------------------------------------------

const READ_PERMISSION = 10; // ufiles PermissionEnum.READ
const DEFAULT_TUS_RETRY_DELAYS = [0, 1000, 3000, 5000, 10000];

function unwrapList(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.items)) return data.items;
  if (Array.isArray(data?.data)) return data.data;
  return [];
}

function mediaRoot() {
  return (CONFIG.mediaUrl || 'https://getmirza.ir/api/media/v1').replace(/\/$/, '');
}

function tusEndpoint() {
  return `${mediaRoot()}/f/upload/tus`;
}

function extractUidFromTusUrl(uploadUrl) {
  if (!uploadUrl) return null;
  try {
    const u = new URL(uploadUrl, window.location.origin);
    const parts = u.pathname.split('/').filter(Boolean);
    return parts.at(-1) || null;
  } catch {
    const parts = String(uploadUrl).split('/').filter(Boolean);
    return parts.at(-1) || null;
  }
}

async function resolveTusUploadToFile({ uploadUrl, filename }) {
  const candidateUid = extractUidFromTusUrl(uploadUrl);
  if (candidateUid) {
    try {
      const byUid = await getFile(candidateUid, { details: true });
      if (byUid?.uid) return byUid;
    } catch {
      // ignore and fallback to listing by filename
    }
  }

  if (!filename) return null;
  try {
    const { items } = await listFiles({ filename, limit: 20 });
    if (!items?.length) return null;
    // Choose the newest match.
    const sorted = [...items].sort(
      (a, b) =>
        new Date(b.updated_at || b.created_at || 0) - new Date(a.updated_at || a.created_at || 0)
    );
    return sorted[0] || null;
  } catch {
    return null;
  }
}

/** Public/download URL for a file record */
export function filePublicUrl(file) {
  if (file?.url && /^https?:\/\//i.test(file.url)) return file.url;
  if (!file?.uid) return null;
  const name = encodeURIComponent(file.filename || 'file');
  return `${mediaRoot()}/f/${file.uid}/${name}`;
}

export async function listFiles({
  offset = 0,
  limit = 50,
  parent_id,
  filename,
  content_type,
  is_directory,
} = {}) {
  const { data } = await mediaClient.get('/f', {
    params: {
      offset,
      limit,
      parent_id,
      filename,
      content_type,
      is_directory,
      is_deleted: false,
    },
  });
  return {
    items: unwrapList(data),
    total: data?.total ?? unwrapList(data).length,
    raw: data,
  };
}

const LIST_PAGE = 100; // the API's maximum
const LIST_PARALLEL = 4;

/**
 * Every file of the user, so sorting and filters cover all of them.
 * `onFirstPage` gets the newest files early; a failed later page leaves
 * `items` shorter than `total` instead of failing the whole list.
 */
export async function listAllFiles({ onFirstPage } = {}) {
  const first = await listFiles({ limit: LIST_PAGE });
  const pages = [first.items];
  const offsets = [];
  for (let offset = LIST_PAGE; offset < first.total; offset += LIST_PAGE) offsets.push(offset);
  if (offsets.length) onFirstPage?.(first);

  let failed = false;
  const worker = async () => {
    while (offsets.length) {
      const offset = offsets.shift();
      try {
        const { items } = await listFiles({ offset, limit: LIST_PAGE });
        pages[offset / LIST_PAGE] = items;
      } catch {
        failed = true;
      }
    }
  };
  await Promise.all(Array.from({ length: LIST_PARALLEL }, worker));

  // A file added while reading shifts the pages; keep each file once.
  const items = [...new Map(pages.flat().map((file) => [file.uid, file])).values()];
  // Pages are cut by update time only, so files can also slip between two pages.
  return { items, total: first.total, failed: failed || items.length < first.total };
}

export async function getFile(uid, { details = true } = {}) {
  const { data } = await mediaClient.get(`/f/${uid}`, {
    params: details ? { details: 1 } : undefined,
  });
  return data;
}

export async function uploadFile(file, { filename, parent_id, makePublic = true } = {}) {
  const form = new FormData();
  form.append('file', file);
  form.append('filename', filename || file.name);

  if (parent_id) form.append('parent_id', parent_id);

  const { data: uploaded } = await mediaClient.post('/f/upload', form);
  if (!makePublic || !uploaded?.uid) return uploaded;

  try {
    const { data: patched } = await mediaClient.patch(`/f/${uploaded.uid}`, {
      public_permission: { permission: READ_PERMISSION },
    });
    return patched || uploaded;
  } catch {
    return uploaded;
  }
}

export async function uploadFileTus(
  file,
  {
    filename,
    parent_id,
    makePublic = true,
    onProgress,
    onTusUploadReady,
    metadata = {},
    retryDelays = DEFAULT_TUS_RETRY_DELAYS,
  } = {}
) {
  const fileName = filename || file?.name || 'upload.bin';

  return new Promise((resolve, reject) => {
    const upload = new tus.Upload(file, {
      endpoint: tusEndpoint(),
      retryDelays,
      removeFingerprintOnSuccess: true,
      chunkSize: 8 * 1024 * 1024,
      uploadDataDuringCreation: true,
      withCredentials: true,
      metadata: {
        filename: fileName,
        filetype: file?.type || 'application/octet-stream',
        ...(parent_id ? { parent_id: String(parent_id) } : {}),
        ...Object.fromEntries(
          Object.entries(metadata || {}).filter(
            ([, value]) => value !== null && value !== undefined
          )
        ),
      },
      onProgress: (uploadedBytes, totalBytes) => {
        if (!onProgress) return;
        const percent = totalBytes > 0 ? Math.round((uploadedBytes / totalBytes) * 100) : 0;
        onProgress({ uploadedBytes, totalBytes, percent });
      },
      onError: (error) => {
        reject(error);
      },
      onSuccess: async () => {
        try {
          const resolved = await resolveTusUploadToFile({
            uploadUrl: upload.url,
            filename: fileName,
          });
          const uploaded = resolved || {
            uid: extractUidFromTusUrl(upload.url),
            filename: fileName,
          };

          if (!makePublic || !uploaded?.uid) {
            resolve(uploaded);
            return;
          }

          try {
            const { data: patched } = await mediaClient.patch(`/f/${uploaded.uid}`, {
              public_permission: { permission: READ_PERMISSION },
            });
            resolve(patched || uploaded);
          } catch {
            resolve(uploaded);
          }
        } catch (error) {
          reject(error);
        }
      },
    });

    onTusUploadReady?.(upload);
    upload.start();
  });
}

export async function deleteFile(uid, { hard = false } = {}) {
  const { data } = await mediaClient.delete(`/f/${uid}`, {
    params: hard ? { is_deleted: 1 } : undefined,
  });
  return data;
}

export async function makeFilePublic(uid) {
  const { data } = await mediaClient.patch(`/f/${uid}`, {
    public_permission: { permission: READ_PERMISSION },
  });
  return data;
}

export function isMarkdownFile(file) {
  const name = (file?.filename || '').toLowerCase();
  const type = (file?.content_type || '').toLowerCase();
  return (
    name.endsWith('.md') ||
    name.endsWith('.markdown') ||
    type.includes('markdown') ||
    type === 'text/plain'
  );
}

export function isImageFile(file) {
  const type = (file?.content_type || '').toLowerCase();
  if (type.startsWith('image/')) return true;
  const name = (file?.filename || '').toLowerCase();
  return /\.(png|jpe?g|gif|webp|svg|bmp|ico)$/i.test(name);
}

export function isPdfFile(file) {
  const type = (file?.content_type || '').toLowerCase();
  const name = (file?.filename || '').toLowerCase();
  return type === 'application/pdf' || name.endsWith('.pdf');
}

export function formatBytes(n) {
  const num = Number(n);
  if (!Number.isFinite(num) || num < 0) return '—';
  if (num < 1024) return `${num} B`;
  if (num < 1024 ** 2) return `${(num / 1024).toFixed(1)} KB`;
  if (num < 1024 ** 3) return `${(num / 1024 ** 2).toFixed(1)} MB`;
  return `${(num / 1024 ** 3).toFixed(2)} GB`;
}
