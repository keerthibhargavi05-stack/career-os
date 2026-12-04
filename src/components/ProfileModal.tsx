import React, { useState } from 'react';
import { X } from 'lucide-react';
import { CareerProfile } from '../types';

interface ProfileModalProps {
  profile: CareerProfile;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updated: CareerProfile) => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  profile,
  isOpen,
  onClose,
  onSave,
}) => {
  const [draft, setDraft] = useState<CareerProfile>(profile);

  React.useEffect(() => {
    setDraft(profile);
  }, [profile, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(draft);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
    >
      <div className="w-full max-w-2xl rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <div>
            <h2
              id="profile-modal-title"
              className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100"
            >
              Career Profile Calibration
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Shared context powering your AI roadmap, resume tailoring, and mock interviews.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile calibration modal"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:outline-none dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Full Name
              </span>
              <input
                type="text"
                required
                value={draft.fullName}
                onChange={(e) => setDraft({ ...draft, fullName: e.target.value })}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Years of Experience
              </span>
              <input
                type="text"
                value={draft.yearsExperience}
                onChange={(e) => setDraft({ ...draft, yearsExperience: e.target.value })}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Current Role
              </span>
              <input
                type="text"
                required
                value={draft.currentRole}
                onChange={(e) => setDraft({ ...draft, currentRole: e.target.value })}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Target Role
              </span>
              <input
                type="text"
                required
                value={draft.targetRole}
                onChange={(e) => setDraft({ ...draft, targetRole: e.target.value })}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <label className="block sm:col-span-2">
              <span className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Target Company Stage or Domain
              </span>
              <input
                type="text"
                value={draft.targetContext}
                onChange={(e) => setDraft({ ...draft, targetContext: e.target.value })}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Weekly Growth Hours
              </span>
              <input
                type="number"
                min={1}
                max={40}
                value={draft.weeklyHours}
                onChange={(e) =>
                  setDraft({ ...draft, weeklyHours: Math.max(1, Number(e.target.value) || 1) })
                }
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm tabular-nums text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </label>
          </div>

          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Core Skills & Strengths
            </span>
            <textarea
              rows={2}
              value={draft.skillsSummary}
              onChange={(e) => setDraft({ ...draft, skillsSummary: e.target.value })}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Personal Career Thesis
            </span>
            <textarea
              rows={2}
              value={draft.careerThesis}
              onChange={(e) => setDraft({ ...draft, careerThesis: e.target.value })}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </label>

          <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-blue-700 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-800 focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:outline-none"
            >
              Save Calibration
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
