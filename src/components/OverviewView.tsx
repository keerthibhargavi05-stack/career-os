import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Circle, Plus, Trash2 } from 'lucide-react';
import {
  CareerWorkspaceState,
  NavSection,
  StudyLogEntry,
} from '../types';

interface OverviewViewProps {
  state: CareerWorkspaceState;
  onNavigate: (section: NavSection) => void;
  onToggleMilestone: (milestoneId: string) => void;
  onAddStudyLog: (entry: Omit<StudyLogEntry, 'id'>) => void;
  onDeleteStudyLog: (id: string) => void;
}

const HERO_STUDIO_IMAGE = '/src/assets/images/career_studio_workspace_1796378750353.jpg';

export const OverviewView: React.FC<OverviewViewProps> = ({
  state,
  onNavigate,
  onToggleMilestone,
  onAddStudyLog,
  onDeleteStudyLog,
}) => {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [logTopic, setLogTopic] = useState('');
  const [logHours, setLogHours] = useState('1.5');
  const [logOutcome, setLogOutcome] = useState('');

  const allMilestones = state.roadmap
    ? state.roadmap.phases.flatMap((p) =>
        p.milestones.map((m) => ({ ...m, phaseTitle: p.phaseTitle }))
      )
    : [];
  const completedMilestones = allMilestones.filter((m) => m.completed).length;
  const totalStudyHours = state.studyLogs.reduce((sum, item) => sum + item.hours, 0);
  const activeOpportunities = state.opportunities.filter(
    (o) => o.stage !== 'Archived'
  ).length;
  const completedInterviews = state.interviewHistory.length;

  const nextMilestones = allMilestones.filter((m) => !m.completed).slice(0, 4);

  const handleLogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!logTopic.trim()) return;
    onAddStudyLog({
      date: new Date().toISOString().slice(0, 10),
      topic: logTopic.trim(),
      hours: Math.max(0.25, Number(logHours) || 1),
      outcome: logOutcome.trim() || 'Completed focused growth session',
    });
    setLogTopic('');
    setLogOutcome('');
    setLogHours('1.5');
  };

  return (
    <div className="space-y-8">
      {/* Editorial Trajectory Hero Banner */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="flex flex-col justify-between p-6 lg:col-span-7 lg:p-8">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Personal Growth Ecosystem · {state.profile.currentRole} to {state.profile.targetRole}
              </p>
              <h1
                className="mt-2 max-w-xl font-display text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-100"
                style={{ textWrap: 'balance' }}
              >
                Charting your transition into {state.profile.targetRole}
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {state.profile.careerThesis}
              </p>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('roadmap')}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-800 whitespace-nowrap shrink-0 focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:outline-none"
              >
                <span>Open Skill Roadmap</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('interview')}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <span>Practice Interview</span>
              </button>
            </div>
          </div>

          <div className="relative min-h-[220px] border-t border-slate-200 lg:col-span-5 lg:border-t-0 lg:border-l dark:border-slate-800">
            {!heroImgFailed ? (
              <img
                src={HERO_STUDIO_IMAGE}
                alt="Minimalist sunlit architectural study desk with notebook and laptop"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="h-full w-full object-cover lg:h-full"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-slate-100 p-6 dark:bg-slate-800">
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                  CareerGrow Studio Workspace
                </p>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/25 to-transparent" />
            <div className="absolute bottom-4 left-5 right-5 text-white">
              <p className="text-xs text-slate-200">Weekly Commitment</p>
              <p className="mt-0.5 font-mono text-lg font-medium tabular-nums">
                {state.profile.weeklyHours} hrs / week · {state.profile.targetContext}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Column Full-Width KPI Strip */}
      <section
        aria-label="Career Growth Metrics"
        className="grid grid-cols-1 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4 dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Roadmap Milestones
          </p>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
            {completedMilestones} / {allMilestones.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Completed in active roadmap
          </p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Study & Build Hours
          </p>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
            {totalStudyHours.toFixed(1)}h
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Logged across {state.studyLogs.length} sessions
          </p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Active Opportunities
          </p>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
            {activeOpportunities}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Roles in active pipeline
          </p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Mock Interviews
          </p>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
            {completedInterviews}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Evaluated practice rounds
          </p>
        </div>
      </section>

      {/* Two-Column Action & Growth Log */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Next Milestones Queue */}
        <section className="rounded-xl border border-slate-200 bg-white lg:col-span-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                Priority Milestone Queue
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Next deliverables from your calibrated growth plan
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('roadmap')}
              className="text-xs font-medium text-blue-700 hover:underline whitespace-nowrap shrink-0 dark:text-blue-400"
            >
              View all
            </button>
          </div>

          {nextMilestones.length === 0 ? (
            <div className="p-6 text-center">
              <p className="text-sm text-slate-600 dark:text-slate-300">
                All current milestones are complete.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('roadmap')}
                className="mt-3 rounded-lg bg-blue-700 px-4 py-2 text-xs font-medium text-white hover:bg-blue-800"
              >
                Generate Next Roadmap Phase
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-slate-200 dark:divide-slate-800">
              {nextMilestones.map((ms) => (
                <li key={ms.id} className="flex items-start gap-3 px-6 py-4">
                  <button
                    type="button"
                    onClick={() => onToggleMilestone(ms.id)}
                    aria-label={`Mark ${ms.title} complete`}
                    className="mt-0.5 text-slate-400 transition-colors hover:text-blue-700 dark:text-slate-500 dark:hover:text-blue-400"
                  >
                    {ms.completed ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-500" />
                    ) : (
                      <Circle className="h-5 w-5" />
                    )}
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                      {ms.title}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {ms.deliverable}
                    </p>
                    <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                      {ms.category} · <span className="font-mono tabular-nums">{ms.estimatedHours}h</span>
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Weekly Study & Execution Log */}
        <section className="rounded-xl border border-slate-200 bg-white lg:col-span-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="border-b border-slate-200 px-6 py-4 dark:border-slate-800">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Growth Execution Log
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Track focused study, architecture notes, and outreach sessions
            </p>
          </div>

          <form
            onSubmit={handleLogSubmit}
            className="border-b border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-950/40"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
              <input
                type="text"
                placeholder="Topic or deliverable worked on..."
                value={logTopic}
                onChange={(e) => setLogTopic(e.target.value)}
                required
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 sm:col-span-3 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              <input
                type="number"
                step="0.25"
                min="0.25"
                max="24"
                value={logHours}
                onChange={(e) => setLogHours(e.target.value)}
                aria-label="Hours spent"
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm tabular-nums text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>
            <div className="mt-3 flex flex-col gap-3 sm:flex-row">
              <input
                type="text"
                placeholder="Concrete outcome or takeaway (optional)"
                value={logOutcome}
                onChange={(e) => setLogOutcome(e.target.value)}
                className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0 dark:bg-blue-700 dark:hover:bg-blue-800"
              >
                <Plus className="h-4 w-4" />
                <span>Log Session</span>
              </button>
            </div>
          </form>

          {state.studyLogs.length === 0 ? (
            <div className="p-6 text-center text-sm text-slate-500 dark:text-slate-400">
              No study sessions logged yet. Add your first session above.
            </div>
          ) : (
            <ul className="divide-y divide-slate-200 dark:divide-slate-800">
              {state.studyLogs.slice(0, 5).map((entry) => (
                <li key={entry.id} className="flex items-start justify-between gap-4 px-6 py-3.5">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                      {entry.topic}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {entry.outcome}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      <p className="font-mono text-xs font-medium tabular-nums text-slate-900 dark:text-slate-100">
                        {entry.hours}h
                      </p>
                      <p className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                        {entry.date}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteStudyLog(entry.id)}
                      aria-label={`Delete log ${entry.topic}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-red-600 dark:hover:bg-slate-800 dark:hover:text-red-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
};
