import React, { useState } from 'react';
import { CheckCircle2, Loader2, Play, RotateCcw, Send } from 'lucide-react';
import {
  CareerProfile,
  InterviewSessionRecord,
  InterviewTurn,
} from '../types';

interface InterviewStudioViewProps {
  profile: CareerProfile;
  interviewHistory: InterviewSessionRecord[];
  onSaveSessionRecord: (record: InterviewSessionRecord) => void;
}

const INTERVIEW_TRACKS = [
  'Behavioral & Leadership',
  'System & Architecture',
  'Product & Strategy',
  'Executive Stakeholder',
] as const;

export const InterviewStudioView: React.FC<InterviewStudioViewProps> = ({
  profile,
  interviewHistory,
  onSaveSessionRecord,
}) => {
  const [selectedTrack, setSelectedTrack] = useState<string>(INTERVIEW_TRACKS[0]);
  const [targetRole, setTargetRole] = useState(profile.targetRole);
  const [companyContext, setCompanyContext] = useState(profile.targetContext);
  const [turns, setTurns] = useState<InterviewTurn[]>([]);
  const [answerDraft, setAnswerDraft] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sessionSaved, setSessionSaved] = useState(false);

  const handleStartSession = async () => {
    setLoading(true);
    setError(null);
    setSessionSaved(false);
    setTurns([]);
    try {
      const response = await fetch('/api/ai/interview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'start',
          targetRole,
          companyContext,
          interviewType: selectedTrack,
          candidateSummary: `${profile.currentRole} (${profile.yearsExperience}). Skills: ${profile.skillsSummary}`,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to start interview session.');
      }

      setTurns([
        {
          id: `turn-${Date.now()}`,
          role: 'interviewer',
          text: `${data.interviewerIntro}\n\n${data.question}`,
          focusArea: data.focusArea,
          tip: data.tipBeforeAnswering,
        },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start interview.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitAnswer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!answerDraft.trim() || loading) return;

    const currentAnswer = answerDraft.trim();
    const candidateTurn: InterviewTurn = {
      id: `turn-cand-${Date.now()}`,
      role: 'candidate',
      text: currentAnswer,
    };

    const nextHistory = [...turns, candidateTurn];
    setTurns(nextHistory);
    setAnswerDraft('');
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/ai/interview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'answer',
          targetRole,
          companyContext,
          interviewType: selectedTrack,
          history: turns.map((t) => ({ role: t.role, text: t.text })),
          userAnswer: currentAnswer,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to evaluate response.');
      }

      const evaluatedTurns = nextHistory.map((t) =>
        t.id === candidateTurn.id
          ? {
              ...t,
              feedback: {
                rubric: data.rubric,
                strengths: data.strengths || [],
                improvements: data.improvements || [],
                upgradedSampleAnswer: data.upgradedSampleAnswer || '',
              },
            }
          : t
      );

      const nextInterviewerTurn: InterviewTurn = {
        id: `turn-int-${Date.now() + 1}`,
        role: 'interviewer',
        text: `${data.interviewerReaction}\n\n${data.nextQuestion}`,
        focusArea: data.nextFocusArea,
      };

      setTurns([...evaluatedTurns, nextInterviewerTurn]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to evaluate answer.');
    } finally {
      setLoading(false);
    }
  };

  const candidateTurnsWithFeedback = turns.filter(
    (t) => t.role === 'candidate' && t.feedback
  );

  const handleSaveSession = () => {
    if (candidateTurnsWithFeedback.length === 0 || sessionSaved) return;
    const totalAvg =
      candidateTurnsWithFeedback.reduce((acc, t) => {
        const r = t.feedback!.rubric;
        return acc + (r.clarity + r.impactEvidence + r.structure) / 3;
      }, 0) / candidateTurnsWithFeedback.length;

    onSaveSessionRecord({
      id: `int-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      targetRole,
      interviewType: selectedTrack,
      turnsCount: candidateTurnsWithFeedback.length,
      avgScore: Number(totalAvg.toFixed(1)),
    });
    setSessionSaved(true);
  };

  return (
    <div className="space-y-6">
      {/* Studio Configuration Header */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 lg:flex-row lg:items-center dark:border-slate-800">
          <div>
            <h1 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
              AI Mock Interview Studio
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Multi-turn calibrated interview practice with answer-by-answer rubric scoring and phrasing upgrades.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-950">
            {INTERVIEW_TRACKS.map((track) => (
              <button
                key={track}
                type="button"
                onClick={() => setSelectedTrack(track)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  selectedTrack === track
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-100'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                {track}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-12">
          <label className="block sm:col-span-4">
            <span className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Target Role
            </span>
            <input
              type="text"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </label>
          <label className="block sm:col-span-5">
            <span className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Company / Team Context
            </span>
            <input
              type="text"
              value={companyContext}
              onChange={(e) => setCompanyContext(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </label>
          <div className="flex items-end sm:col-span-3">
            <button
              type="button"
              onClick={handleStartSession}
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-800 disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              {loading && turns.length === 0 ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Starting...</span>
                </>
              ) : turns.length > 0 ? (
                <>
                  <RotateCcw className="h-4 w-4" />
                  <span>New Session</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" />
                  <span>Start Interview</span>
                </>
              )}
            </button>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
          >
            {error}
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        {/* Live Interview Transcript & Answer Input */}
        <section className="rounded-xl border border-slate-200 bg-white lg:col-span-8 dark:border-slate-800 dark:bg-slate-900">
          {turns.length === 0 ? (
            <div className="p-10 text-center">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                Configure your track and start a calibrated round
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">
                Your AI interviewer adapts questions to your target role, grades each answer on Clarity, Impact Evidence, and Structure, and probes deeper with realistic follow-ups.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {turns.map((turn) => (
                <div key={turn.id} className="p-6">
                  {turn.role === 'interviewer' ? (
                    <div>
                      <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        Interviewer{turn.focusArea ? ` · Focus: ${turn.focusArea}` : ''}
                      </p>
                      <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-900 dark:text-slate-100">
                        {turn.text}
                      </p>
                      {turn.tip && (
                        <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                          Coaching cue: {turn.tip}
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div>
                        <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
                          Your Response
                        </p>
                        <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                          {turn.text}
                        </p>
                      </div>

                      {turn.feedback && (
                        <div className="space-y-4 border-t border-slate-200 pt-4 dark:border-slate-800">
                          <div className="grid grid-cols-3 gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
                            <div>
                              <p className="text-xs text-slate-500 dark:text-slate-400">Clarity</p>
                              <p className="mt-1 font-mono text-base font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                                {turn.feedback.rubric.clarity} / 5
                              </p>
                            </div>
                            <div>
                              <p className="text-xs text-slate-500 dark:text-slate-400">
                                Impact Evidence
                              </p>
                              <p className="mt-1 font-mono text-base font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                                {turn.feedback.rubric.impactEvidence} / 5
                              </p>
                            </div>
                            <div>
                              <p className="text-xs text-slate-500 dark:text-slate-400">Structure</p>
                              <p className="mt-1 font-mono text-base font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                                {turn.feedback.rubric.structure} / 5
                              </p>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                              <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                                What Worked
                              </p>
                              <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                                {turn.feedback.strengths.map((s, i) => (
                                  <li key={i}>{s}</li>
                                ))}
                              </ul>
                            </div>
                            <div>
                              <p className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                                Refine Next Time
                              </p>
                              <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                                {turn.feedback.improvements.map((imp, i) => (
                                  <li key={i}>{imp}</li>
                                ))}
                              </ul>
                            </div>
                          </div>

                          <div>
                            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                              Elevated Phrasing Example
                            </p>
                            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                              {turn.feedback.upgradedSampleAnswer}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}

              {/* Answer Composer */}
              <form
                onSubmit={handleSubmitAnswer}
                className="bg-slate-50/70 p-6 dark:bg-slate-950/40"
              >
                <label className="block">
                  <span className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Your Answer (aim for structured context, ownership, trade-offs, and outcome)
                  </span>
                  <textarea
                    rows={4}
                    required
                    value={answerDraft}
                    onChange={(e) => setAnswerDraft(e.target.value)}
                    placeholder="Write how you would respond in the live interview..."
                    className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                </label>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  {candidateTurnsWithFeedback.length > 0 ? (
                    <button
                      type="button"
                      onClick={handleSaveSession}
                      disabled={sessionSaved}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      <span>
                        {sessionSaved ? 'Logged to History' : 'Save Round to History'}
                      </span>
                    </button>
                  ) : (
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      Submit at least 1 response to score and log this round.
                    </span>
                  )}

                  <button
                    type="submit"
                    disabled={loading || !answerDraft.trim()}
                    className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-800 disabled:opacity-60 whitespace-nowrap shrink-0"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Evaluating...</span>
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        <span>Submit Answer</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          )}
        </section>

        {/* Recent Practice Log */}
        <aside className="rounded-xl border border-slate-200 bg-white lg:col-span-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Practice Session Log
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Recorded interview rounds and rubric averages
            </p>
          </div>
          {interviewHistory.length === 0 ? (
            <p className="p-5 text-xs text-slate-500 dark:text-slate-400">
              No completed sessions saved yet.
            </p>
          ) : (
            <ul className="divide-y divide-slate-200 dark:divide-slate-800">
              {interviewHistory.map((item) => (
                <li key={item.id} className="px-5 py-4">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                      {item.interviewType}
                    </p>
                    <span className="font-mono text-xs font-semibold tabular-nums text-blue-700 dark:text-blue-400">
                      {item.avgScore} / 5
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {item.targetRole} · <span className="font-mono tabular-nums">{item.turnsCount}</span> answers ·{' '}
                    <span className="font-mono tabular-nums">{item.date}</span>
                  </p>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </div>
  );
};
