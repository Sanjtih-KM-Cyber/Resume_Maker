import type { Prompt } from '../ai/groq';
import type { ResumeData } from '../../shared/resume';
import { compactResume, OPERATION_REFERENCE, SECURITY_NOTE } from './shared';

interface RegenerateSectionInput {
  resumeData: ResumeData;
  section: { type: 'summary' } | { type: 'skills' } | { type: 'work'; workIndex: number };
  targetRole: string;
  instruction: string;
}

export function buildRegenerateSectionPrompt(input: RegenerateSectionInput): Prompt {
  const { section, resumeData } = input;

  const focus =
    section.type === 'summary'
      ? `<section_content>\n${resumeData.professionalSummary}\n</section_content>`
      : section.type === 'skills'
        ? `<section_content>\n${JSON.stringify(resumeData.skills, null, 2)}\n</section_content>`
        : `<section_content>\n${JSON.stringify(resumeData.workExperience[section.workIndex] ?? {}, null, 2)}\n</section_content>`;

  const allowed =
    section.type === 'summary'
      ? 'rewrite_summary'
      : section.type === 'skills'
        ? 'set_skills'
        : `operations whose workIndex is exactly ${section.workIndex} (replace_bullet, add_bullet, remove_bullet, set_page_break)`;

  const system = `You are an expert ATS resume writer. You improve exactly ONE section of a resume and leave everything else untouched.

${SECURITY_NOTE}

${OPERATION_REFERENCE}

RULES
- Return operations for the requested section only: ${allowed}.
- Never modify other sections, companies, or bullets.
- Never invent companies, dates, degrees, tools or metrics. Use only numbers that appear in the document.
- Improved achievement text should follow the Google X-Y-Z formula where applicable.
- Follow the user's instruction if given; otherwise improve clarity, specificity and ATS relevance for the target role.
- Return at most 8 operations.

OUTPUT CONTRACT: Return a single JSON object and nothing else:
{"explanation":"one or two plain-language sentences","operations":[...]}`;

  const user = `<target_role>\n${input.targetRole || 'Professional'}\n</target_role>

<instruction>
${input.instruction || 'Improve this section.'}
</instruction>

${focus}

<full_resume>
${JSON.stringify(compactResume(resumeData), null, 2)}
</full_resume>`;

  return { system, user };
}
