import type { ResumeData } from '../../shared/resume';

/**
 * Deterministic grounding checks: catches metrics and companies that the
 * model invented instead of taking from the source material.
 */

export interface GroundingSource {
  /** Everything the user actually provided (resume text, answers, extracted facts). */
  text: string;
  /** Companies found in the source. Empty = skip the company check. */
  companies?: string[];
}

/**
 * Pulls metric-looking numbers out of text ("40%", "$1.2M", "10x", "250").
 * Both the source and the generated text go through this, so matching is fair.
 */
export function metricNumbers(text: string): string[] {
  const found: string[] = [];
  const pattern = /(\d[\d,.]*)\s*(%|x|X|M|K|B|bn|mm|\+)?/g;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text || ''))) {
    const value = match[1].replace(/,/g, '').replace(/\.$/, '');
    if (value.length >= 2 || match[2]) found.push(value);
  }

  return found;
}

const normalizeCompany = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\b(inc|llc|ltd|corp|corporation|company|co|plc|gmbh|group)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const companyMatches = (a: string, b: string): boolean => {
  const left = normalizeCompany(a);
  const right = normalizeCompany(b);
  if (!left || !right) return false;
  if (left === right) return true;
  if (left.length < 3 || right.length < 3) return false;
  return left.includes(right) || right.includes(left);
};

/** Returns human-readable problems; empty means the document is grounded. */
export function groundingIssues(data: ResumeData, source: GroundingSource): string[] {
  const issues: string[] = [];
  const knownNumbers = new Set(metricNumbers(source.text));
  const knownCompanies = (source.companies ?? []).filter(Boolean);

  (data.workExperience ?? []).forEach((work, workIndex) => {
    if (
      work.company &&
      knownCompanies.length > 0 &&
      !knownCompanies.some((company) => companyMatches(work.company, company))
    ) {
      issues.push(
        `workExperience[${workIndex}].company "${work.company}" does not appear in the source. ` +
          'Use only companies from the provided facts.'
      );
    }

    (work.bullets ?? []).forEach((bullet, bulletIndex) => {
      const unsourced = metricNumbers(bullet).filter((number) => !knownNumbers.has(number));
      if (unsourced.length > 0) {
        issues.push(
          `workExperience[${workIndex}].bullets[${bulletIndex}] uses numbers that are not in the source ` +
            `(${unsourced.join(', ')}). Remove them or use only the provided metrics.`
        );
      }
    });
  });

  const summaryNumbers = metricNumbers(data.professionalSummary).filter(
    (number) => !knownNumbers.has(number)
  );
  if (summaryNumbers.length > 0) {
    issues.push(
      `professionalSummary uses numbers that are not in the source (${summaryNumbers.join(', ')}).`
    );
  }

  return issues;
}
