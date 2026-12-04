import React, { useState } from 'react';
import { Check, Copy, Loader2, Mail, Plus, Search, Trash2, X } from 'lucide-react';
import { CareerProfile, Opportunity, OpportunityStage } from '../types';

interface OpportunitiesViewProps {
  profile: CareerProfile;
  opportunities: Opportunity[];
  onAddOpportunity: (opp: Omit<Opportunity, 'id'>) => void;
  onUpdateStage: (id: string, stage: OpportunityStage) => void;
  onDeleteOpportunity: (id: string) => void;
}

const STAGES: OpportunityStage[] = [
  'Researching',
  'Applied',
  'Interviewing',
  'Offer',
  'Archived',
];

export const OpportunitiesView: React.FC<OpportunitiesViewProps> = ({
  profile,
  opportunities,
  onAddOpportunity,
  onUpdateStage,
  onDeleteOpportunity,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [stageFilter, setStageFilter] = useState<'All' | OpportunityStage>('All');
  const [showAddForm, setShowAddForm] = useState(false);

  const [company, setCompany] = useState('');
  const [role, setRole] = useState(profile.targetRole);
  const [location, setLocation] = useState('Remote / Hybrid');
  const [compensationRange, setCompensationRange] = useState('');
  const [stage, setStage] = useState<OpportunityStage>('Researching');
  const [nextAction, setNextAction] = useState('');
  const [nextActionDate, setNextActionDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [notes, setNotes] = useState('');

  // AI Outreach Drawer State
  const [selectedOpp, setSelectedOpp] = useState<Opportunity | null>(null);
  const [outreachTone, setOutreachTone] = useState('Concise & Peer-to-Peer');
  const [outreachLoading, setOutreachLoading] = useState(false);
  const [outreachError, setOutreachError] = useState<string | null>(null);
  const [outreachResult, setOutreachResult] = useState<{
    subjectLine: string;
    outreachMessage: string;
    talkingPoints: string[];
  } | null>(null);
  const [copiedOutreach, setCopiedOutreach] = useState(false);

  const filtered = opportunities.filter((item) => {
    const matchesStage = stageFilter === 'All' || item.stage === stageFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      item.company.toLowerCase().includes(q) ||
      item.role.toLowerCase().includes(q) ||
      item.notes.toLowerCase().includes(q);
    return matchesStage && matchesQuery;
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!company.trim() || !role.trim()) return;
    onAddOpportunity({
      company: company.trim(),
      role: role.trim(),
      location: location.trim() || 'Remote',
      compensationRange: compensationRange.trim() || 'TBD',
      stage,
      nextAction: nextAction.trim() || 'Initial outreach',
      nextActionDate,
      notes: notes.trim(),
    });
    setCompany('');
    setCompensationRange('');
    setNextAction('');
    setNotes('');
    setShowAddForm(false);
  };

  const handleGenerateOutreach = async (opp: Opportunity, toneOverride?: string) => {
    setSelectedOpp(opp);
    setOutreachLoading(true);
    setOutreachError(null);
    setOutreachResult(null);
    try {
      const response = await fetch('/api/ai/outreach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          company: opp.company,
          role: opp.role,
          notes: opp.notes,
          currentRole: profile.currentRole,
          skillsSummary: profile.skillsSummary,
          tone: toneOverride || outreachTone,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate outreach note.');
      }
      setOutreachResult(data);
    } catch (err) {
      setOutreachError(err instanceof Error ? err.message : 'Unable to draft outreach.');
    } finally {
      setOutreachLoading(false);
    }
  };

  const stageTextStyle = (s: OpportunityStage) => {
    switch (s) {
      case 'Offer':
      case 'Interviewing':
        return 'text-emerald-700 dark:text-emerald-400';
      case 'Applied':
        return 'text-blue-700 dark:text-blue-400';
      case 'Researching':
        return 'text-amber-700 dark:text-amber-400';
      default:
        return 'text-slate-500 dark:text-slate-400';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
              Opportunity & Outreach Pipeline
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Manage active applications, follow-up dates, and AI-crafted hiring manager outreach.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAddForm((prev) => !prev)}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-800 whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span>{showAddForm ? 'Close Form' : 'Add Opportunity'}</span>
          </button>
        </div>

        {showAddForm && (
          <form
            onSubmit={handleCreate}
            className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-200 pt-5 sm:grid-cols-2 lg:grid-cols-4 dark:border-slate-800"
          >
            <input
              type="text"
              required
              placeholder="Company name"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            <input
              type="text"
              required
              placeholder="Role title"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            <input
              type="text"
              placeholder="Location (e.g. Remote)"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            <input
              type="text"
              placeholder="Comp range (optional)"
              value={compensationRange}
              onChange={(e) => setCompensationRange(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            <select
              value={stage}
              onChange={(e) => setStage(e.target.value as OpportunityStage)}
              aria-label="Opportunity stage"
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              {STAGES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Next action step"
              value={nextAction}
              onChange={(e) => setNextAction(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            <input
              type="date"
              value={nextActionDate}
              onChange={(e) => setNextActionDate(e.target.value)}
              aria-label="Follow-up date"
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm tabular-nums text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            <button
              type="submit"
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 dark:bg-blue-700 dark:hover:bg-blue-800"
            >
              Save Role
            </button>
            <input
              type="text"
              placeholder="Fit notes or key context for outreach..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 sm:col-span-2 lg:col-span-4 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </form>
        )}

        {/* Filter & Search Toolbar */}
        <div className="mt-5 flex flex-col justify-between gap-3 border-t border-slate-200 pt-5 lg:flex-row lg:items-center dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-950">
            {(['All', ...STAGES] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStageFilter(s)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  stageFilter === s
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-100'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter company, role, or notes..."
              className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>
        </div>
      </section>

      {/* High-Density Pipeline Table */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        {filtered.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              No opportunities match your current filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setStageFilter('All');
                setSearchQuery('');
              }}
              className="mt-3 rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500 dark:border-slate-800 dark:bg-slate-950/50 dark:text-slate-400">
                  <th className="px-5 py-3">Company & Role</th>
                  <th className="px-5 py-3">Stage</th>
                  <th className="px-5 py-3">Next Action</th>
                  <th className="px-5 py-3">Follow-Up</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {filtered.map((opp) => (
                  <tr
                    key={opp.id}
                    className="transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-slate-900 dark:text-slate-100">
                        {opp.company} · {opp.role}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {opp.location} · {opp.compensationRange}
                      </p>
                    </td>
                    <td className="px-5 py-3.5">
                      <select
                        value={opp.stage}
                        onChange={(e) =>
                          onUpdateStage(opp.id, e.target.value as OpportunityStage)
                        }
                        aria-label={`Stage for ${opp.company}`}
                        className={`rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 ${stageTextStyle(
                          opp.stage
                        )}`}
                      >
                        {STAGES.map((s) => (
                          <option key={s} value={s} className="text-slate-900 dark:text-slate-100">
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-700 dark:text-slate-300">
                      {opp.nextAction}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                      {opp.nextActionDate}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleGenerateOutreach(opp)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                          <Mail className="h-3.5 w-3.5" />
                          <span>Draft Outreach</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteOpportunity(opp.id)}
                          aria-label={`Remove ${opp.company}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-red-600 dark:hover:bg-slate-800 dark:hover:text-red-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* AI Outreach Generator Panel */}
      {selectedOpp && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                Tailored Outreach Draft · {selectedOpp.company} ({selectedOpp.role})
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Calibrated to your profile and role context
              </p>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={outreachTone}
                onChange={(e) => {
                  setOutreachTone(e.target.value);
                  handleGenerateOutreach(selectedOpp, e.target.value);
                }}
                aria-label="Outreach tone"
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
              >
                <option>Concise & Peer-to-Peer</option>
                <option>Executive & Strategic</option>
                <option>Warm Referral Follow-Up</option>
              </select>
              <button
                type="button"
                onClick={() => setSelectedOpp(null)}
                aria-label="Close outreach draft"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {outreachLoading && (
            <div className="flex items-center gap-2 py-8 text-sm text-slate-500 dark:text-slate-400">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Drafting tailored outreach note...</span>
            </div>
          )}

          {outreachError && (
            <div
              role="alert"
              className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
            >
              {outreachError}
            </div>
          )}

          {!outreachLoading && outreachResult && (
            <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="space-y-3 lg:col-span-7">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Subject: {outreachResult.subjectLine}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(
                        `Subject: ${outreachResult.subjectLine}\n\n${outreachResult.outreachMessage}`
                      );
                      setCopiedOutreach(true);
                      setTimeout(() => setCopiedOutreach(false), 1800);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 hover:underline dark:text-blue-400"
                  >
                    {copiedOutreach ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy Note</span>
                      </>
                    )}
                  </button>
                </div>
                <p className="whitespace-pre-line rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
                  {outreachResult.outreachMessage}
                </p>
              </div>

              <div className="lg:col-span-5">
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Key Talking Points to Anchor Conversation
                </p>
                <ul className="mt-2.5 list-disc space-y-2 pl-4 text-sm text-slate-600 dark:text-slate-300">
                  {outreachResult.talkingPoints.map((tp, idx) => (
                    <li key={idx}>{tp}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
};
