import * as LocalAuthentication from 'expo-local-authentication';

// The phone does the checking: fingerprint, or its own PIN, pattern or password as the fallback. Enough stores no PIN.

// False when the phone has no screen lock at all, so there is nothing to unlock with.
export async function canLock(): Promise<boolean> {
  return (await LocalAuthentication.getEnrolledLevelAsync()) !== LocalAuthentication.SecurityLevel.NONE;
}

export async function unlock(): Promise<boolean> {
  const result = await LocalAuthentication.authenticateAsync({ promptMessage: 'Unlock Enough' });
  return result.success;
}
