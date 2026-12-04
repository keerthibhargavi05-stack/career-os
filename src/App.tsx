import { useEffect, useState } from 'react';
import { Menu } from 'lucide-react';
import { Sidebar } from './components/Sidebar';
import { ProfileModal } from './components/ProfileModal';
import { OverviewView } from './components/OverviewView';
import { RoadmapView } from './components/RoadmapView';
import { ResumeLabView } from './components/ResumeLabView';
import { InterviewStudioView } from './components/InterviewStudioView';
import { OpportunitiesView } from './components/OpportunitiesView';
import {
  INITIAL_WORKSPACE_STATE,
  loadWorkspaceState,
  saveWorkspaceState,
} from './store/careerStore';
import {
  CareerProfile,
  CareerRoadmap,
  CareerWorkspaceState,
  InterviewSessionRecord,
  NavSection,
  Opportunity,
  OpportunityStage,
  ResumeAnalysis,
  RoadmapMilestone,
  StudyLogEntry,
} from './types';

const SECTION_TITLES: Record<NavSection, string> = {
  overview: 'Growth Hub',
  roadmap: 'Skill Roadmap',
  resume: 'Resume Lab',
  interview: 'Interview Studio',
  opportunities: 'Opportunities',
};

export default function App() {
  const [state, setState] = useState<CareerWorkspaceState>(() => loadWorkspaceState());
  const [activeSection, setActiveSection] = useState<NavSection>('overview');
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem('careergrow_theme') === 'dark';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    saveWorkspaceState(state);
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      localStorage.setItem('careergrow_theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('careergrow_theme', 'light');
    }
  }, [isDark]);

  const handleSaveProfile = (profile: CareerProfile) => {
    setState((prev) => ({ ...prev, profile }));
  };

  const handleToggleMilestone = (milestoneId: string) => {
    setState((prev) => {
      if (!prev.roadmap) return prev;
      return {
        ...prev,
        roadmap: {
          ...prev.roadmap,
          phases: prev.roadmap.phases.map((phase) => ({
            ...phase,
            milestones: phase.milestones.map((m) =>
              m.id === milestoneId ? { ...m, completed: !m.completed } : m
            ),
          })),
        },
      };
    });
  };

  const handleAddCustomMilestone = (phaseIndex: number, milestone: RoadmapMilestone) => {
    setState((prev) => {
      if (!prev.roadmap) return prev;
      return {
        ...prev,
        roadmap: {
          ...prev.roadmap,
          phases: prev.roadmap.phases.map((phase, idx) =>
            idx === phaseIndex
              ? { ...phase, milestones: [...phase.milestones, milestone] }
              : phase
          ),
        },
      };
    });
  };

  const handleUpdateRoadmap = (roadmap: CareerRoadmap) => {
    setState((prev) => ({ ...prev, roadmap }));
  };

  const handleUpdateResumeInput = (bullets: string, jobDescription: string) => {
    setState((prev) => ({
      ...prev,
      resumeInput: { bullets, jobDescription },
    }));
  };

  const handleUpdateResumeAnalysis = (resumeAnalysis: ResumeAnalysis) => {
    setState((prev) => ({ ...prev, resumeAnalysis }));
  };

  const handleAddStudyLog = (entry: Omit<StudyLogEntry, 'id'>) => {
    setState((prev) => ({
      ...prev,
      studyLogs: [{ ...entry, id: `log-${Date.now()}` }, ...prev.studyLogs],
    }));
  };

  const handleDeleteStudyLog = (id: string) => {
    setState((prev) => ({
      ...prev,
      studyLogs: prev.studyLogs.filter((l) => l.id !== id),
    }));
  };

  const handleSaveInterviewRecord = (record: InterviewSessionRecord) => {
    setState((prev) => ({
      ...prev,
      interviewHistory: [record, ...prev.interviewHistory],
    }));
  };

  const handleAddOpportunity = (opp: Omit<Opportunity, 'id'>) => {
    setState((prev) => ({
      ...prev,
      opportunities: [{ ...opp, id: `opp-${Date.now()}` }, ...prev.opportunities],
    }));
  };

  const handleUpdateOpportunityStage = (id: string, stage: OpportunityStage) => {
    setState((prev) => ({
      ...prev,
      opportunities: prev.opportunities.map((o) =>
        o.id === id ? { ...o, stage } : o
      ),
    }));
  };

  const handleDeleteOpportunity = (id: string) => {
    setState((prev) => ({
      ...prev,
      opportunities: prev.opportunities.filter((o) => o.id !== id),
    }));
  };

  const handleResetWorkspace = () => {
    setState(INITIAL_WORKSPACE_STATE);
  };

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        profile={state.profile}
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
        onOpenProfile={() => setProfileModalOpen(true)}
        onResetWorkspace={handleResetWorkspace}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar Contract: Breadcrumb — Nav Context — Single Primary Action */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-8 border-b border-slate-200 bg-white/95 px-6 backdrop-blur-xs dark:border-slate-800 dark:bg-slate-900/95">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 lg:hidden dark:border-slate-700 dark:text-slate-300"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="font-medium text-slate-500 whitespace-nowrap dark:text-slate-400">
                CareerGrow AI
              </span>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                /
              </span>
              <span className="truncate font-semibold text-slate-900 dark:text-slate-100">
                {SECTION_TITLES[activeSection]}
              </span>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-400">
            {(['overview', 'roadmap', 'resume', 'interview', 'opportunities'] as NavSection[]).map(
              (section) => (
                <button
                  key={section}
                  type="button"
                  onClick={() => setActiveSection(section)}
                  className={`transition-colors whitespace-nowrap shrink-0 hover:text-slate-900 dark:hover:text-slate-100 ${
                    activeSection === section
                      ? 'text-blue-700 underline underline-offset-8 decoration-2 dark:text-blue-400'
                      : ''
                  }`}
                >
                  {SECTION_TITLES[section]}
                </button>
              )
            )}
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setProfileModalOpen(true)}
              className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0 focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:outline-none dark:bg-blue-700 dark:hover:bg-blue-800"
            >
              Calibrate Profile
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1240px] flex-1 p-6 lg:p-8">
          {activeSection === 'overview' && (
            <OverviewView
              state={state}
              onNavigate={setActiveSection}
              onToggleMilestone={handleToggleMilestone}
              onAddStudyLog={handleAddStudyLog}
              onDeleteStudyLog={handleDeleteStudyLog}
            />
          )}
          {activeSection === 'roadmap' && (
            <RoadmapView
              profile={state.profile}
              roadmap={state.roadmap}
              onUpdateRoadmap={handleUpdateRoadmap}
              onToggleMilestone={handleToggleMilestone}
              onAddCustomMilestone={handleAddCustomMilestone}
            />
          )}
          {activeSection === 'resume' && (
            <ResumeLabView
              profile={state.profile}
              bullets={state.resumeInput.bullets}
              jobDescription={state.resumeInput.jobDescription}
              analysis={state.resumeAnalysis}
              onUpdateInput={handleUpdateResumeInput}
              onUpdateAnalysis={handleUpdateResumeAnalysis}
            />
          )}
          {activeSection === 'interview' && (
            <InterviewStudioView
              profile={state.profile}
              interviewHistory={state.interviewHistory}
              onSaveSessionRecord={handleSaveInterviewRecord}
            />
          )}
          {activeSection === 'opportunities' && (
            <OpportunitiesView
              profile={state.profile}
              opportunities={state.opportunities}
              onAddOpportunity={handleAddOpportunity}
              onUpdateStage={handleUpdateOpportunityStage}
              onDeleteOpportunity={handleDeleteOpportunity}
            />
          )}
        </main>
      </div>

      <ProfileModal
        profile={state.profile}
        isOpen={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        onSave={handleSaveProfile}
      />
    </div>
  );
}
