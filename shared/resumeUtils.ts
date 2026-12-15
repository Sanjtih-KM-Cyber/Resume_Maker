import type { ResumeData, SkillCategories, WorkExperience } from './resume';

/**
 * Deterministic resume helpers, shared by the client (live editor) and the
 * server (post-processing after generation).
 */

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

/**
 * Turns the end of a free-form date range into a sortable number (YYYYMM).
 * "Jan 2020 - Present" → newest. Unparseable → 0 (oldest).
 */
export function parseResumeDate(dateStr: string): number {
  if (!dateStr) return 0;
  if (/present|current|now/i.test(dateStr)) return Number.MAX_SAFE_INTEGER;

  const end = dateStr.split(/[-–—]/).pop()?.trim() || dateStr.trim();

  const monthYear = end.match(/([A-Za-z]{3,9})\s+(\d{4})/);
  if (monthYear) {
    const month = MONTHS.findIndex((m) => monthYear[1].toLowerCase().startsWith(m));
    return parseInt(monthYear[2], 10) * 100 + (month >= 0 ? month : 0);
  }

  const slash = end.match(/(\d{1,2})\/(\d{4})/);
  if (slash) return parseInt(slash[2], 10) * 100 + parseInt(slash[1], 10);

  const year = end.match(/(\d{4})/);
  if (year) return parseInt(year[1], 10) * 100;

  return 0;
}

/** Newest first. */
export function sortWorkByDate(work: WorkExperience[]): WorkExperience[] {
  return [...work].sort((a, b) => parseResumeDate(b.dates) - parseResumeDate(a.dates));
}

/** Trims, drops empties and case-insensitive duplicates, preserving order. */
export function dedupeStrings(values: string[] | undefined): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const raw of values ?? []) {
    const value = (raw ?? '').trim();
    if (!value) continue;
    const key = value.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(value);
  }
  return result;
}

export function dedupeSkills(skills: SkillCategories | undefined): SkillCategories {
  return {
    coreExpertise: dedupeStrings(skills?.coreExpertise),
    technicalTools: dedupeStrings(skills?.technicalTools),
    methodologies: dedupeStrings(skills?.methodologies),
  };
}

const VERB_SYNONYMS: Record<string, string[]> = {
  led: ['Directed', 'Spearheaded'],
  managed: ['Orchestrated', 'Directed'],
  developed: ['Engineered', 'Architected'],
  built: ['Engineered', 'Designed'],
  created: ['Designed', 'Launched'],
  improved: ['Optimized', 'Elevated'],
  increased: ['Scaled', 'Grew'],
  reduced: ['Streamlined', 'Cut'],
  implemented: ['Deployed', 'Rolled out'],
  designed: ['Architected', 'Shaped'],
  optimized: ['Streamlined', 'Refined'],
  spearheaded: ['Championed', 'Led'],
  architected: ['Designed', 'Engineered'],
  engineered: ['Built', 'Developed'],
  delivered: ['Shipped', 'Launched'],
  drove: ['Propelled', 'Catalyzed'],
  owned: ['Directed', 'Steered'],
  supported: ['Enabled', 'Facilitated'],
  collaborated: ['Partnered', 'Aligned'],
  analyzed: ['Assessed', 'Diagnosed'],
  automated: ['Streamlined', 'Scripted'],
};

/**
 * Ensures no action verb repeats within the same company's bullets.
 * Deterministic: replaces the repeated verb with the first unused synonym.
 */
export function diversifyVerbs(bullets: string[]): string[] {
  const used = new Set<string>();

  return bullets.map((bullet) => {
    const match = bullet.match(/^([A-Za-z]+)\b/);
    if (!match) return bullet;

    const verb = match[1];
    const key = verb.toLowerCase();

    if (!used.has(key)) {
      used.add(key);
      return bullet;
    }

    const replacement = (VERB_SYNONYMS[key] ?? []).find((s) => !used.has(s.toLowerCase()));
    if (!replacement) {
      used.add(key);
      return bullet;
    }

    used.add(replacement.toLowerCase());
    return replacement + bullet.slice(verb.length);
  });
}

const trimText = (value: string | undefined) => (value ?? '').trim();

/**
 * Final cleanup after generation: trims, drops empty entries, sorts by date,
 * dedupes skills, and diversifies verbs per company.
 */
export function normalizeResume(data: ResumeData): ResumeData {
  const workExperience = sortWorkByDate(
    (data.workExperience ?? [])
      .map((work) => ({
        ...work,
        company: trimText(work.company),
        roleTitle: trimText(work.roleTitle),
        dates: trimText(work.dates),
        location: trimText(work.location),
        bullets: (work.bullets ?? []).map((b) => b.trim()).filter(Boolean),
      }))
      .filter((work) => work.company || work.roleTitle || work.bullets.length > 0)
      .map((work) => ({ ...work, bullets: diversifyVerbs(work.bullets) }))
  );

  return {
    ...data,
    contactInfo: {
      fullName: trimText(data.contactInfo?.fullName),
      email: trimText(data.contactInfo?.email),
      phone: trimText(data.contactInfo?.phone),
      location: trimText(data.contactInfo?.location),
      targetTitle: trimText(data.contactInfo?.targetTitle),
    },
    professionalSummary: trimText(data.professionalSummary),
    workExperience,
    skills: dedupeSkills(data.skills),
    education: (data.education ?? [])
      .map((edu) => ({
        institution: trimText(edu.institution),
        degree: trimText(edu.degree),
        graduationYear: trimText(edu.graduationYear),
      }))
      .filter((edu) => edu.institution || edu.degree),
    certifications: dedupeStrings(data.certifications),
    languages: dedupeStrings(data.languages),
  };
}

/**
 * Removes the lowest-value bullet (oldest company first, last bullet first).
 * Returns null when there is nothing left to trim.
 */
export function trimOneBullet(data: ResumeData): ResumeData | null {
  if (!data.workExperience?.length) return null;

  const oldestFirst = data.workExperience
    .map((work, index) => ({ index, rank: parseResumeDate(work.dates) }))
    .sort((a, b) => a.rank - b.rank);

  for (const { index } of oldestFirst) {
    if ((data.workExperience[index].bullets ?? []).length > 0) {
      const next = structuredClone(data);
      next.workExperience[index].bullets = next.workExperience[index].bullets.slice(0, -1);
      return next;
    }
  }

  return null;
}
