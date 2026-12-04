import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '2mb' }));

function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in environment secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function formatApiError(err: unknown): { status: number; message: string } {
  const error = err as { status?: number; message?: string };
  const rawMessage = error?.message || 'Unexpected error communicating with Gemini AI.';
  if (rawMessage.includes('API_KEY_INVALID') || rawMessage.includes('PERMISSION_DENIED') || error?.status === 403) {
    return {
      status: 403,
      message: 'API key is invalid or lacks permission. Please verify GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (rawMessage.includes('RESOURCE_EXHAUSTED') || error?.status === 429) {
    return {
      status: 429,
      message: 'API rate limit reached. Please wait a moment and try again.',
    };
  }
  if (rawMessage.includes('GEMINI_API_KEY is not configured')) {
    return { status: 500, message: rawMessage };
  }
  return { status: error?.status && error.status >= 400 ? error.status : 500, message: rawMessage };
}

app.post('/api/ai/roadmap', async (req, res) => {
  try {
    const {
      currentRole,
      targetRole,
      yearsExperience,
      currentSkills,
      targetContext,
      weeklyHours,
    } = req.body ?? {};

    if (!currentRole || !targetRole) {
      return res.status(400).json({ error: 'Both currentRole and targetRole are required.' });
    }

    const ai = getAiClient();
    const prompt = `Create a deeply practical, realistic career transition and growth roadmap.
Candidate Current Role: ${currentRole}
Years of Experience: ${yearsExperience || 'Not specified'}
Current Skills & Background: ${currentSkills || 'General domain experience'}
Target Role: ${targetRole}
Target Company / Context: ${targetContext || 'High-growth modern technology or product team'}
Weekly Study/Execution Budget: ${weeklyHours || 6} hours per week

Provide:
1. executiveDiagnosis: A candid 2-3 sentence strategic diagnosis of where the candidate has leverage and where the critical gap lies.
2. skillGaps: 4 to 6 concrete skill gaps ordered by priority ('High', 'Medium', 'Foundational').
3. phases: 3 sequential growth phases (e.g., Foundation & Core Gaps, Applied Proof & Portfolio, Market Positioning & Readiness) with realistic timeframes based on ${weeklyHours || 6} hrs/week. Each phase must have 3-4 actionable milestones with concrete deliverables and estimatedHours.
4. weeklyFocusRecommendation: A specific weekly cadence recommendation.`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction:
          'You are a principal career strategist and hiring bar advisor. Give concrete, non-generic, deliverable-driven career roadmaps tailored specifically to the candidate.',
        thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            executiveDiagnosis: { type: Type.STRING },
            weeklyFocusRecommendation: { type: Type.STRING },
            skillGaps: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  skill: { type: Type.STRING },
                  currentLevel: { type: Type.STRING },
                  targetLevel: { type: Type.STRING },
                  priority: { type: Type.STRING },
                  rationale: { type: Type.STRING },
                },
                required: ['skill', 'currentLevel', 'targetLevel', 'priority', 'rationale'],
              },
            },
            phases: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  phaseTitle: { type: Type.STRING },
                  timeframe: { type: Type.STRING },
                  objective: { type: Type.STRING },
                  milestones: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        id: { type: Type.STRING },
                        title: { type: Type.STRING },
                        deliverable: { type: Type.STRING },
                        estimatedHours: { type: Type.INTEGER },
                        category: { type: Type.STRING },
                      },
                      required: ['id', 'title', 'deliverable', 'estimatedHours', 'category'],
                    },
                  },
                },
                required: ['phaseTitle', 'timeframe', 'objective', 'milestones'],
              },
            },
          },
          required: ['executiveDiagnosis', 'weeklyFocusRecommendation', 'skillGaps', 'phases'],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    return res.json(parsed);
  } catch (err) {
    const { status, message } = formatApiError(err);
    return res.status(status).json({ error: message });
  }
});

app.post('/api/ai/resume-tailor', async (req, res) => {
  try {
    const { currentRole, targetRole, resumeContent, jobDescription } = req.body ?? {};
    if (!resumeContent || !targetRole) {
      return res.status(400).json({ error: 'resumeContent and targetRole are required.' });
    }

    const ai = getAiClient();
    const prompt = `Analyze and elevate the following resume material for the target role.
Candidate Current Role: ${currentRole || 'Not specified'}
Target Role: ${targetRole}

Candidate Resume / Experience Bullets:
${resumeContent}

Target Job Description / Expectations:
${jobDescription || 'Standard senior/target-level expectations for ' + targetRole}

Rewrite the experience bullets into high-impact, metric-oriented statements without inventing false numbers (use bracketed placeholders like [X%] only where the candidate should fill in their true metric, and sharpen scope/ownership/outcomes). Also craft a positioning headline, 2-sentence elevator pitch, missing keywords with context, and strategic fixes.`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction:
          'You are an executive resume architect and talent partner. Produce sharp, concise, credible positioning without buzzword fluff.',
        thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            positioningHeadline: { type: Type.STRING },
            elevatorPitch: { type: Type.STRING },
            rewrittenBullets: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  original: { type: Type.STRING },
                  improved: { type: Type.STRING },
                  impactFormula: { type: Type.STRING },
                  rationale: { type: Type.STRING },
                },
                required: ['original', 'improved', 'impactFormula', 'rationale'],
              },
            },
            missingKeywords: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  keyword: { type: Type.STRING },
                  contextSuggestion: { type: Type.STRING },
                },
                required: ['keyword', 'contextSuggestion'],
              },
            },
            strategicFixes: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: [
            'positioningHeadline',
            'elevatorPitch',
            'rewrittenBullets',
            'missingKeywords',
            'strategicFixes',
          ],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    return res.json(parsed);
  } catch (err) {
    const { status, message } = formatApiError(err);
    return res.status(status).json({ error: message });
  }
});

app.post('/api/ai/interview', async (req, res) => {
  try {
    const {
      action,
      targetRole,
      companyContext,
      interviewType,
      candidateSummary,
      history,
      userAnswer,
    } = req.body ?? {};

    if (!targetRole || !interviewType) {
      return res.status(400).json({ error: 'targetRole and interviewType are required.' });
    }

    const ai = getAiClient();

    if (action === 'start') {
      const prompt = `You are starting a realistic ${interviewType} mock interview for a ${targetRole} position (${companyContext || 'modern product-led organization'}).
Candidate Background: ${candidateSummary || 'Experienced practitioner aiming to level up.'}

Ask one crisp, calibrated, realistic opening question appropriate for ${interviewType}. Do not ask multiple unrelated questions at once.`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'You are a seasoned hiring manager conducting a focused, realistic interview. Keep your tone natural, sharp, and encouraging yet rigorous.',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              interviewerIntro: { type: Type.STRING },
              question: { type: Type.STRING },
              focusArea: { type: Type.STRING },
              tipBeforeAnswering: { type: Type.STRING },
            },
            required: ['interviewerIntro', 'question', 'focusArea', 'tipBeforeAnswering'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      return res.json(parsed);
    }

    if (!userAnswer) {
      return res.status(400).json({ error: 'userAnswer is required when evaluating an answer.' });
    }

    const transcript = Array.isArray(history)
      ? history
          .map((turn: { role: string; text: string }) => `${turn.role.toUpperCase()}: ${turn.text}`)
          .join('\n')
      : '';

    const prompt = `Evaluate the candidate's latest interview response and continue the ${interviewType} interview for ${targetRole} (${companyContext || 'modern product-led organization'}).

Conversation so far:
${transcript}

Candidate's latest answer:
${userAnswer}

Score honestly on a 1 to 5 integer rubric for:
- clarity (concise, well-organized, free of rambling)
- impactEvidence (specific ownership, metrics, trade-offs, outcomes)
- structure (STAR / architectural rigor / analytical framing)

Provide specific strengths, concrete improvements, a concise upgraded version of how they could phrase their answer, an interviewer reaction acknowledging their points, and the next calibrated follow-up or next-topic question.`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction:
          'You are an objective, high-bar interviewer and executive coach. Give honest, specific rubric feedback grounded strictly in what the candidate actually wrote.',
        thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            rubric: {
              type: Type.OBJECT,
              properties: {
                clarity: { type: Type.INTEGER },
                impactEvidence: { type: Type.INTEGER },
                structure: { type: Type.INTEGER },
              },
              required: ['clarity', 'impactEvidence', 'structure'],
            },
            strengths: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            improvements: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            upgradedSampleAnswer: { type: Type.STRING },
            interviewerReaction: { type: Type.STRING },
            nextQuestion: { type: Type.STRING },
            nextFocusArea: { type: Type.STRING },
          },
          required: [
            'rubric',
            'strengths',
            'improvements',
            'upgradedSampleAnswer',
            'interviewerReaction',
            'nextQuestion',
            'nextFocusArea',
          ],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    return res.json(parsed);
  } catch (err) {
    const { status, message } = formatApiError(err);
    return res.status(status).json({ error: message });
  }
});

app.post('/api/ai/outreach', async (req, res) => {
  try {
    const { company, role, notes, currentRole, skillsSummary, tone } = req.body ?? {};
    if (!company || !role) {
      return res.status(400).json({ error: 'company and role are required.' });
    }

    const ai = getAiClient();
    const prompt = `Draft a tailored, high-signal outreach note / hiring manager introduction.
Candidate Current Role: ${currentRole || 'Experienced Practitioner'}
Candidate Strengths: ${skillsSummary || 'Product execution, engineering craft, cross-functional leadership'}
Target Company: ${company}
Target Role: ${role}
Role Context / Notes: ${notes || 'Strong alignment with team mission'}
Tone: ${tone || 'Concise & Peer-to-Peer'}

Keep the outreach message under 140 words, authentic, free of generic flattery, and grounded in concrete value.`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction:
          'You write crisp, human, persuasive career outreach notes that hiring managers actually reply to.',
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            subjectLine: { type: Type.STRING },
            outreachMessage: { type: Type.STRING },
            talkingPoints: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: ['subjectLine', 'outreachMessage', 'talkingPoints'],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    return res.json(parsed);
  } catch (err) {
    const { status, message } = formatApiError(err);
    return res.status(status).json({ error: message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CareerGrow AI server running on http://localhost:${PORT}`);
  });
}

startServer();
