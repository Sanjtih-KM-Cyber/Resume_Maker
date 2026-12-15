import { describe, expect, it } from 'vitest';
import {
  dedupeStrings,
  diversifyVerbs,
  normalizeResume,
  parseResumeDate,
  sortWorkByDate,
  trimOneBullet,
} from '../shared/resumeUtils';
import type { ResumeData, WorkExperience } from '../shared/resume';

describe('parseResumeDate', () => {
  it('sorts "Present" newest', () => {
    expect(parseResumeDate('Jan 2020 - Present')).toBeGreaterThan(parseResumeDate('12/2023'));
  });

  it('parses the end of a range', () => {
    expect(parseResumeDate('2015 - 2019')).toBe(201900);
    expect(parseResumeDate('06/2019')).toBe(201906);
  });

  it('returns 0 for unparseable input', () => {
    expect(parseResumeDate('')).toBe(0);
    expect(parseResumeDate('sometime')).toBe(0);
  });
});

describe('sortWorkByDate', () => {
  it('orders newest first without mutating the input', () => {
    const work: WorkExperience[] = [
      { company: 'Old', roleTitle: '', dates: '2015 - 2017', location: '', bullets: [] },
      { company: 'New', roleTitle: '', dates: '2020 - Present', location: '', bullets: [] },
      { company: 'Mid', roleTitle: '', dates: '2018 - 2020', location: '', bullets: [] },
    ];
    expect(sortWorkByDate(work).map((w) => w.company)).toEqual(['New', 'Mid', 'Old']);
    expect(work[0].company).toBe('Old');
  });
});

describe('dedupeStrings', () => {
  it('trims and removes case-insensitive duplicates', () => {
    expect(dedupeStrings(['React', ' react ', '', 'Go', 'GO'])).toEqual(['React', 'Go']);
  });
});

describe('diversifyVerbs', () => {
  it('replaces repeated leading verbs within a company', () => {
    const bullets = diversifyVerbs(['Led a team of 5', 'Led a migration', 'Led hiring']);
    expect(bullets[0].startsWith('Led')).toBe(true);
    expect(bullets[1].startsWith('Led')).toBe(false);
    expect(bullets[2].startsWith('Led')).toBe(false);
  });
});

describe('normalizeResume', () => {
  it('sorts, trims and dedupes', () => {
    const data: ResumeData = {
      contactInfo: { fullName: '  Ada  ', email: '', phone: '', location: '', targetTitle: '' },
      professionalSummary: '  Summary  ',
      skills: { coreExpertise: [' TS ', 'ts'], technicalTools: [], methodologies: [] },
      workExperience: [
        { company: 'Old', roleTitle: 'Dev', dates: '2015 - 2017', location: '', bullets: [' Led x ', ''] },
        { company: 'New', roleTitle: 'Dev', dates: '2020 - Present', location: '', bullets: [] },
      ],
      education: [],
    };

    const normalized = normalizeResume(data);
    expect(normalized.contactInfo.fullName).toBe('Ada');
    expect(normalized.professionalSummary).toBe('Summary');
    expect(normalized.skills.coreExpertise).toEqual(['TS']);
    expect(normalized.workExperience[0].company).toBe('New');
    expect(normalized.workExperience[1].bullets).toEqual(['Led x']);
  });
});

describe('trimOneBullet', () => {
  const base: ResumeData = {
    contactInfo: { fullName: '', email: '', phone: '', location: '', targetTitle: '' },
    professionalSummary: '',
    skills: { coreExpertise: [], technicalTools: [], methodologies: [] },
    workExperience: [
      { company: 'Old', roleTitle: '', dates: '2015', location: '', bullets: ['a', 'b'] },
      { company: 'New', roleTitle: '', dates: '2020', location: '', bullets: ['c'] },
    ],
    education: [],
  };

  it('removes from the oldest company first', () => {
    const trimmed = trimOneBullet(base);
    expect(trimmed?.workExperience[0].bullets).toEqual(['a']);
    expect(base.workExperience[0].bullets).toEqual(['a', 'b']);
  });

  it('returns null when there is nothing left', () => {
    const empty: ResumeData = { ...base, workExperience: [{ ...base.workExperience[0], bullets: [] }] };
    expect(trimOneBullet(empty)).toBeNull();
  });
});
