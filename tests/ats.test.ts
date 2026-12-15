import { describe, expect, it } from 'vitest';
import { extractKeywords, resumeToPlainText, scoreResume } from '../shared/ats';
import type { ResumeData } from '../shared/resume';

const strong: ResumeData = {
  contactInfo: {
    fullName: 'Ada Lovelace',
    email: 'ada@example.com',
    phone: '+44 20 5555',
    location: 'London',
    targetTitle: 'Backend Engineer',
  },
  professionalSummary: 'Backend engineer focused on distributed systems.',
  skills: {
    coreExpertise: ['Distributed Systems'],
    technicalTools: ['TypeScript', 'PostgreSQL', 'Redis'],
    methodologies: ['Agile'],
  },
  workExperience: [
    {
      company: 'Acme',
      roleTitle: 'Engineer',
      dates: '2020 - Present',
      location: 'Remote',
      bullets: [
        'Cut p95 latency by 40% by redesigning the request pipeline for 12M daily requests.',
        'Scaled the payments service to 200 merchants, reducing failed charges by 18%.',
      ],
    },
  ],
  education: [{ institution: 'UCL', degree: 'BSc', graduationYear: '2016' }],
};

const weak: ResumeData = {
  contactInfo: { fullName: 'A', email: '', phone: '', location: '', targetTitle: '' },
  professionalSummary: '',
  skills: { coreExpertise: [], technicalTools: [], methodologies: [] },
  workExperience: [
    { company: 'X', roleTitle: 'Y', dates: '', location: '', bullets: ['Responsible for stuff.', 'Helped with things.'] },
  ],
  education: [],
};

describe('extractKeywords', () => {
  it('drops stopwords and ranks by frequency', () => {
    const keywords = extractKeywords('We need React and TypeScript. React experience required. TypeScript is a must.');
    expect(keywords[0]).toBe('react');
    expect(keywords).toContain('typescript');
    expect(keywords).not.toContain('and');
    expect(keywords).not.toContain('we');
  });
});

describe('resumeToPlainText', () => {
  it('includes every section', () => {
    const text = resumeToPlainText(strong);
    expect(text).toContain('Acme');
    expect(text).toContain('PostgreSQL');
    expect(text).toContain('UCL');
    expect(text).toContain('40%');
  });
});

describe('scoreResume', () => {
  it('scores a strong resume higher than a weak one', () => {
    expect(scoreResume(strong).score).toBeGreaterThan(scoreResume(weak).score);
  });

  it('is deterministic', () => {
    expect(scoreResume(strong)).toEqual(scoreResume(strong));
  });

  it('stays within 0-100', () => {
    for (const data of [strong, weak]) {
      const score = scoreResume(data).score;
      expect(score).toBeGreaterThanOrEqual(0);
      expect(score).toBeLessThanOrEqual(100);
    }
  });

  it('adds the keyword category when a job description is provided', () => {
    const withoutJd = scoreResume(strong);
    const withJd = scoreResume(strong, 'Looking for a backend engineer with TypeScript, PostgreSQL and Kubernetes.');

    expect(withoutJd.keywordMatchAvailable).toBe(false);
    expect(withJd.keywordMatchAvailable).toBe(true);
    expect(withJd.categories.some((category) => category.id === 'keywords')).toBe(true);
    expect(withJd.matchedKeywords).toContain('typescript');
    expect(withJd.missingKeywords).toContain('kubernetes');
  });

  it('flags weak bullets and empty contact details', () => {
    const report = scoreResume(weak);
    const contact = report.categories.find((category) => category.id === 'contact');
    const verbs = report.categories.find((category) => category.id === 'verbs');
    expect(contact?.score).toBeLessThan(contact?.max ?? 0);
    expect(verbs?.score).toBe(0);
    expect(contact?.suggestions.length).toBeGreaterThan(0);
  });
});
