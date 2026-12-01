import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  CheckCircle2,
  Cloud,
  CloudUpload,
  Download,
  FileCode2,
  HardDrive,
  Upload,
} from 'lucide-react';
import { useDemoStore } from '../core/useDemoStore';

function formatBytes(bytes: number): string {
  if (bytes <= 0) return '0 KB';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export const StorageAndBackupScreen: React.FC = () => {
  const spaceName = useDemoStore((s) => s.spaceName);
  const isSignedIn = useDemoStore((s) => s.isSignedIn);
  const memories = useDemoStore((s) => s.memories);
  const letters = useDemoStore((s) => s.letters);
  const countdowns = useDemoStore((s) => s.countdowns);
  const quizzes = useDemoStore((s) => s.quizzes);
  const capsules = useDemoStore((s) => s.capsules);
  const bucketList = useDemoStore((s) => s.bucketList);
  const mixtape = useDemoStore((s) => s.mixtape);
  const subscriptionTier = useDemoStore((s) => s.subscriptionTier);
  const lastBackupAt = useDemoStore((s) => s.lastBackupAt);

  const setActiveOverlay = useDemoStore((s) => s.setActiveOverlay);
  const signInOneTap = useDemoStore((s) => s.signInOneTap);
  const runCloudBackup = useDemoStore((s) => s.runCloudBackup);
  const importArchiveJson = useDemoStore((s) => s.importArchiveJson);
  const showToast = useDemoStore((s) => s.showToast);

  const [wifiOnly, setWifiOnly] = useState(true);
  const [backingUp, setBackingUp] = useState(false);

  const hasContent =
    memories.length > 0 ||
    letters.length > 0 ||
    countdowns.length > 0 ||
    quizzes.length > 0 ||
    capsules.length > 0 ||
    bucketList.length > 0 ||
    mixtape.length > 0;

  const actualBytes = useMemo(() => {
    if (!hasContent) return 0;
    const payload = JSON.stringify({
      spaceName,
      memories,
      letters,
      countdowns,
      quizzes,
      capsules,
      bucketList,
      mixtape,
    });
    return new Blob([payload]).size;
  }, [hasContent, spaceName, memories, letters, countdowns, quizzes, capsules, bucketList, mixtape]);

  const usagePercent = actualBytes === 0 ? 0 : Math.min(100, Math.max(3, Math.round((actualBytes / (5 * 1024 * 1024)) * 100)));

  const handleBackupClick = () => {
    if (subscriptionTier !== 'couple_plus') {
      setActiveOverlay('paywall');
      return;
    }
    setBackingUp(true);
    setTimeout(() => {
      setBackingUp(false);
      runCloudBackup();
    }, 900);
  };

  const handleExportJson = () => {
    const payload = JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        spaceName: spaceName || 'Our Space',
        memories,
        letters,
        countdowns,
        quizzes,
        capsules,
        bucketList,
        mixtape,
      },
      null,
      2
    );
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'keepsake-backup.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup (.json) downloaded');
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const result = importArchiveJson(text);
      if (!result.ok) showToast(result.message);
    } catch {
      showToast('Could not read selected backup file.');
    }
  };

  const handleExportViewableHtml = () => {
    const title = escapeHtml(spaceName || 'Our Keepsake');
    const visibleMemories = memories.filter((m) => !m.isDeletedForAll);
    const memHtml =
      visibleMemories.length === 0
        ? '<p class="empty">No memories saved yet.</p>'
        : visibleMemories
            .map(
              (m) => `
          <article class="card">
            <div class="meta">${escapeHtml(m.authorName)} &bull; ${escapeHtml(m.memoryDate)}${m.locationLabel ? ` &bull; ${escapeHtml(m.locationLabel)}` : ''}</div>
            <h2>${escapeHtml(m.title)}</h2>
            ${m.photoUrl ? `<img src="${escapeHtml(m.photoUrl)}" alt="${escapeHtml(m.title)}" />` : ''}
            <p>${escapeHtml(m.body)}</p>
            ${m.backNote ? `<p class="note">&ldquo;${escapeHtml(m.backNote)}&rdquo;</p>` : ''}
          </article>`
            )
            .join('');

    const lettersHtml =
      letters.length === 0
        ? ''
        : `<h3>Letters</h3>${letters
            .map(
              (l) => `
          <article class="card">
            <div class="meta">${escapeHtml(l.authorName)} &bull; ${escapeHtml(new Date(l.createdAt).toLocaleDateString())}</div>
            <h2>${escapeHtml(l.title)}</h2>
            <p>${escapeHtml(l.body)}</p>
          </article>`
            )
            .join('')}`;

    const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${title} — Offline Keepsake</title>
  <style>
    body{font-family:Georgia,serif;background:#FAF6EE;color:#2B2118;max-width:680px;margin:32px auto;padding:0 16px;line-height:1.6;}
    h1{font-size:2rem;margin-bottom:4px;}
    .sub{color:#6E5D4F;font-family:system-ui,sans-serif;font-size:13px;margin-bottom:28px;}
    .card{background:#FFFDF9;border:1px solid #E2D6C3;border-radius:16px;padding:18px;margin-bottom:18px;}
    .meta{font-family:system-ui,sans-serif;font-size:11px;text-transform:uppercase;letter-spacing:1px;color:#9A4A35;font-weight:700;}
    .card h2{margin:6px 0 10px;font-size:1.25rem;}
    .card img{width:100%;max-height:360px;object-fit:cover;border-radius:12px;margin:8px 0 12px;}
    .note{font-style:italic;color:#5C4E42;background:#F5EFE4;padding:10px 12px;border-radius:10px;}
    .empty{color:#6E5D4F;font-style:italic;}
  </style>
</head>
<body>
  <h1>${title}</h1>
  <p class="sub">Exported ${escapeHtml(new Date().toLocaleDateString())} &bull; ${visibleMemories.length} memories &bull; ${letters.length} letters</p>
  ${memHtml}
  ${lettersHtml}
</body>
</html>`;

    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'keepsake-offline-viewer.html';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Viewable offline keepsake (.html) downloaded');
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="absolute inset-0 z-40 flex flex-col overflow-hidden bg-[var(--bg-primary)]"
    >
      <div className="flex items-center justify-between border-b border-[var(--border-token)] px-4 py-3">
        <button
          type="button"
          onClick={() => setActiveOverlay('none')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)]"
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </button>
        <h2 className="keepsake-heading text-lg">Storage &amp; Cloud Backup</h2>
        <div className="w-12" />
      </div>

      <div className="no-scrollbar flex-1 space-y-4 overflow-y-auto px-4 py-4 pb-8">
        {/* On This Device — Actual Byte Calculation */}
        <div className="keepsake-card rounded-2xl p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <HardDrive className="h-4 w-4 text-[var(--accent-primary)]" strokeWidth={1.6} />
              <h3 className="text-sm font-bold">On This Device</h3>
            </div>
            <span className="text-xs font-bold text-[var(--accent-primary)]">{formatBytes(actualBytes)} used</span>
          </div>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
            <div
              className="h-full rounded-full bg-[var(--accent-primary)] transition-all"
              style={{ width: `${usagePercent}%` }}
            />
          </div>
          <p className="mt-2.5 text-[11px] leading-relaxed text-[var(--text-secondary)]">
            {memories.length} {memories.length === 1 ? 'memory' : 'memories'} and {letters.length}{' '}
            {letters.length === 1 ? 'letter' : 'letters'} cached locally so your space opens even without signal.
          </p>
        </div>

        {/* Cloud Sync Status */}
        <div className="keepsake-card rounded-2xl p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Cloud className="h-4 w-4 text-[var(--accent-primary)]" strokeWidth={1.6} />
              <h3 className="text-sm font-bold">Cloud Sync</h3>
            </div>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                isSignedIn
                  ? 'bg-emerald-500/15 text-emerald-600'
                  : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
              }`}
            >
              {isSignedIn ? 'Connected' : 'Local Only'}
            </span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
            {isSignedIn
              ? 'Your space is linked to your account and stays in sync across devices for you and your partner.'
              : 'Sign in with Google, Apple, or Email to sync your memories with your partner and across devices.'}
          </p>
          {!isSignedIn && (
            <button
              type="button"
              onClick={() => signInOneTap('Google')}
              className="mt-3 w-full rounded-xl bg-[var(--accent-primary)] py-2.5 text-xs font-semibold text-[var(--accent-contrast)]"
            >
              Sign In to Enable Cloud Sync
            </button>
          )}
        </div>

        {/* Cloud Vault Backup */}
        <div className="keepsake-card rounded-2xl p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CloudUpload className="h-4 w-4 text-[var(--accent-primary)]" strokeWidth={1.6} />
              <h3 className="text-sm font-bold">Cloud Vault Backup</h3>
            </div>
            {subscriptionTier === 'couple_plus' && (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600">
                <CheckCircle2 className="h-3.5 w-3.5" /> Active
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">Last synced: {lastBackupAt}</p>

          <label className="mt-3 flex items-center justify-between text-xs font-medium">
            <span>Auto-backup on Wi-Fi only</span>
            <input type="checkbox" checked={wifiOnly} onChange={(e) => setWifiOnly(e.target.checked)} />
          </label>

          <button
            type="button"
            disabled={backingUp}
            onClick={handleBackupClick}
            className="mt-3 w-full rounded-2xl bg-[var(--accent-primary)] py-3 text-xs font-semibold text-[var(--accent-contrast)]"
          >
            {backingUp
              ? 'Encrypting & Uploading Snapshot...'
              : subscriptionTier === 'couple_plus'
                ? 'Back Up Now'
                : 'Upgrade to Couple Plus for Auto Cloud Backup'}
          </button>
        </div>

        {/* Backup, Restore & Offline Keepsake */}
        <div className="keepsake-card space-y-2.5 rounded-2xl p-4">
          <div>
            <h3 className="text-sm font-bold">Backup, Restore &amp; Offline Keepsake</h3>
            <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
              Save a restorable backup file or download a readable offline webpage of your memories.
            </p>
          </div>
          <button
            type="button"
            onClick={handleExportJson}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--border-token)] bg-[var(--bg-elevated)] py-2.5 text-xs font-semibold"
          >
            <Download className="h-3.5 w-3.5" strokeWidth={1.6} /> Export Backup (.json)
          </button>
          <label className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[var(--border-token)] py-2.5 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]/40">
            <Upload className="h-3.5 w-3.5 text-[var(--accent-primary)]" strokeWidth={1.6} /> Import / Restore Backup (.json)
            <input type="file" accept=".json,application/json" onChange={handleImportJson} className="hidden" />
          </label>
          <button
            type="button"
            onClick={handleExportViewableHtml}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--border-token)] py-2.5 text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]/40"
          >
            <FileCode2 className="h-3.5 w-3.5 text-[var(--accent-primary)]" strokeWidth={1.6} /> Export Viewable Keepsake (.html)
          </button>
        </div>
      </div>
    </motion.div>
  );
};
