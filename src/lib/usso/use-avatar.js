import { useState, useEffect } from 'react';

import { fetchMyProfile, avatarFromProfile } from 'src/lib/usso/profile';

// ----------------------------------------------------------------------
// /auth/me (token claims) carries no avatar; the picture lives in the
// profile (profile_data.avatar_url). One shared request feeds every avatar.
// ----------------------------------------------------------------------

let pending = null;

function loadProfileOnce() {
  if (!pending) {
    pending = fetchMyProfile().catch(() => {
      pending = null;
      return null;
    });
  }
  return pending;
}

export function useAvatarUrl(user) {
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    if (!user) return undefined;
    let active = true;
    loadProfileOnce().then((data) => {
      if (active) setProfile(data);
    });
    return () => {
      active = false;
    };
  }, [user]);

  return avatarFromProfile(profile, user) || undefined;
}
