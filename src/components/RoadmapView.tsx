import React, { useState } from 'react';
import { CheckCircle2, Circle, Loader2, Plus, Sparkles } from 'lucide-react';
import { CareerProfile, CareerRoadmap, RoadmapMilestone } from '../types';

interface RoadmapViewProps {
  profile: CareerProfile;
  roadmap: CareerRoadmap | null;
  onUpdateRoadmap: (roadmap: CareerRoadmap) => void;
  onToggleMilestone: (milestoneId: string) => void;
  onAddCustomMilestone: (phaseIndex: number, milestone: RoadmapMilestone) => void;
}

export const RoadmapView: React.FC<RoadmapViewProps> = ({
  profile,
  roadmap,
  onUpdateRoadmap,
  onToggleMilestone,
  onAddCustomMilestone,
}) => {
  const [targetRole, setTargetRole] = useState(profile.targetRole);
  const [targetContext, setTargetContext] = useState(profile.targetContext);
  const [weeklyHours, setWeeklyHours] = useState(profile.weeklyHours);
  const [currentSkills, setCurrentSkills] = useState(profile.skillsSummary);

  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'completed'>('all');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [newMilestoneTitle, setNewMilestoneTitle] = useState('');
  const [newMilestonePhase, setNewMilestonePhase] = useState(0);

  const handleGenerateRoadmap = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/ai/roadmap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentRole: profile.currentRole,
          targetRole,
          yearsExperience: profile.yearsExperience,
          currentSkills,
          targetContext,
          weeklyHours,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate roadmap.');
      }

      const hydrated: CareerRoadmap = {
        generatedAt: new Date().toISOString().slice(0, 10),
        targetRole,
        executiveDiagnosis: data.executiveDiagnosis,
        weeklyFocusRecommendation: data.weeklyFocusRecommendation,
        skillGaps: data.skillGaps || [],
        phases: (data.phases || []).map(
          (phase: {
            phaseTitle: string;
            timeframe: string;
            objective: string;
            milestones: Array<Omit<RoadmapMilestone, 'completed'>>;
          }) => ({
            ...phase,
            milestones: (phase.milestones || []).map((m, idx) => ({
              ...m,
              id: m.id || `ms-${Date.now()}-${idx}`,
              completed: false,
            })),
          })
        ),
      };
      onUpdateRoadmap(hydrated);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate roadmap.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddMilestone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMilestoneTitle.trim() || !roadmap) return;
    onAddCustomMilestone(newMilestonePhase, {
      id: `custom-${Date.now()}`,
      title: newMilestoneTitle.trim(),
      deliverable: 'Self-assigned milestone deliverable',
      estimatedHours: 3,
      category: 'Custom Goal',
      completed: false,
    });
    setNewMilestoneTitle('');
  };

  const priorityColor = (priority: string) => {
    const p = priority.toLowerCase();
    if (p.includes('high')) return 'text-red-700 dark:text-red-400';
    if (p.includes('medium')) return 'text-amber-700 dark:text-amber-400';
    return 'text-emerald-700 dark:text-emerald-400';
  };

  return (
    <div className="space-y-8">
      {/* AI Roadmap Calibration Form */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-center dark:border-slate-800">
          <div>
            <h1 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
              AI Skill Gap & Transition Roadmap
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Calibrate your target destination to synthesize skill gaps and a phased deliverable schedule.
            </p>
          </div>
        </div>

        <form onSubmit={handleGenerateRoadmap} className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-12">
          <label className="block lg:col-span-3">
            <span className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Target Role
            </span>
            <input
              type="text"
              required
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </label>

          <label className="block lg:col-span-4">
            <span className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Target Environment / Industry
            </span>
            <input
              type="text"
              value={targetContext}
              onChange={(e) => setTargetContext(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </label>

          <label className="block lg:col-span-2">
            <span className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Hours / Week
            </span>
            <input
              type="number"
              min={1}
              max={40}
              value={weeklyHours}
              onChange={(e) => setWeeklyHours(Math.max(1, Number(e.target.value) || 1))}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm tabular-nums text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </label>

          <div className="flex items-end lg:col-span-3">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-800 disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Synthesizing Plan...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>Generate AI Roadmap</span>
                </>
              )}
            </button>
          </div>

          <label className="block lg:col-span-12">
            <span className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Current Strengths & Technical/Domain Background
            </span>
            <input
              type="text"
              value={currentSkills}
              onChange={(e) => setCurrentSkills(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </label>
        </form>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
          >
            {error}
          </div>
        )}
      </section>

      {loading && (
        <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="h-5 w-1/3 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
          <div className="h-16 w-full animate-pulse rounded bg-slate-100 dark:bg-slate-800/60" />
          <div className="h-40 w-full animate-pulse rounded bg-slate-100 dark:bg-slate-800/60" />
        </section>
      )}

      {!loading && roadmap && (
        <>
          {/* Strategic Diagnosis & Skill Gap Matrix */}
          <section className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <div className="border-b border-slate-200 p-6 dark:border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                  Strategic Gap Diagnosis
                </h2>
                <span className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
                  Target: {roadmap.targetRole} · Generated {roadmap.generatedAt}
                </span>
              </div>
              <p className="mt-3 max-w-4xl text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {roadmap.executiveDiagnosis}
              </p>
              <p className="mt-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  Weekly Cadence:
                </span>{' '}
                {roadmap.weeklyFocusRecommendation}
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500 dark:border-slate-800 dark:bg-slate-950/50 dark:text-slate-400">
                    <th className="px-6 py-3">Capability Area</th>
                    <th className="px-6 py-3">Current Baseline</th>
                    <th className="px-6 py-3">Target Bar</th>
                    <th className="px-6 py-3">Priority</th>
                    <th className="px-6 py-3">Strategic Rationale</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {roadmap.skillGaps.map((gap, i) => (
                    <tr
                      key={`${gap.skill}-${i}`}
                      className="transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                    >
                      <td className="px-6 py-3.5 font-medium text-slate-900 dark:text-slate-100">
                        {gap.skill}
                      </td>
                      <td className="px-6 py-3.5 text-slate-600 dark:text-slate-300">
                        {gap.currentLevel}
                      </td>
                      <td className="px-6 py-3.5 text-slate-900 dark:text-slate-100">
                        {gap.targetLevel}
                      </td>
                      <td className={`px-6 py-3.5 font-medium whitespace-nowrap ${priorityColor(gap.priority)}`}>
                        {gap.priority}
                      </td>
                      <td className="px-6 py-3.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                        {gap.rationale}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Phased Execution Roadmap */}
          <section className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                Phased Execution Milestones
              </h2>

              <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-900">
                {(['all', 'pending', 'completed'] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setFilterStatus(status)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium capitalize transition-colors whitespace-nowrap shrink-0 ${
                      filterStatus === status
                        ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-100'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-6">
              {roadmap.phases.map((phase, phaseIdx) => {
                const visibleMilestones = phase.milestones.filter((m) => {
                  if (filterStatus === 'pending') return !m.completed;
                  if (filterStatus === 'completed') return m.completed;
                  return true;
                });
                const doneCount = phase.milestones.filter((m) => m.completed).length;

                return (
                  <div
                    key={`${phase.phaseTitle}-${phaseIdx}`}
                    className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="flex flex-col justify-between gap-2 border-b border-slate-200 px-6 py-4 sm:flex-row sm:items-center dark:border-slate-800">
                      <div>
                        <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                          {phase.phaseTitle}
                        </h3>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                          {phase.objective}
                        </p>
                      </div>
                      <div className="text-left sm:text-right shrink-0">
                        <p className="font-mono text-xs font-medium tabular-nums text-slate-900 dark:text-slate-100">
                          {phase.timeframe}
                        </p>
                        <p className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                          {doneCount} / {phase.milestones.length} done
                        </p>
                      </div>
                    </div>

                    {visibleMilestones.length === 0 ? (
                      <p className="px-6 py-4 text-xs text-slate-500 dark:text-slate-400">
                        No milestones match the selected filter in this phase.
                      </p>
                    ) : (
                      <ul className="divide-y divide-slate-200 dark:divide-slate-800">
                        {visibleMilestones.map((ms) => (
                          <li
                            key={ms.id}
                            className="flex items-start justify-between gap-4 px-6 py-4 transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                          >
                            <div className="flex items-start gap-3">
                              <button
                                type="button"
                                onClick={() => onToggleMilestone(ms.id)}
                                aria-label={`Toggle milestone ${ms.title}`}
                                className="mt-0.5 text-slate-400 transition-colors hover:text-blue-700 dark:text-slate-500 dark:hover:text-blue-400"
                              >
                                {ms.completed ? (
                                  <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-500" />
                                ) : (
                                  <Circle className="h-5 w-5" />
                                )}
                              </button>
                              <div>
                                <p
                                  className={`text-sm font-medium ${
                                    ms.completed
                                      ? 'line-through text-slate-400 dark:text-slate-500'
                                      : 'text-slate-900 dark:text-slate-100'
                                  }`}
                                >
                                  {ms.title}
                                </p>
                                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                  Deliverable: {ms.deliverable}
                                </p>
                              </div>
                            </div>
                            <div className="text-right shrink-0">
                              <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
                                {ms.category}
                              </p>
                              <p className="mt-0.5 font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                                {ms.estimatedHours}h est.
                              </p>
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Add Custom Milestone */}
            <form
              onSubmit={handleAddMilestone}
              className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900"
            >
              <select
                value={newMilestonePhase}
                onChange={(e) => setNewMilestonePhase(Number(e.target.value))}
                aria-label="Target phase"
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                {roadmap.phases.map((p, idx) => (
                  <option key={p.phaseTitle} value={idx}>
                    Phase {idx + 1}
                  </option>
                ))}
              </select>
              <input
                type="text"
                placeholder="Add a custom milestone to your roadmap..."
                value={newMilestoneTitle}
                onChange={(e) => setNewMilestoneTitle(e.target.value)}
                className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-100 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
              >
                <Plus className="h-4 w-4" />
                <span>Add Milestone</span>
              </button>
            </form>
          </section>
        </>
      )}
    </div>
  );
};
