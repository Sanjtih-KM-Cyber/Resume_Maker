import { describe, expect, it } from 'vitest';
import {
  ResumeOperationSchema,
  applyResumeOperations,
  isDestructiveOperation,
} from '../shared/resumeOps';
import type { ResumeData } from '../shared/resume';

const base: ResumeData = {
  contactInfo: { fullName: 'Ada', email: 'ada@x.com', phone: '1', location: 'UK', targetTitle: 'Engineer' },
  professionalSummary: 'Old summary',
  skills: { coreExpertise: ['TS'], technicalTools: [], methodologies: [] },
  workExperience: [
    { company: 'A', roleTitle: 'Dev', dates: '2020 - Present', location: 'X', bullets: ['a1', 'a2'] },
    { company: 'B', roleTitle: 'Dev', dates: '2018 - 2020', location: 'Y', bullets: ['b1'] },
  ],
  education: [],
};

describe('ResumeOperationSchema', () => {
  it('accepts a valid operation', () => {
    expect(ResumeOperationSchema.safeParse({ op: 'replace_bullet', workIndex: 0, bulletIndex: 0, text: 'x' }).success).toBe(true);
  });

  it('rejects unknown ops and negative indices', () => {
    expect(ResumeOperationSchema.safeParse({ op: 'nope' }).success).toBe(false);
    expect(ResumeOperationSchema.safeParse({ op: 'replace_bullet', workIndex: -1, bulletIndex: 0, text: 'x' }).success).toBe(false);
  });
});

describe('applyResumeOperations', () => {
  it('replaces a bullet without mutating the input', () => {
    const result = applyResumeOperations(base, [{ op: 'replace_bullet', workIndex: 0, bulletIndex: 1, text: 'new' }]);
    expect(result.workExperience[0].bullets[1]).toBe('new');
    expect(base.workExperience[0].bullets[1]).toBe('a2');
  });

  it('inserts and removes bullets', () => {
    const inserted = applyResumeOperations(base, [
      { op: 'add_bullet', workIndex: 0, bulletIndex: 0, text: 'first' },
      { op: 'add_bullet', workIndex: 1, text: 'tail' },
    ]);
    expect(inserted.workExperience[0].bullets[0]).toBe('first');
    expect(inserted.workExperience[0].bullets).toHaveLength(3);
    expect(inserted.workExperience[1].bullets[1]).toBe('tail');

    const removed = applyResumeOperations(base, [{ op: 'remove_bullet', workIndex: 0, bulletIndex: 0 }]);
    expect(removed.workExperience[0].bullets).toEqual(['a2']);
  });

  it('adds, removes and reorders companies', () => {
    const added = applyResumeOperations(base, [
      { op: 'add_company', workIndex: 1, work: { company: 'C', roleTitle: 'Lead', dates: '2024', location: 'Z', bullets: ['c1'] } },
    ]);
    expect(added.workExperience[1].company).toBe('C');
    expect(added.workExperience).toHaveLength(3);

    const removed = applyResumeOperations(base, [{ op: 'remove_company', workIndex: 0 }]);
    expect(removed.workExperience.map((w) => w.company)).toEqual(['B']);

    const reordered = applyResumeOperations(base, [{ op: 'reorder_work', from: 0, to: 1 }]);
    expect(reordered.workExperience.map((w) => w.company)).toEqual(['B', 'A']);
  });

  it('updates page breaks, summary and skills', () => {
    const result = applyResumeOperations(base, [
      { op: 'set_page_break', workIndex: 1, value: true },
      { op: 'rewrite_summary', text: 'New' },
      { op: 'set_skills', category: 'technicalTools', values: ['React'] },
    ]);
    expect(result.workExperience[1].pageBreakBefore).toBe(true);
    expect(result.professionalSummary).toBe('New');
    expect(result.skills.technicalTools).toEqual(['React']);
  });

  it('sets contact fields and education page breaks', () => {
    const result = applyResumeOperations(base, [
      { op: 'set_contact', field: 'linkedinUrl', value: 'https://www.linkedin.com/in/ada' },
      { op: 'set_contact', field: 'email', value: 'new@example.com' },
    ]);
    expect(result.linkedinUrl).toBe('https://www.linkedin.com/in/ada');
    expect(result.contactInfo.email).toBe('new@example.com');

    const withEducation = {
      ...base,
      education: [{ institution: 'U', degree: 'B', graduationYear: '2016' }],
    };
    const paged = applyResumeOperations(withEducation, [
      { op: 'set_education_page_break', educationIndex: 0, value: true },
    ]);
    expect(paged.education[0].pageBreakBefore).toBe(true);

    expect(() =>
      applyResumeOperations(base, [{ op: 'set_education_page_break', educationIndex: 0, value: true }])
    ).toThrow(/Operation 1/);
  });

  it('throws with the operation number on an invalid index', () => {
    expect(() =>
      applyResumeOperations(base, [{ op: 'replace_bullet', workIndex: 9, bulletIndex: 0, text: 'x' }])
    ).toThrow(/Operation 1/);
  });

  it('rejects a sequence that becomes invalid midway', () => {
    expect(() =>
      applyResumeOperations(base, [
        { op: 'remove_company', workIndex: 0 },
        { op: 'replace_bullet', workIndex: 1, bulletIndex: 0, text: 'x' },
      ])
    ).toThrow();
  });

  it('flags destructive operations', () => {
    expect(isDestructiveOperation({ op: 'remove_company', workIndex: 0 })).toBe(true);
    expect(isDestructiveOperation({ op: 'remove_bullet', workIndex: 0, bulletIndex: 0 })).toBe(true);
    expect(isDestructiveOperation({ op: 'rewrite_summary', text: 'x' })).toBe(false);
  });
});
