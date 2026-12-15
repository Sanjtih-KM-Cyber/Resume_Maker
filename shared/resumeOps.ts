import { z } from 'zod';
import type { ResumeData, SkillCategories, WorkExperience } from './resume';

/**
 * Typed edit operations. The Copilot no longer returns a whole document -
 * it returns a list of these, which are validated and applied atomically.
 */

const index = z.number().int().nonnegative();

const newWorkSchema = z.object({
  company: z.string(),
  roleTitle: z.string(),
  dates: z.string(),
  location: z.string(),
  bullets: z.array(z.string()),
});

export const ResumeOperationSchema = z.discriminatedUnion('op', [
  z.object({
    op: z.literal('replace_bullet'),
    workIndex: index,
    bulletIndex: index,
    text: z.string(),
  }),
  z.object({
    op: z.literal('add_bullet'),
    workIndex: index,
    bulletIndex: index.optional(),
    text: z.string(),
  }),
  z.object({
    op: z.literal('remove_bullet'),
    workIndex: index,
    bulletIndex: index,
  }),
  z.object({
    op: z.literal('add_company'),
    workIndex: index.optional(),
    work: newWorkSchema,
  }),
  z.object({
    op: z.literal('remove_company'),
    workIndex: index,
  }),
  z.object({
    op: z.literal('reorder_work'),
    from: index,
    to: index,
  }),
  z.object({
    op: z.literal('set_page_break'),
    workIndex: index,
    value: z.boolean(),
  }),
  z.object({
    op: z.literal('rewrite_summary'),
    text: z.string(),
  }),
  z.object({
    op: z.literal('set_skills'),
    category: z.enum(['coreExpertise', 'technicalTools', 'methodologies']),
    values: z.array(z.string()),
  }),
  z.object({
    op: z.literal('set_contact'),
    field: z.enum([
      'fullName',
      'email',
      'phone',
      'location',
      'targetTitle',
      'linkedinUrl',
      'portfolioUrl',
    ]),
    value: z.string(),
  }),
  z.object({
    op: z.literal('set_education_page_break'),
    educationIndex: index,
    value: z.boolean(),
  }),
  z.object({
    op: z.literal('update_company'),
    workIndex: index,
    company: z.string().optional(),
    roleTitle: z.string().optional(),
    dates: z.string().optional(),
    location: z.string().optional(),
  }),
  z.object({
    op: z.literal('update_education'),
    educationIndex: index,
    institution: z.string().optional(),
    degree: z.string().optional(),
    graduationYear: z.string().optional(),
  }),
  z.object({
    op: z.literal('add_education'),
    educationIndex: index.optional(),
    education: z.object({
      institution: z.string(),
      degree: z.string(),
      graduationYear: z.string(),
    }),
  }),
  z.object({ op: z.literal('remove_education'), educationIndex: index }),
  z.object({ op: z.literal('set_certifications'), values: z.array(z.string()) }),
  z.object({ op: z.literal('set_languages'), values: z.array(z.string()) }),
  z.object({
    op: z.literal('set_projects'),
    values: z.array(z.object({ title: z.string(), description: z.string() })),
  }),
]);

export type ResumeOperation = z.infer<typeof ResumeOperationSchema>;

/** Operations that delete content and therefore need explicit confirmation. */
export const isDestructiveOperation = (operation: ResumeOperation): boolean =>
  operation.op === 'remove_company' ||
  operation.op === 'remove_bullet' ||
  operation.op === 'remove_education';

export class ResumeOperationError extends Error {
  readonly operationIndex: number;

  constructor(message: string, operationIndex: number) {
    super(`Operation ${operationIndex + 1}: ${message}`);
    this.name = 'ResumeOperationError';
    this.operationIndex = operationIndex;
  }
}

const workAt = (
  workExperience: WorkExperience[],
  workIndex: number,
  operationIndex: number
): WorkExperience => {
  const entry = workExperience[workIndex];
  if (!entry) {
    throw new ResumeOperationError(
      `workExperience[${workIndex}] does not exist (document has ${workExperience.length} entries).`,
      operationIndex
    );
  }
  return entry;
};

const bulletAt = (
  entry: WorkExperience,
  bulletIndex: number,
  operationIndex: number
): string => {
  const bullet = entry.bullets?.[bulletIndex];
  if (bullet === undefined) {
    throw new ResumeOperationError(
      `bullets[${bulletIndex}] does not exist for "${entry.company}" (it has ${entry.bullets?.length ?? 0}).`,
      operationIndex
    );
  }
  return bullet;
};

/**
 * Applies operations in order to a clone of the document. Throws
 * ResumeOperationError on the first invalid operation; nothing is partially
 * applied because the caller only receives a result on success.
 */
export function applyResumeOperations(
  data: ResumeData,
  operations: ResumeOperation[]
): ResumeData {
  const next: ResumeData = structuredClone(data);
  next.workExperience = next.workExperience ?? [];
  next.skills = next.skills ?? { coreExpertise: [], technicalTools: [], methodologies: [] };

  operations.forEach((operation, operationIndex) => {
    switch (operation.op) {
      case 'replace_bullet': {
        const entry = workAt(next.workExperience, operation.workIndex, operationIndex);
        bulletAt(entry, operation.bulletIndex, operationIndex);
        entry.bullets[operation.bulletIndex] = operation.text;
        break;
      }

      case 'add_bullet': {
        const entry = workAt(next.workExperience, operation.workIndex, operationIndex);
        entry.bullets = entry.bullets ?? [];
        const at = operation.bulletIndex ?? entry.bullets.length;
        if (at < 0 || at > entry.bullets.length) {
          throw new ResumeOperationError(
            `cannot insert a bullet at index ${at} (valid range 0-${entry.bullets.length}).`,
            operationIndex
          );
        }
        entry.bullets.splice(at, 0, operation.text);
        break;
      }

      case 'remove_bullet': {
        const entry = workAt(next.workExperience, operation.workIndex, operationIndex);
        bulletAt(entry, operation.bulletIndex, operationIndex);
        entry.bullets.splice(operation.bulletIndex, 1);
        break;
      }

      case 'add_company': {
        const at = operation.workIndex ?? 0;
        if (at < 0 || at > next.workExperience.length) {
          throw new ResumeOperationError(
            `cannot insert a company at index ${at} (valid range 0-${next.workExperience.length}).`,
            operationIndex
          );
        }
        next.workExperience.splice(at, 0, structuredClone(operation.work));
        break;
      }

      case 'remove_company': {
        workAt(next.workExperience, operation.workIndex, operationIndex);
        next.workExperience.splice(operation.workIndex, 1);
        break;
      }

      case 'reorder_work': {
        workAt(next.workExperience, operation.from, operationIndex);
        workAt(next.workExperience, operation.to, operationIndex);
        const [moved] = next.workExperience.splice(operation.from, 1);
        next.workExperience.splice(operation.to, 0, moved);
        break;
      }

      case 'set_page_break': {
        const entry = workAt(next.workExperience, operation.workIndex, operationIndex);
        entry.pageBreakBefore = operation.value;
        break;
      }

      case 'rewrite_summary': {
        next.professionalSummary = operation.text;
        break;
      }

      case 'set_skills': {
        next.skills[operation.category] = operation.values;
        break;
      }

      case 'set_contact': {
        if (operation.field === 'linkedinUrl' || operation.field === 'portfolioUrl') {
          next[operation.field] = operation.value;
        } else {
          next.contactInfo[operation.field] = operation.value;
        }
        break;
      }

      case 'set_education_page_break': {
        const education = next.education?.[operation.educationIndex];
        if (!education) {
          throw new ResumeOperationError(
            `education[${operation.educationIndex}] does not exist (document has ${next.education?.length ?? 0}).`,
            operationIndex
          );
        }
        education.pageBreakBefore = operation.value;
        break;
      }

      case 'update_company': {
        const entry = workAt(next.workExperience, operation.workIndex, operationIndex);
        if (operation.company !== undefined) entry.company = operation.company;
        if (operation.roleTitle !== undefined) entry.roleTitle = operation.roleTitle;
        if (operation.dates !== undefined) entry.dates = operation.dates;
        if (operation.location !== undefined) entry.location = operation.location;
        break;
      }

      case 'update_education': {
        const education = next.education?.[operation.educationIndex];
        if (!education) {
          throw new ResumeOperationError(
            `education[${operation.educationIndex}] does not exist.`,
            operationIndex
          );
        }
        if (operation.institution !== undefined) education.institution = operation.institution;
        if (operation.degree !== undefined) education.degree = operation.degree;
        if (operation.graduationYear !== undefined) education.graduationYear = operation.graduationYear;
        break;
      }

      case 'add_education': {
        next.education = next.education ?? [];
        const at = operation.educationIndex ?? 0;
        if (at < 0 || at > next.education.length) {
          throw new ResumeOperationError(
            `cannot insert education at index ${at} (valid range 0-${next.education.length}).`,
            operationIndex
          );
        }
        next.education.splice(at, 0, structuredClone(operation.education));
        break;
      }

      case 'remove_education': {
        const education = next.education?.[operation.educationIndex];
        if (!education) {
          throw new ResumeOperationError(
            `education[${operation.educationIndex}] does not exist.`,
            operationIndex
          );
        }
        next.education.splice(operation.educationIndex, 1);
        break;
      }

      case 'set_certifications':
        next.certifications = operation.values;
        break;

      case 'set_languages':
        next.languages = operation.values;
        break;

      case 'set_projects':
        next.projects = operation.values;
        break;

      default: {
        // Exhaustiveness guard: a new op must be handled here.
        const unreachable: never = operation;
        throw new ResumeOperationError(
          `unsupported operation ${JSON.stringify(unreachable)}.`,
          operationIndex
        );
      }
    }
  });

  return next;
}

export type SkillCategory = keyof SkillCategories;
