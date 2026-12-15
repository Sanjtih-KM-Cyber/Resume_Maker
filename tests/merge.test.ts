import { describe, expect, it } from 'vitest';
import { deepMergeResume, resumeInvariantIssues } from '../server/ai/merge';
import { ResumeDataSchema } from '../server/ai/schema';

const base = ResumeDataSchema.parse({
  contactInfo: { fullName: 'Ada', email: 'ada@x.com' },
  professionalSummary: 'Engineer',
  skills: { coreExpertise: ['TS'] },
  workExperience: [
    { company: 'A', roleTitle: 'Dev', dates: '2020 - Present', location: 'X', bullets: ['did a thing'] },
  ],
});

describe('deepMergeResume', () => {
  it('preserves omitted fields', () => {
    const merged = deepMergeResume(base, { professionalSummary: 'Senior Engineer' });
    expect(merged.contactInfo.fullName).toBe('Ada');
    expect(merged.professionalSummary).toBe('Senior Engineer');
    expect(merged.workExperience).toHaveLength(1);
  });

  it('merges nested objects field by field', () => {
    const merged = deepMergeResume(base, { contactInfo: { phone: '123' } });
    expect(merged.contactInfo.fullName).toBe('Ada');
    expect(merged.contactInfo.phone).toBe('123');
  });

  it('ignores null values (models emit them for absent data)', () => {
    const merged = deepMergeResume(base, { workExperience: null, professionalSummary: null });
    expect(merged.workExperience).toHaveLength(1);
    expect(merged.professionalSummary).toBe('Engineer');
  });

  it('replaces arrays wholesale', () => {
    const merged = deepMergeResume(base, { workExperience: [{ company: 'B', bullets: ['x'] }] });
    expect(merged.workExperience).toHaveLength(1);
    expect(merged.workExperience[0].company).toBe('B');
  });

  it('does not pollute the prototype', () => {
    const merged = deepMergeResume(base, JSON.parse('{"__proto__":{"polluted":true}}'));
    expect((merged as unknown as { polluted?: boolean }).polluted).toBeUndefined();
    expect(({} as { polluted?: boolean }).polluted).toBeUndefined();
  });
});

describe('resumeInvariantIssues', () => {
  it('is empty for a clean merge', () => {
    expect(resumeInvariantIssues(base, deepMergeResume(base, { professionalSummary: 'X' }))).toEqual([]);
  });

  it('detects dropped companies', () => {
    const dropped = { ...base, workExperience: [] };
    expect(resumeInvariantIssues(base, dropped).join(' ')).toMatch(/workExperience/);
  });

  it('detects cleared contact fields', () => {
    const cleared = { ...base, contactInfo: { ...base.contactInfo, email: '' } };
    expect(resumeInvariantIssues(base, cleared).join(' ')).toMatch(/contactInfo.email/);
  });
});
