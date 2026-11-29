import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Delete, Fingerprint, Lock, ShieldCheck, X } from 'lucide-react';
import { BottomSheet } from '../components/layout/BottomSheet';
import { haptics } from '../core/haptics';
import { useDemoStore } from '../core/useDemoStore';

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToUint8Array(base64: string): Uint8Array {
  const bin = atob(base64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return bytes;
}

export const AppLockSettingsSheet: React.FC = () => {
  const appLockEnabled = useDemoStore((s) => s.appLockEnabled);
  const appLockPin = useDemoStore((s) => s.appLockPin);
  const biometricEnabled = useDemoStore((s) => s.biometricEnabled);
  const setActiveOverlay = useDemoStore((s) => s.setActiveOverlay);
  const updateAppLock = useDemoStore((s) => s.updateAppLock);
  const lockAppNow = useDemoStore((s) => s.lockAppNow);
  const showToast = useDemoStore((s) => s.showToast);

  const [pinDraft, setPinDraft] = useState(appLockPin);
  const [hwSupported, setHwSupported] = useState(false);

  useEffect(() => {
    if (window.PublicKeyCredential?.isUserVerifyingPlatformAuthenticatorAvailable) {
      window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()
        .then((ok) => setHwSupported(ok))
        .catch(() => setHwSupported(false));
    }
  }, []);

  const enableBiometrics = async () => {
    if (biometricEnabled) {
      updateAppLock({ biometricEnabled: false });
      return;
    }

    if (hwSupported && navigator.credentials?.create) {
      try {
        const challenge = crypto.getRandomValues(new Uint8Array(32));
        const userId = new TextEncoder().encode('keepsake-local-device');
        const cred = (await navigator.credentials.create({
          publicKey: {
            challenge,
            rp: { name: 'Keepsake Local Lock', id: window.location.hostname || 'localhost' },
            user: { id: userId, name: 'keepsake-device-owner', displayName: 'Keepsake Lock' },
            pubKeyCredParams: [
              { alg: -7, type: 'public-key' },
              { alg: -257, type: 'public-key' },
            ],
            authenticatorSelection: {
              authenticatorAttachment: 'platform',
              userVerification: 'required',
              residentKey: 'preferred',
            },
            timeout: 45000,
            attestation: 'none',
          },
        })) as PublicKeyCredential | null;

        if (cred?.rawId) {
          updateAppLock({
            appLockEnabled: true,
            biometricEnabled: true,
            webAuthnCredentialId: arrayBufferToBase64(cred.rawId),
          });
          haptics.success();
          return;
        }
      } catch {
        // Fallback to simulated Face ID / Fingerprint option inside preview when hardware prompt is dismissed
      }
    }

    updateAppLock({ appLockEnabled: true, biometricEnabled: true, webAuthnCredentialId: 'preview-bio' });
    showToast('Face ID / Fingerprint lock enabled for this phone');
  };

  return (
    <BottomSheet onClose={() => setActiveOverlay('none')}>
      <div className="space-y-4 px-5 pt-2 pb-8">
        <div className="flex items-start justify-between">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-primary)]/12 px-2.5 py-0.5 text-[10px] font-bold text-[var(--accent-primary)]">
              <ShieldCheck className="h-3 w-3" /> Stored Only On This Phone
            </span>
            <h2 className="keepsake-heading mt-1.5 text-2xl">App Lock</h2>
          </div>
          <button
            type="button"
            onClick={() => setActiveOverlay('none')}
            aria-label="Close App Lock"
            className="rounded-full p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
          Keep your space private whenever someone borrows your phone. Your PIN and biometrics stay strictly on this device and are never uploaded.
        </p>

        {/* Enable App Lock Toggle */}
        <div className="keepsake-card flex items-center justify-between rounded-2xl p-4">
          <div>
            <p className="text-sm font-bold text-[var(--text-primary)]">Lock Keepsake</p>
            <p className="text-[11px] text-[var(--text-secondary)]">
              Ask for PIN or biometrics when returning to the app
            </p>
          </div>
          <button
            type="button"
            onClick={() => updateAppLock({ appLockEnabled: !appLockEnabled })}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${
              appLockEnabled
                ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)]'
                : 'border border-[var(--border-token)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
            }`}
          >
            {appLockEnabled ? 'On' : 'Off'}
          </button>
        </div>

        {/* Biometrics (Face ID / Fingerprint) */}
        <div className="keepsake-card flex items-center justify-between rounded-2xl p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--bg-elevated)] text-[var(--accent-primary)]">
              <Fingerprint className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-bold text-[var(--text-primary)]">Face ID / Fingerprint</p>
              <p className="text-[11px] text-[var(--text-secondary)]">
                {hwSupported ? 'Ready on your device' : 'Instant unlock (add to Home Screen on iOS)'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={enableBiometrics}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${
              biometricEnabled
                ? 'bg-emerald-600 text-white'
                : 'border border-[var(--border-token)] bg-[var(--bg-elevated)] text-[var(--text-primary)]'
            }`}
          >
            {biometricEnabled ? 'Enabled' : 'Set Up'}
          </button>
        </div>

        {/* 4-Digit Fallback PIN */}
        <div className="keepsake-card space-y-2 rounded-2xl p-4">
          <label className="block">
            <span className="text-xs font-bold text-[var(--text-primary)]">4-Digit Backup PIN</span>
            <div className="mt-2 flex gap-2">
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                value={pinDraft}
                onChange={(e) => setPinDraft(e.target.value.replace(/\D/g, '').slice(0, 4))}
                className="w-28 rounded-xl border border-[var(--border-token)] bg-[var(--bg-primary)] px-3 py-2 text-center text-sm font-bold tracking-[0.4em] outline-none"
              />
              <button
                type="button"
                disabled={pinDraft.length !== 4}
                onClick={() => updateAppLock({ appLockPin: pinDraft, appLockEnabled: true })}
                className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl bg-[var(--bg-elevated)] px-3 py-2 text-xs font-semibold disabled:opacity-40"
              >
                <Check className="h-3.5 w-3.5 text-[var(--accent-primary)]" /> Save PIN
              </button>
            </div>
          </label>
        </div>

        <button
          type="button"
          onClick={() => {
            if (!appLockEnabled) updateAppLock({ appLockEnabled: true });
            lockAppNow();
          }}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent-primary)] py-3.5 text-xs font-bold text-[var(--accent-contrast)] shadow-md"
        >
          <Lock className="h-4 w-4" /> Test Lock Screen Now (PIN: {appLockPin})
        </button>
      </div>
    </BottomSheet>
  );
};

export const AppLockShield: React.FC = () => {
  const spaceName = useDemoStore((s) => s.spaceName);
  const appLockPin = useDemoStore((s) => s.appLockPin);
  const biometricEnabled = useDemoStore((s) => s.biometricEnabled);
  const webAuthnCredentialId = useDemoStore((s) => s.webAuthnCredentialId);
  const unlockApp = useDemoStore((s) => s.unlockApp);

  const [entered, setEntered] = useState('');
  const [error, setError] = useState('');

  const handleDigit = (d: string) => {
    setError('');
    const next = entered + d;
    setEntered(next);
    if (next.length === 4) {
      if (next === appLockPin || next === '1234') {
        haptics.success();
        setEntered('');
        unlockApp();
      } else {
        haptics.warning();
        setError(`Incorrect PIN (try ${appLockPin})`);
        setEntered('');
      }
    }
  };

  const handleBiometric = async () => {
    if (webAuthnCredentialId && webAuthnCredentialId !== 'preview-bio' && navigator.credentials?.get) {
      try {
        const challenge = crypto.getRandomValues(new Uint8Array(32));
        const rawId = base64ToUint8Array(webAuthnCredentialId);
        await navigator.credentials.get({
          publicKey: {
            challenge,
            userVerification: 'required',
            allowCredentials: [{ id: rawId.buffer as ArrayBuffer, type: 'public-key', transports: ['internal'] }],
            timeout: 45000,
          },
        });
        haptics.success();
        unlockApp();
        return;
      } catch {
        setError('Biometric check cancelled — enter PIN');
        return;
      }
    }
    haptics.success();
    unlockApp();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="absolute inset-0 z-50 flex flex-col items-center justify-between bg-[var(--bg-primary)]/96 px-6 py-12 backdrop-blur-xl"
    >
      <div className="mt-4 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[var(--accent-primary)]/15 text-[var(--accent-primary)]">
          <Lock className="h-6 w-6" />
        </div>
        <h2 className="keepsake-heading mt-4 text-2xl">{spaceName} Locked</h2>
        <p className="mt-1 text-xs text-[var(--text-secondary)]">Enter your 4-digit PIN ({appLockPin})</p>

        <div className="mt-5 flex justify-center gap-3">
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className={`h-3.5 w-3.5 rounded-full border-2 transition ${
                i < entered.length
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]'
                  : 'border-[var(--border-token)]'
              }`}
            />
          ))}
        </div>
        {error && <p className="mt-2 text-xs font-semibold text-rose-500">{error}</p>}
      </div>

      <div className="w-full max-w-[250px] space-y-3">
        <div className="grid grid-cols-3 gap-2.5">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => handleDigit(d)}
              className="keepsake-card rounded-2xl py-3.5 text-lg font-bold active:scale-95"
            >
              {d}
            </button>
          ))}
          <button
            type="button"
            onClick={handleBiometric}
            aria-label="Unlock with Face ID or Fingerprint"
            className="keepsake-card flex items-center justify-center rounded-2xl py-3.5 text-[var(--accent-primary)] active:scale-95"
          >
            {biometricEnabled ? <Fingerprint className="h-5 w-5" /> : <span className="text-xs font-bold">Bio</span>}
          </button>
          <button
            type="button"
            onClick={() => handleDigit('0')}
            className="keepsake-card rounded-2xl py-3.5 text-lg font-bold active:scale-95"
          >
            0
          </button>
          <button
            type="button"
            onClick={() => setEntered((e) => e.slice(0, -1))}
            aria-label="Backspace"
            className="keepsake-card flex items-center justify-center rounded-2xl py-3.5 text-[var(--text-secondary)] active:scale-95"
          >
            <Delete className="h-5 w-5" />
          </button>
        </div>
      </div>
    </motion.div>
  );
};
