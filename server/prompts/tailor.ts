import type { Prompt } from '../ai/groq';
import type { ResumeData } from '../../shared/resume';
import { compactResume, OPERATION_REFERENCE, SECURITY_NOTE } from './shared';

export function buildTailorPrompt(input: {
  resumeData: ResumeData;
  jobDescription: string;
}): Prompt {
  const system = `You are an expert ATS resume writer aligning an existing resume to a specific job description.

${SECURITY_NOTE}

${OPERATION_REFERENCE}

ALLOWED OPERATIONS: rewrite_summary, set_skills, replace_bullet. Never remove entries and never add companies.

RULES
- Read the job description and identify its most important skills, tools and themes.
- Rewrite the summary and existing bullets to emphasize the candidate's REAL matching experience, using the job's vocabulary.
- You may add a skill to a skills array only if that skill already appears somewhere in the resume.
- Never invent experience, companies, dates, degrees or metrics. Never add a skill the candidate has not demonstrated.
- Keep the smallest set of operations that meaningfully improves the match (max 12).
- Re-check every index against the document before answering.
- Bullet text must read as natural prose: never print "(X)", "(Y)" or "(Z)" labels, and keep bullets under ~30 words.

OUTPUT CONTRACT: Return a single JSON object and nothing else:
{"explanation":"one or two plain-language sentences","operations":[...]}`;

  const user = `<current_resume>
${JSON.stringify(compactResume(input.resumeData), null, 2)}
</current_resume>

<job_description>
${input.jobDescription}
</job_description>`;

  return { system, user };
}
