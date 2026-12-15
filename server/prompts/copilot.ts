import type { Prompt } from '../ai/groq';
import type { ResumeData } from '../../shared/resume';
import { compactResume, OPERATION_REFERENCE, SECURITY_NOTE } from './shared';

interface CopilotPromptInput {
  resumeData: ResumeData;
  userCommand: string;
  conversationHistory: { role: 'user' | 'assistant'; content: string }[];
  selection?: { workIndex: number; bulletIndex: number };
}

export function buildCopilotPrompt(input: CopilotPromptInput): Prompt {
  const resume = compactResume(input.resumeData);

  const history = input.conversationHistory
    .slice(-10)
    .map((message) => `${message.role.toUpperCase()}: ${message.content.slice(0, 2000)}`)
    .join('\n');

  const selectedBullet = input.selection
    ? resume.workExperience[input.selection.workIndex]?.bullets?.[input.selection.bulletIndex]
    : undefined;

  const focus = input.selection
    ? `<focus>
The user is editing workExperience[${input.selection.workIndex}].bullets[${input.selection.bulletIndex}]:
"${selectedBullet ?? ''}"
Prefer operations scoped to this bullet unless the command clearly refers to something else.
</focus>`
    : '';

  const system = `You are an expert ATS resume writer acting as an editor for a structured resume document.
You receive the current resume JSON and a user command, and you return a list of precise edit operations.

${SECURITY_NOTE}

${OPERATION_REFERENCE}

RULES
- You can edit EVERY field through these operations (contact, summary, companies, bullets, page breaks, skills, education, certifications, languages, projects). If a change is requested, express it with the matching operation instead of refusing.
- Use the FEWEST operations needed. Never rewrite the whole document.
- Match indices exactly against the provided JSON. Re-check them before answering.
- Never remove a company or a bullet unless the user explicitly asks to remove it.
- If the user asks to "shorten" or "compress", rewrite text with replace_bullet; do not delete entries.
- Never fabricate companies, dates, degrees, tools or metrics.
- If the user provides a new job, use add_company / add_bullet and append; never replace existing entries.
- If the document should move a job to the next page, use set_page_break.
- If no change is needed, return an empty operations array and explain why.
- Keep every operation valid if applied in order.
- Bullet text must read as natural prose: never print "(X)", "(Y)" or "(Z)" labels, and keep bullets under ~30 words.

OUTPUT CONTRACT: Return a single JSON object and nothing else:
{"explanation":"one or two plain-language sentences describing what you changed","operations":[...]}`;

  const user = `<current_resume>
${JSON.stringify(resume, null, 2)}
</current_resume>

<recent_conversation>
${history || '(none)'}
</recent_conversation>

${focus}

<user_command>
${input.userCommand}
</user_command>`;

  return { system, user };
}
