// ----------------------------------------------------------------------
// Minimal WebAuthn helpers (base64url ↔ ArrayBuffer) for USSO passkeys.
// ----------------------------------------------------------------------

function bufferToBase64url(buffer) {
  const bytes =
    buffer instanceof ArrayBuffer
      ? new Uint8Array(buffer)
      : new Uint8Array(buffer.buffer || buffer);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function base64urlToBuffer(value) {
  const padded = String(value || '')
    .replace(/-/g, '+')
    .replace(/_/g, '/');
  const pad = padded.length % 4 === 0 ? '' : '='.repeat(4 - (padded.length % 4));
  const binary = atob(padded + pad);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

function mapCredentialDescriptor(item) {
  if (!item) return item;
  return {
    ...item,
    id: typeof item.id === 'string' ? base64urlToBuffer(item.id) : item.id,
  };
}

function publicKeyCredentialToJSON(credential) {
  if (!credential) return null;
  const response = credential.response;
  const out = {
    type: credential.type,
    id: credential.id,
    rawId: bufferToBase64url(credential.rawId),
    authenticatorAttachment: credential.authenticatorAttachment || null,
    clientExtensionResults:
      typeof credential.getClientExtensionResults === 'function'
        ? credential.getClientExtensionResults()
        : {},
    response: {
      clientDataJSON: bufferToBase64url(response.clientDataJSON),
    },
  };

  if (response.attestationObject) {
    out.response.attestationObject = bufferToBase64url(response.attestationObject);
  }
  if (response.authenticatorData) {
    out.response.authenticatorData = bufferToBase64url(response.authenticatorData);
  }
  if (response.signature) {
    out.response.signature = bufferToBase64url(response.signature);
  }
  if (response.userHandle) {
    out.response.userHandle = bufferToBase64url(response.userHandle);
  }

  return out;
}

export function isWebAuthnAvailable() {
  return (
    typeof window !== 'undefined' &&
    typeof window.PublicKeyCredential !== 'undefined' &&
    typeof navigator?.credentials?.create === 'function'
  );
}

/** Convert USSO registration options → browser create(). */
export async function createPasskeyCredential(optionsJson) {
  if (!isWebAuthnAvailable()) {
    throw new Error('WebAuthn is not available in this browser');
  }

  const publicKey = {
    ...optionsJson,
    challenge: base64urlToBuffer(optionsJson.challenge),
    user: {
      ...optionsJson.user,
      id: base64urlToBuffer(optionsJson.user.id),
    },
    excludeCredentials: (optionsJson.excludeCredentials || []).map(mapCredentialDescriptor),
  };

  const credential = await navigator.credentials.create({ publicKey });
  return publicKeyCredentialToJSON(credential);
}

/** Convert USSO authentication options → browser get(). */
export async function getPasskeyAssertion(optionsJson, { mediation, signal } = {}) {
  if (!isWebAuthnAvailable()) {
    throw new Error('WebAuthn is not available in this browser');
  }

  const publicKey = {
    ...optionsJson,
    challenge: base64urlToBuffer(optionsJson.challenge),
    allowCredentials: (optionsJson.allowCredentials || []).map(mapCredentialDescriptor),
  };

  const request = { publicKey };
  if (mediation) request.mediation = mediation;
  if (signal) request.signal = signal;

  const assertion = await navigator.credentials.get(request);
  return publicKeyCredentialToJSON(assertion);
}

export async function isConditionalPasskeyAvailable() {
  if (!isWebAuthnAvailable()) return false;
  try {
    return Boolean(await PublicKeyCredential.isConditionalMediationAvailable?.());
  } catch {
    return false;
  }
}
