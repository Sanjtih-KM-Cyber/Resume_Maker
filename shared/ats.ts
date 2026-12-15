import type { ResumeData } from './resume';

/**
 * Deterministic ATS audit. No AI: the same document always gets the same
 * score, which makes it testable and trustworthy to show in the UI.
 */

export interface AtsCategory {
  id: string;
  label: string;
  score: number;
  max: number;
  suggestions: string[];
}

export interface AtsReport {
  /** 0-100, normalized over the categories that could be evaluated. */
  score: number;
  categories: AtsCategory[];
  matchedKeywords: string[];
  missingKeywords: string[];
  keywordMatchAvailable: boolean;
}

const STOPWORDS = new Set(
  `a an the and or but if then than that this these those to of in on at by for with from as is are was were be been being
  have has had do does did will would can could should may might must you your we our they their it its he she his her them us
  i me my not no yes so such into over under about across per via using use used strong experience years year work working team
  teams role job candidate ability skills skill knowledge including etc plus well also more most other new all any each both
  some own same just only very up out off again further once here there when where why how what which who whom while during
  within without through between against upon among looking need needs required require requirements responsible responsibilities
  join help someone something opportunity position applicant apply want wants`.split(/\s+/)
);

const tokenize = (text: string): string[] =>
  (text.toLowerCase().match(/[a-z][a-z0-9+#.]{1,}/g) ?? [])
    // "Kubernetes." at the end of a sentence is the same skill as "Kubernetes".
    .map((token) => token.replace(/^\.+|\.+$/g, ''))
    .filter((token) => token.length >= 2 && !STOPWORDS.has(token));

/** Top keywords from a job description, most frequent first. */
export function extractKeywords(jobDescription: string, limit = 20): string[] {
  const counts = new Map<string, number>();
  for (const token of tokenize(jobDescription)) {
    counts.set(token, (counts.get(token) ?? 0) + 1);
  }

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([token]) => token);
}

export function resumeToPlainText(data: ResumeData): string {
  const parts: string[] = [
    data.contactInfo?.fullName,
    data.contactInfo?.targetTitle,
    data.contactInfo?.email,
    data.contactInfo?.phone,
    data.contactInfo?.location,
    data.professionalSummary,
    ...(data.skills?.coreExpertise ?? []),
    ...(data.skills?.technicalTools ?? []),
    ...(data.skills?.methodologies ?? []),
  ];

  for (const work of data.workExperience ?? []) {
    parts.push(work.company, work.roleTitle, work.dates, work.location, ...(work.bullets ?? []));
  }
  for (const education of data.education ?? []) {
    parts.push(education.institution, education.degree, education.graduationYear);
  }
  for (const project of data.projects ?? []) parts.push(project.title, project.description);
  for (const certification of data.certifications ?? []) parts.push(certification);
  for (const language of data.languages ?? []) parts.push(language);

  return parts.filter(Boolean).join('\n');
}

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const hasKeyword = (resumeText: string, keyword: string): boolean =>
  new RegExp(`(^|[^a-z0-9])${escapeRegExp(keyword)}($|[^a-z0-9])`, 'i').test(resumeText);

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const round = (value: number) => Math.round(value * 10) / 10;

const firstWord = (bullet: string) => (bullet.trim().match(/^[A-Za-z]+/)?.[0] ?? '').toLowerCase();

const WEAK_STARTS = new Set([
  'responsible',
  'helped',
  'assisted',
  'worked',
  'participated',
  'involved',
  'duties',
  'tasked',
  'supported',
]);

const collectBullets = (data: ResumeData): string[] =>
  (data.workExperience ?? []).flatMap((work) => work.bullets ?? []).filter((bullet) => bullet.trim());

export function scoreResume(data: ResumeData, jobDescription = ''): AtsReport {
  const categories: AtsCategory[] = [];
  const bullets = collectBullets(data);
  const resumeText = resumeToPlainText(data);

  // Contact details (10)
  {
    const fields = [
      data.contactInfo?.fullName,
      data.contactInfo?.email,
      data.contactInfo?.phone,
      data.contactInfo?.location,
      data.contactInfo?.targetTitle,
    ];
    const filled = fields.filter((field) => (field ?? '').trim()).length;
    const suggestions = [
      !data.contactInfo?.email?.trim() && 'Add an email address.',
      !data.contactInfo?.phone?.trim() && 'Add a phone number.',
      !data.contactInfo?.location?.trim() && 'Add your location (city, country).',
      !data.contactInfo?.targetTitle?.trim() && 'Add a target job title under your name.',
    ].filter((suggestion): suggestion is string => Boolean(suggestion));

    categories.push({ id: 'contact', label: 'Contact details', score: filled * 2, max: 10, suggestions });
  }

  // Core sections (15)
  {
    const hasSummary = Boolean(data.professionalSummary?.trim());
    const hasExperience = (data.workExperience?.length ?? 0) > 0 || (data.projects?.length ?? 0) > 0;
    const hasEducation = (data.education?.length ?? 0) > 0;
    const hasSkills =
      (data.skills?.coreExpertise?.length ?? 0) +
        (data.skills?.technicalTools?.length ?? 0) +
        (data.skills?.methodologies?.length ?? 0) >
      0;

    const score = (hasSummary ? 4 : 0) + (hasExperience ? 4 : 0) + (hasEducation ? 3 : 0) + (hasSkills ? 4 : 0);
    const suggestions = [
      !hasSummary && 'Add a professional summary.',
      !hasExperience && 'Add work experience or projects.',
      !hasEducation && 'Add your education.',
      !hasSkills && 'Add a skills section.',
    ].filter((suggestion): suggestion is string => Boolean(suggestion));

    categories.push({ id: 'sections', label: 'Core sections', score, max: 15, suggestions });
  }

  // Quantified achievements (15)
  {
    const quantified = bullets.filter((bullet) => /\d/.test(bullet)).length;
    const ratio = bullets.length ? quantified / bullets.length : 0;
    const suggestions =
      bullets.length === 0
        ? ['Add achievement bullets with numbers.']
        : ratio < 0.5
          ? [`Only ${quantified} of ${bullets.length} bullets have a number. Add metrics (%, $, time, scale).`]
          : [];

    categories.push({ id: 'quantified', label: 'Quantified impact', score: round(ratio * 15), max: 15, suggestions });
  }

  // Action verbs (10)
  {
    const strong = bullets.filter((bullet) => {
      const verb = firstWord(bullet);
      return Boolean(verb) && !WEAK_STARTS.has(verb);
    }).length;
    const ratio = bullets.length ? strong / bullets.length : 0;
    const weak = bullets.filter((bullet) => WEAK_STARTS.has(firstWord(bullet))).length;
    const suggestions =
      weak > 0
        ? [`${weak} bullet(s) start with a weak phrase ("responsible for", "helped", ...). Lead with an action verb.`]
        : bullets.length === 0
          ? ['Add bullets that start with strong action verbs.']
          : [];

    categories.push({ id: 'verbs', label: 'Action verbs', score: round(ratio * 10), max: 10, suggestions });
  }

  // Bullet quality (10)
  {
    const good = bullets.filter((bullet) => {
      const length = bullet.trim().length;
      return length >= 40 && length <= 240 && !/\bI\b/.test(bullet) && !/\bresponsible for\b/i.test(bullet);
    }).length;
    const ratio = bullets.length ? good / bullets.length : 0;
    const suggestions =
      bullets.length === 0
        ? ['Write bullets of 40-240 characters.']
        : good < bullets.length
          ? [`${bullets.length - good} bullet(s) are too short/long, use "I", or say "responsible for". Tighten them.`]
          : [];

    categories.push({ id: 'bullets', label: 'Bullet quality', score: round(ratio * 10), max: 10, suggestions });
  }

  // Keyword match against the job description (25)
  let matchedKeywords: string[] = [];
  let missingKeywords: string[] = [];
  const keywordMatchAvailable = Boolean(jobDescription.trim());
  if (keywordMatchAvailable) {
    const keywords = extractKeywords(jobDescription);
    matchedKeywords = keywords.filter((keyword) => hasKeyword(resumeText, keyword));
    missingKeywords = keywords.filter((keyword) => !hasKeyword(resumeText, keyword));
    const ratio = keywords.length ? matchedKeywords.length / keywords.length : 0;

    categories.push({
      id: 'keywords',
      label: 'Job keywords',
      score: round(ratio * 25),
      max: 25,
      suggestions: missingKeywords.length
        ? [`Missing ${missingKeywords.length} keyword(s) from the job description: ${missingKeywords.slice(0, 8).join(', ')}.`]
        : [],
    });
  }

  // Formatting / parse-ability (10)
  {
    const work = data.workExperience ?? [];
    const dated = work.every((entry) => Boolean(entry.dates?.trim()));
    const noEmptyBullets = work.every((entry) => (entry.bullets ?? []).every((bullet) => bullet.trim()));
    const noRepeatedVerb = work.every((entry) => {
      const verbs = (entry.bullets ?? []).map(firstWord).filter(Boolean);
      return new Set(verbs).size === verbs.length;
    });

    const score = (dated ? 4 : 0) + (noEmptyBullets ? 3 : 0) + (noRepeatedVerb ? 3 : 0);
    const suggestions = [
      !dated && 'Give every job a date range.',
      !noEmptyBullets && 'Remove empty bullet points.',
      !noRepeatedVerb && 'Do not start two bullets in the same job with the same verb.',
    ].filter((suggestion): suggestion is string => Boolean(suggestion));

    categories.push({ id: 'formatting', label: 'ATS formatting', score, max: 10, suggestions });
  }

  // Length (5)
  {
    const count = bullets.length;
    const score = count >= 4 && count <= 40 ? 5 : count >= 1 && count <= 60 ? 3 : 1;
    categories.push({
      id: 'length',
      label: 'Length',
      score,
      max: 5,
      suggestions: count < 4 ? ['Add a few more achievement bullets.'] : count > 40 ? ['Trim to the strongest bullets.'] : [],
    });
  }

  const totalScore = categories.reduce((sum, category) => sum + category.score, 0);
  const totalMax = categories.reduce((sum, category) => sum + category.max, 0);
  const score = totalMax ? clamp(Math.round((totalScore / totalMax) * 100), 0, 100) : 0;

  return {
    score,
    categories,
    matchedKeywords,
    missingKeywords,
    keywordMatchAvailable,
  };
}
