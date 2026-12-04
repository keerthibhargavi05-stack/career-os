import React, { useState } from 'react';
import { Check, Copy, Loader2, Sparkles } from 'lucide-react';
import { CareerProfile, ResumeAnalysis } from '../types';

interface ResumeLabViewProps {
  profile: CareerProfile;
  bullets: string;
  jobDescription: string;
  analysis: ResumeAnalysis | null;
  onUpdateInput: (bullets: string, jobDescription: string) => void;
  onUpdateAnalysis: (analysis: ResumeAnalysis) => void;
}

export const ResumeLabView: React.FC<ResumeLabViewProps> = ({
  profile,
  bullets,
  jobDescription,
  analysis,
  onUpdateInput,
  onUpdateAnalysis,
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bullets.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/ai/resume-tailor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentRole: profile.currentRole,
          targetRole: profile.targetRole,
          resumeContent: bullets,
          jobDescription,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to analyze resume.');
      }
      onUpdateAnalysis({
        generatedAt: new Date().toISOString().slice(0, 10),
        positioningHeadline: data.positioningHeadline,
        elevatorPitch: data.elevatorPitch,
        rewrittenBullets: data.rewrittenBullets || [],
        missingKeywords: data.missingKeywords || [],
        strategicFixes: data.strategicFixes || [],
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to analyze resume.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h1 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
          Resume & Narrative Positioning Lab
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Transform task-oriented bullets into measurable leadership and architecture impact aligned with{' '}
          <span className="font-medium text-slate-800 dark:text-slate-200">{profile.targetRole}</span> expectations.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        {/* Input Form */}
        <form
          onSubmit={handleAnalyze}
          className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900"
        >
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Current Resume Bullets or Experience Draft
            </span>
            <textarea
              rows={8}
              required
              value={bullets}
              onChange={(e) => onUpdateInput(e.target.value, jobDescription)}
              placeholder="Paste 3-6 experience bullet points..."
              className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Target Job Description or Hiring Criteria
            </span>
            <textarea
              rows={6}
              value={jobDescription}
              onChange={(e) => onUpdateInput(bullets, e.target.value)}
              placeholder="Paste the target role description or key competencies..."
              className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </label>

          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
            >
              {error}
            </div>
          )}

          <div className="flex items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={() => onUpdateInput('', '')}
              className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800"
            >
              Clear Inputs
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-800 disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Architecting Bullets...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>Elevate Positioning</span>
                </>
              )}
            </button>
          </div>
        </form>

        {/* AI Output Panel */}
        <div className="space-y-6 lg:col-span-7">
          {loading ? (
            <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <div className="h-5 w-1/2 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-20 w-full animate-pulse rounded bg-slate-100 dark:bg-slate-800/60" />
              <div className="h-32 w-full animate-pulse rounded bg-slate-100 dark:bg-slate-800/60" />
            </div>
          ) : !analysis ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                Ready for Resume Calibration
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">
                Review the preloaded sample or paste your own resume bullets and target role criteria, then select Elevate Positioning.
              </p>
            </div>
          ) : (
            <>
              {/* Positioning Headline & Pitch */}
              <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                    Executive Positioning
                  </h2>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy('pitch', `${analysis.positioningHeadline}\n\n${analysis.elevatorPitch}`)
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    {copiedId === 'pitch' ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy Summary</span>
                      </>
                    )}
                  </button>
                </div>
                <p className="mt-3 text-base font-medium text-slate-900 dark:text-slate-100">
                  {analysis.positioningHeadline}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {analysis.elevatorPitch}
                </p>
              </section>

              {/* Rewritten Bullets */}
              <section className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
                <div className="border-b border-slate-200 px-6 py-4 dark:border-slate-800">
                  <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                    Impact Bullet Upgrades
                  </h2>
                </div>
                <ul className="divide-y divide-slate-200 dark:divide-slate-800">
                  {analysis.rewrittenBullets.map((item, idx) => (
                    <li key={idx} className="space-y-3 p-6">
                      <div className="flex items-start justify-between gap-4">
                        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                          Framework: {item.impactFormula}
                        </p>
                        <button
                          type="button"
                          onClick={() => handleCopy(`bullet-${idx}`, item.improved)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline shrink-0 dark:text-blue-400"
                        >
                          {copiedId === `bullet-${idx}` ? (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                      <p className="text-xs text-slate-500 line-through dark:text-slate-500">
                        {item.original}
                      </p>
                      <p className="text-sm font-medium leading-relaxed text-slate-900 dark:text-slate-100">
                        {item.improved}
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        Why it works: {item.rationale}
                      </p>
                    </li>
                  ))}
                </ul>
              </section>

              {/* Keywords & Strategic Fixes */}
              <section className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
                <div className="border-b border-slate-200 px-6 py-4 dark:border-slate-800">
                  <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                    Signal Gaps & Keyword Alignment
                  </h2>
                </div>
                <div className="divide-y divide-slate-200 dark:divide-slate-800">
                  <div className="p-6">
                    <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Missing Domain Signals
                    </h3>
                    <ul className="mt-3 space-y-2.5">
                      {analysis.missingKeywords.map((kw, i) => (
                        <li key={i} className="text-sm text-slate-700 dark:text-slate-300">
                          <span className="font-medium text-slate-900 dark:text-slate-100">
                            {kw.keyword}:
                          </span>{' '}
                          <span className="text-slate-600 dark:text-slate-400">
                            {kw.contextSuggestion}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-6">
                    <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Strategic Adjustments
                    </h3>
                    <ul className="mt-3 list-disc space-y-1.5 pl-4 text-sm text-slate-600 dark:text-slate-300">
                      {analysis.strategicFixes.map((fix, i) => (
                        <li key={i}>{fix}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </section>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
