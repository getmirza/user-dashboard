import { ussoProxyBase } from 'src/lib/usso/auth';
import { fetchWithAuth } from 'src/lib/http/fetch-with-auth';

// ----------------------------------------------------------------------
// USSO profile — via same-origin proxy (cookie session).
// ----------------------------------------------------------------------

function authHeaders() {
  return { Accept: 'application/json' };
}

export async function fetchMyProfile() {
  const res = await fetchWithAuth(`${ussoProxyBase()}/profiles/mine/`, {
    method: 'GET',
    headers: authHeaders(),
    credentials: 'include',
  });

  let json = null;
  try {
    json = await res.json();
  } catch {
    json = null;
  }

  if (!res.ok) {
    const message =
      json?.message?.fa ||
      json?.message?.en ||
      (typeof json?.detail === 'string' ? json.detail : null) ||
      'Failed to load profile';
    const err = new Error(message);
    err.status = res.status;
    throw err;
  }

  return json?.data || json;
}

export async function updateMyProfile(patch) {
  const res = await fetchWithAuth(`${ussoProxyBase()}/profiles/mine/`, {
    method: 'PATCH',
    headers: {
      ...authHeaders(),
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify(patch),
  });

  let json = null;
  try {
    json = await res.json();
  } catch {
    json = null;
  }

  if (!res.ok) {
    const message =
      json?.message?.fa ||
      json?.message?.en ||
      (typeof json?.detail === 'string' ? json.detail : null) ||
      'Failed to update profile';
    const err = new Error(message);
    err.status = res.status;
    throw err;
  }

  return json?.data || json;
}

export function displayNameFromProfile(profile, user) {
  const pd = profile?.profile_data || {};
  const full = [pd.first_name, pd.last_name].filter(Boolean).join(' ').trim();
  if (full) return full;
  return (
    user?.displayName ||
    user?.name ||
    user?.email ||
    user?.phone ||
    user?.uid ||
    user?.sub ||
    'User'
  );
}

export function avatarFromProfile(profile, user) {
  return profile?.profile_data?.avatar_url || user?.photoURL || user?.avatar_url || '';
}

/** Personal prompts live in profile_data.meta_data.personal_prompts */
export function getPersonalPrompts(profile) {
  const meta = profile?.profile_data?.meta_data;
  const list = meta?.personal_prompts;
  return Array.isArray(list) ? list : [];
}

export async function savePersonalPrompts(profile, prompts) {
  return updateMyProfile({
    profile_data: {
      meta_data: {
        ...(profile?.profile_data?.meta_data || {}),
        personal_prompts: prompts,
      },
    },
  });
}
