export type NavSection =
  | 'overview'
  | 'roadmap'
  | 'resume'
  | 'interview'
  | 'opportunities';

export interface CareerProfile {
  fullName: string;
  currentRole: string;
  targetRole: string;
  yearsExperience: string;
  targetContext: string;
  weeklyHours: number;
  skillsSummary: string;
  careerThesis: string;
}

export interface SkillGap {
  skill: string;
  currentLevel: string;
  targetLevel: string;
  priority: 'High' | 'Medium' | 'Foundational' | string;
  rationale: string;
}

export interface RoadmapMilestone {
  id: string;
  title: string;
  deliverable: string;
  estimatedHours: number;
  category: string;
  completed: boolean;
}

export interface RoadmapPhase {
  phaseTitle: string;
  timeframe: string;
  objective: string;
  milestones: RoadmapMilestone[];
}

export interface CareerRoadmap {
  generatedAt: string;
  targetRole: string;
  executiveDiagnosis: string;
  weeklyFocusRecommendation: string;
  skillGaps: SkillGap[];
  phases: RoadmapPhase[];
}

export interface ResumeRewriteBullet {
  original: string;
  improved: string;
  impactFormula: string;
  rationale: string;
}

export interface ResumeKeyword {
  keyword: string;
  contextSuggestion: string;
}

export interface ResumeAnalysis {
  generatedAt: string;
  positioningHeadline: string;
  elevatorPitch: string;
  rewrittenBullets: ResumeRewriteBullet[];
  missingKeywords: ResumeKeyword[];
  strategicFixes: string[];
}

export type OpportunityStage =
  | 'Researching'
  | 'Applied'
  | 'Interviewing'
  | 'Offer'
  | 'Archived';

export interface Opportunity {
  id: string;
  company: string;
  role: string;
  location: string;
  compensationRange: string;
  stage: OpportunityStage;
  nextAction: string;
  nextActionDate: string;
  notes: string;
}

export interface StudyLogEntry {
  id: string;
  date: string;
  topic: string;
  hours: number;
  outcome: string;
}

export interface InterviewRubric {
  clarity: number;
  impactEvidence: number;
  structure: number;
}

export interface InterviewTurn {
  id: string;
  role: 'interviewer' | 'candidate';
  text: string;
  focusArea?: string;
  tip?: string;
  feedback?: {
    rubric: InterviewRubric;
    strengths: string[];
    improvements: string[];
    upgradedSampleAnswer: string;
  };
}

export interface InterviewSessionRecord {
  id: string;
  date: string;
  targetRole: string;
  interviewType: string;
  turnsCount: number;
  avgScore: number;
}

export interface CareerWorkspaceState {
  profile: CareerProfile;
  roadmap: CareerRoadmap | null;
  resumeInput: {
    bullets: string;
    jobDescription: string;
  };
  resumeAnalysis: ResumeAnalysis | null;
  opportunities: Opportunity[];
  studyLogs: StudyLogEntry[];
  interviewHistory: InterviewSessionRecord[];
}
