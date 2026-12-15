/**
 * Eval harness.
 *
 *   npm run eval                 → deterministic checks (always)
 *   EVAL_API_URL=http://... npm run eval
 *                                → also runs all 10 fixtures through /api/generate
 *                                  and asserts grounding, ordering and dedupe
 *
 * Run it whenever a prompt changes.
 */
import { groundingIssues } from '../server/ai/grounding';
import {
  dedupeStrings,
  diversifyVerbs,
  parseResumeDate,
  sortWorkByDate,
  trimOneBullet,
} from '../shared/resumeUtils';
import type { ResumeData } from '../shared/resume';
import { fixtures, type EvalFixture } from './fixtures';
import { checkTemplates } from './templates';

let failures = 0;

const check = (condition: boolean, message: string) => {
  if (condition) {
    console.log('ok -', message);
  } else {
    failures += 1;
    console.error('FAIL -', message);
  }
};

// ---------------------------------------------------------------------------
// Deterministic checks
// ---------------------------------------------------------------------------

check(parseResumeDate('Jan 2020 - Present') > parseResumeDate('2023'), 'Present sorts newest');
check(parseResumeDate('2021') === 202100, 'year parses');
check(parseResumeDate('06/2019') === 201906, 'MM/YYYY parses');
check(parseResumeDate('') === 0, 'empty date sorts oldest');

const work = [
  { company: 'Old', roleTitle: '', dates: '2015 - 2017', location: '', bullets: [] },
  { company: 'New', roleTitle: '', dates: '2020 - Present', location: '', bullets: [] },
  { company: 'Mid', roleTitle: '', dates: '2018 - 2020', location: '', bullets: [] },
];
check(sortWorkByDate(work).map((w) => w.company).join(',') === 'New,Mid,Old', 'work sorts newest first');

check(dedupeStrings(['React', ' react ', '', 'Go', 'GO']).join(',') === 'React,Go', 'strings deduped case-insensitively');

const diversified = diversifyVerbs(['Led a team of 5', 'Led a migration', 'Led hiring']);
check(diversified[0].startsWith('Led'), 'first verb kept');
check(!diversified[1].startsWith('Led'), 'repeated verb replaced');
check(!diversified[2].startsWith('Led'), 'third occurrence also replaced');

const baseDoc: ResumeData = {
  contactInfo: { fullName: 'A', email: '', phone: '', location: '', targetTitle: '' },
  professionalSummary: '',
  skills: { coreExpertise: [], technicalTools: [], methodologies: [] },
  workExperience: [
    { company: 'Old', roleTitle: 'Dev', dates: '2015 - 2017', location: '', bullets: ['one', 'two'] },
    { company: 'New', roleTitle: 'Dev', dates: '2020 - Present', location: '', bullets: ['three'] },
  ],
  education: [],
};

const trimmed = trimOneBullet(baseDoc);
check(trimmed?.workExperience[0].bullets.length === 1, 'trim removes from the oldest company first');
check(baseDoc.workExperience[0].bullets.length === 2, 'trim does not mutate the input');

const fixtureDoc = (fixture: EvalFixture): ResumeData => ({
  contactInfo: { fullName: 'Candidate', email: '', phone: '', location: '', targetTitle: fixture.targetRole },
  professionalSummary: `Professional with experience at ${fixture.companies[0]}.`,
  skills: { coreExpertise: ['Communication'], technicalTools: [], methodologies: [] },
  workExperience: fixture.companies.map((company, i) => ({
    company,
    roleTitle: 'Professional',
    dates: `${2015 + i} - ${2018 + i}`,
    location: 'Remote',
    bullets: [`Delivered projects at ${company}.`],
  })),
  education: [],
});

for (const fixture of fixtures) {
  const doc = fixtureDoc(fixture);
  const clean = groundingIssues(doc, { text: fixture.resumeText, companies: fixture.companies });
  check(clean.length === 0, `${fixture.name}: sourced document is grounded`);

  const fabricated: ResumeData = structuredClone(doc);
  fabricated.workExperience[0].bullets = ['Boosted revenue by 987% and saved $12M.'];
  const issues = groundingIssues(fabricated, { text: fixture.resumeText, companies: fixture.companies });
  check(issues.length > 0, `${fixture.name}: invented metrics are caught`);

  const inventedCompany: ResumeData = structuredClone(doc);
  inventedCompany.workExperience[0].company = 'Totally Fake Corp';
  const companyIssues = groundingIssues(inventedCompany, { text: fixture.resumeText, companies: fixture.companies });
  check(companyIssues.length > 0, `${fixture.name}: invented company is caught`);
}

// ---------------------------------------------------------------------------
// Template catalog snapshot checks
// ---------------------------------------------------------------------------

console.log('\n--- template catalog ---');
failures += await checkTemplates();

// ---------------------------------------------------------------------------
// Live checks (need a running API + a real Groq key)
// ---------------------------------------------------------------------------

const apiUrl = process.env.EVAL_API_URL;

if (!apiUrl) {
  console.log('\n(skipping live eval: set EVAL_API_URL to run the fixtures against the API)');
} else {
  for (const fixture of fixtures) {
    const response = await fetch(`${apiUrl}/api/generate`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        resumeText: fixture.resumeText,
        targetRole: fixture.targetRole,
        interviewAnswers: '',
      }),
    });

    if (!response.ok) {
      failures += 1;
      console.error(`FAIL - ${fixture.name}: API returned ${response.status} ${await response.text()}`);
      continue;
    }

    const data = (await response.json()) as ResumeData;

    const issues = groundingIssues(data, { text: fixture.resumeText, companies: fixture.companies });
    check(issues.length === 0, `${fixture.name}: generated resume is grounded${issues.length ? ` (${issues.slice(0, 2).join(' | ')})` : ''}`);

    const ranks = data.workExperience.map((entry) => parseResumeDate(entry.dates));
    check(
      ranks.every((rank, i) => i === 0 || ranks[i - 1] >= rank),
      `${fixture.name}: work experience is sorted newest-first`
    );

    for (const category of ['coreExpertise', 'technicalTools', 'methodologies'] as const) {
      const values = data.skills[category].map((value) => value.toLowerCase());
      check(new Set(values).size === values.length, `${fixture.name}: ${category} has no duplicates`);
    }
  }
}

console.log(failures === 0 ? '\nall eval checks passed' : `\n${failures} eval check(s) failed`);
process.exit(failures === 0 ? 0 : 1);
