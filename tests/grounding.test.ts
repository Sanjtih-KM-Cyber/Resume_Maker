import { describe, expect, it } from 'vitest';
import { groundingIssues, metricNumbers } from '../server/ai/grounding';
import type { ResumeData } from '../shared/resume';

const make = (company: string, bullet: string): ResumeData => ({
  contactInfo: { fullName: 'Ada', email: '', phone: '', location: '', targetTitle: '' },
  professionalSummary: '',
  skills: { coreExpertise: [], technicalTools: [], methodologies: [] },
  workExperience: [{ company, roleTitle: 'Dev', dates: '2020', location: '', bullets: [bullet] }],
  education: [],
});

describe('metricNumbers', () => {
  it('extracts metrics with and without units', () => {
    expect(metricNumbers('Cut latency by 40% and saved $1.2M across 250 services')).toEqual([
      '40',
      '1.2',
      '250',
    ]);
  });

  it('ignores single digits without a unit', () => {
    expect(metricNumbers('Led 3 teams')).toEqual([]);
    expect(metricNumbers('Improved 3x')).toEqual(['3']);
  });
});

describe('groundingIssues', () => {
  const source = {
    text: 'Acme Corp. Cut latency by 40%. Managed a team of 5. Saved $1.2M.',
    companies: ['Acme Corp'],
  };

  it('accepts metrics that exist in the source', () => {
    expect(groundingIssues(make('Acme Corp', 'Cut latency 40% with a team of 5.'), source)).toEqual([]);
  });

  it('rejects invented metrics', () => {
    const issues = groundingIssues(make('Acme Corp', 'Boosted revenue by 987%.'), source);
    expect(issues.join(' ')).toMatch(/987/);
  });

  it('rejects invented companies', () => {
    const issues = groundingIssues(make('Totally Fake Corp', 'Did work.'), source);
    expect(issues.join(' ')).toMatch(/Totally Fake Corp/);
  });

  it('matches company names with suffixes and punctuation', () => {
    expect(groundingIssues(make('Acme Corporation, Inc.', 'Did work.'), source)).toEqual([]);
  });
});
