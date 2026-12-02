import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Flame,
  RotateCcw,
  Upload,
  X,
} from 'lucide-react';
import type { UserProgress } from '../types/curriculum';
import { SUBJECTS } from '../data/subjects';
import {
  ALL_LESSONS,
  CE_COURSE_LESSONS,
  CS_COURSE_LESSONS,
  MATH_COURSE_LESSONS,
  PHYSICS_COURSE_LESSONS,
  CHEMISTRY_COURSE_LESSONS,
  EE_COURSE_LESSONS,
  getLessonById,
} from '../data/lessons';
import {
  computeSubjectMastery,
  countCompletedFlagships,
  parseImportedProgress,
  serializeProgress,
} from '../engine/progress';
import { PWAInstallButton } from './PWAInstallButton';

interface ProgressModalProps {
  isOpen: boolean;
  progress: UserProgress;
  onClose: () => void;
  onImportProgress: (next: UserProgress) => void;
  onResetProgress: () => void;
}

export const ProgressModal: React.FC<ProgressModalProps> = ({
  isOpen,
  progress,
  onClose,
  onImportProgress,
  onResetProgress,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [pasteMode, setPasteMode] = useState(false);
  const [pasteValue, setPasteValue] = useState('');
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  if (!isOpen) return null;

  const completedCount = countCompletedFlagships(
    progress,
    ALL_LESSONS.map((l) => l.id)
  );

  const handleExportDownload = () => {
    const json = serializeProgress(progress);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `axiom-progress-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setStatusMessage({
      type: 'success',
      text: 'Progress exported as JSON file.',
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const result = parseImportedProgress(text);
      if (result.ok) {
        onImportProgress(result.data);
        setStatusMessage({
          type: 'success',
          text: 'Progress backup restored successfully.',
        });
      } else {
        setStatusMessage({ type: 'error', text: result.error });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handlePasteImport = () => {
    const result = parseImportedProgress(pasteValue);
    if (result.ok) {
      onImportProgress(result.data);
      setPasteValue('');
      setPasteMode(false);
      setStatusMessage({
        type: 'success',
        text: 'Progress backup imported successfully.',
      });
    } else {
      setStatusMessage({ type: 'error', text: result.error });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="progress-modal-title"
    >
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#E6E4DD] bg-white p-6 shadow-xl dark:border-[#28303D] dark:bg-[#161B22]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="progress-modal-title"
              className="font-display text-xl font-bold text-zinc-900 dark:text-zinc-50"
            >
              Learning Progress &amp; Local Backup
            </h2>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              Stored privately on this device with zero accounts required.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close progress dialog"
            className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Summary KPI Strip */}
        <div className="mt-5 grid grid-cols-3 gap-3">
          <div className="rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3.5 dark:border-[#242B37] dark:bg-[#0E1117]">
            <div className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
              <Flame className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
              <span>Daily Streak</span>
            </div>
            <div className="mt-1 font-mono text-xl font-bold tabular-nums text-zinc-900 dark:text-zinc-100">
              {progress.streakDays}d
            </div>
          </div>
          <div className="rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3.5 dark:border-[#242B37] dark:bg-[#0E1117]">
            <div className="text-xs text-zinc-500 dark:text-zinc-400">Mastered</div>
            <div className="mt-1 font-mono text-xl font-bold tabular-nums text-zinc-900 dark:text-zinc-100">
              {completedCount} / {ALL_LESSONS.length}
            </div>
          </div>
          <div className="rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3.5 dark:border-[#242B37] dark:bg-[#0E1117]">
            <div className="text-xs text-zinc-500 dark:text-zinc-400">Total XP</div>
            <div className="mt-1 font-mono text-xl font-bold tabular-nums text-zinc-900 dark:text-zinc-100">
              {progress.xp}
            </div>
          </div>
        </div>

        {/* Per-Subject Mastery List */}
        <div className="mt-5 space-y-2.5">
          <div className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
            Subject Mastery
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {SUBJECTS.map((sub) => {
              const flagship = getLessonById(sub.flagshipLessonId)!;
              const explorer = getLessonById(sub.explorerLessonId)!;
              const m1 = computeSubjectMastery(progress, flagship.id, flagship.steps.length);
              const m2 = computeSubjectMastery(progress, explorer.id, explorer.steps.length);
              const mathCourseDone =
                sub.id === 'math'
                  ? countCompletedFlagships(
                      progress,
                      MATH_COURSE_LESSONS.map((l) => l.id)
                    )
                  : 0;
              const csCourseDone =
                sub.id === 'cs'
                  ? countCompletedFlagships(
                      progress,
                      CS_COURSE_LESSONS.map((l) => l.id)
                    )
                  : 0;
              const ceCourseDone =
                sub.id === 'ce'
                  ? countCompletedFlagships(
                      progress,
                      CE_COURSE_LESSONS.map((l) => l.id)
                    )
                  : 0;
              const physicsCourseDone =
                sub.id === 'physics'
                  ? countCompletedFlagships(
                      progress,
                      PHYSICS_COURSE_LESSONS.map((l) => l.id)
                    )
                  : 0;
              const chemistryCourseDone =
                sub.id === 'chemistry'
                  ? countCompletedFlagships(
                      progress,
                      CHEMISTRY_COURSE_LESSONS.map((l) => l.id)
                    )
                  : 0;
              const eeCourseDone =
                sub.id === 'ee'
                  ? countCompletedFlagships(
                      progress,
                      EE_COURSE_LESSONS.map((l) => l.id)
                    )
                  : 0;
              const mastery =
                sub.id === 'math'
                  ? Math.round(
                      ((progress.lessons[flagship.id]?.completed ? 1 : 0) +
                        (progress.lessons[explorer.id]?.completed ? 1 : 0) +
                        mathCourseDone) /
                        (MATH_COURSE_LESSONS.length + 2) *
                        100
                    )
                  : sub.id === 'cs'
                    ? Math.round(
                        ((progress.lessons[flagship.id]?.completed ? 1 : 0) +
                          (progress.lessons[explorer.id]?.completed ? 1 : 0) +
                          csCourseDone) /
                          (CS_COURSE_LESSONS.length + 2) *
                          100
                      )
                    : sub.id === 'ce'
                      ? Math.round(
                          ((progress.lessons[flagship.id]?.completed ? 1 : 0) +
                            (progress.lessons[explorer.id]?.completed ? 1 : 0) +
                            ceCourseDone) /
                            (CE_COURSE_LESSONS.length + 2) *
                            100
                        )
                      : sub.id === 'physics'
                        ? Math.round(
                            ((progress.lessons[flagship.id]?.completed ? 1 : 0) +
                              (progress.lessons[explorer.id]?.completed ? 1 : 0) +
                              physicsCourseDone) /
                              (PHYSICS_COURSE_LESSONS.length + 2) *
                              100
                          )
                        : sub.id === 'chemistry'
                          ? Math.round(
                              ((progress.lessons[flagship.id]?.completed ? 1 : 0) +
                                (progress.lessons[explorer.id]?.completed ? 1 : 0) +
                                chemistryCourseDone) /
                                (CHEMISTRY_COURSE_LESSONS.length + 2) *
                                100
                            )
                          : sub.id === 'ee'
                            ? Math.round(
                                ((progress.lessons[flagship.id]?.completed ? 1 : 0) +
                                  (progress.lessons[explorer.id]?.completed ? 1 : 0) +
                                  eeCourseDone) /
                                  (EE_COURSE_LESSONS.length + 2) *
                                  100
                              )
                            : Math.round((m1 + m2) / 2);
              const done =
                sub.id === 'math'
                  ? mathCourseDone === MATH_COURSE_LESSONS.length &&
                    Boolean(progress.lessons[flagship.id]?.completed) &&
                    Boolean(progress.lessons[explorer.id]?.completed)
                  : sub.id === 'cs'
                    ? csCourseDone === CS_COURSE_LESSONS.length &&
                      Boolean(progress.lessons[flagship.id]?.completed) &&
                      Boolean(progress.lessons[explorer.id]?.completed)
                    : sub.id === 'ce'
                      ? ceCourseDone === CE_COURSE_LESSONS.length &&
                        Boolean(progress.lessons[flagship.id]?.completed) &&
                        Boolean(progress.lessons[explorer.id]?.completed)
                      : sub.id === 'physics'
                        ? physicsCourseDone === PHYSICS_COURSE_LESSONS.length &&
                          Boolean(progress.lessons[flagship.id]?.completed) &&
                          Boolean(progress.lessons[explorer.id]?.completed)
                        : sub.id === 'chemistry'
                          ? chemistryCourseDone === CHEMISTRY_COURSE_LESSONS.length &&
                            Boolean(progress.lessons[flagship.id]?.completed) &&
                            Boolean(progress.lessons[explorer.id]?.completed)
                          : sub.id === 'ee'
                            ? eeCourseDone === EE_COURSE_LESSONS.length &&
                              Boolean(progress.lessons[flagship.id]?.completed) &&
                              Boolean(progress.lessons[explorer.id]?.completed)
                            : Boolean(progress.lessons[flagship.id]?.completed) &&
                              Boolean(progress.lessons[explorer.id]?.completed);
              return (
                <div
                  key={sub.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-[#ECEAE4] bg-[#FAF9F6] px-3 py-2 text-xs dark:border-[#242B37] dark:bg-[#0E1117]"
                >
                  <span className="flex items-center gap-1.5 font-medium text-zinc-800 dark:text-zinc-200">
                    {done && (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                    )}
                    {sub.name}
                  </span>
                  <span className="font-mono font-semibold tabular-nums text-zinc-600 dark:text-zinc-400">
                    {sub.id === 'math'
                      ? `${mathCourseDone}/${MATH_COURSE_LESSONS.length} · ${mastery}%`
                      : sub.id === 'cs'
                        ? `${csCourseDone}/${CS_COURSE_LESSONS.length} · ${mastery}%`
                        : sub.id === 'ce'
                          ? `${ceCourseDone}/${CE_COURSE_LESSONS.length} · ${mastery}%`
                          : sub.id === 'physics'
                            ? `${physicsCourseDone}/${PHYSICS_COURSE_LESSONS.length} · ${mastery}%`
                            : sub.id === 'chemistry'
                              ? `${chemistryCourseDone}/${CHEMISTRY_COURSE_LESSONS.length} · ${mastery}%`
                              : sub.id === 'ee'
                                ? `${eeCourseDone}/${EE_COURSE_LESSONS.length} · ${mastery}%`
                                : `${mastery}%`}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Export / Import JSON Controls */}
        <div className="mt-6 border-t border-[#ECEAE4] pt-5 dark:border-[#242B37]">
          <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
            Portable JSON Backup
          </div>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Transfer your streak and completed lessons between school and home devices.
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportDownload}
              className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-zinc-800 whitespace-nowrap dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
            >
              <Download className="h-3.5 w-3.5" />
              Export JSON
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8D6CE] bg-white px-3.5 py-2 text-xs font-semibold text-zinc-800 hover:bg-zinc-50 whitespace-nowrap dark:border-[#323B4B] dark:bg-[#1E2530] dark:text-zinc-200"
            >
              <Upload className="h-3.5 w-3.5" />
              Import File
            </button>

            <button
              type="button"
              onClick={() => {
                setPasteMode((p) => !p);
                setStatusMessage(null);
              }}
              className="rounded-lg border border-[#D8D6CE] bg-white px-3.5 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50 whitespace-nowrap dark:border-[#323B4B] dark:bg-[#1E2530] dark:text-zinc-300"
            >
              {pasteMode ? 'Hide JSON Paste' : 'Paste JSON'}
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>

          {pasteMode && (
            <div className="mt-3 space-y-2">
              <label htmlFor="progress-json-paste" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                Paste exported Axiom JSON below
              </label>
              <textarea
                id="progress-json-paste"
                rows={4}
                value={pasteValue}
                onChange={(e) => setPasteValue(e.target.value)}
                placeholder='{"version": 1, "streakDays": 2, "lessons": {...}}'
                className="w-full rounded-lg border border-[#D8D6CE] bg-[#FAF9F6] p-2.5 font-mono text-xs text-zinc-900 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-100"
              />
              <button
                type="button"
                onClick={handlePasteImport}
                className="rounded-lg bg-zinc-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900"
              >
                Restore from Pasted JSON
              </button>
            </div>
          )}

          {statusMessage && (
            <div
              role="status"
              className={`mt-3 rounded-lg border px-3 py-2 text-xs font-medium ${
                statusMessage.type === 'success'
                  ? 'border-emerald-600/30 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200'
                  : 'border-rose-600/30 bg-rose-50 text-rose-900 dark:bg-rose-950/40 dark:text-rose-200'
              }`}
            >
              {statusMessage.text}
            </div>
          )}
        </div>

        {/* Footer Actions: Offline Install + Reset */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#ECEAE4] pt-4 dark:border-[#242B37]">
          <PWAInstallButton />

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-600 hover:underline dark:text-rose-400"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Local Progress
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs text-zinc-600 dark:text-zinc-400">Clear all data?</span>
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                  setStatusMessage({ type: 'success', text: 'Local progress cleared.' });
                }}
                className="rounded-md bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-700"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-md border border-[#D8D6CE] px-2.5 py-1 text-xs font-medium text-zinc-600 dark:border-[#323B4B] dark:text-zinc-300"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
