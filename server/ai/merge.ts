import type { ResumeData } from './schema';

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * Merges a model-produced patch onto an existing document.
 *
 * Rules:
 * - objects merge recursively (an omitted field keeps its base value)
 * - arrays replace wholesale (they describe an ordered list)
 * - `null` / `undefined` mean "no change" (models emit them for absent data)
 * - prototype-polluting keys are dropped
 *
 * The result is still untrusted: validate it with ResumeDataSchema afterwards.
 */
export function deepMergeResume<T>(base: T, patch: unknown): T {
  if (!isPlainObject(base) || !isPlainObject(patch)) {
    return (patch === undefined || patch === null ? base : patch) as T;
  }

  const result: Record<string, unknown> = { ...base };

  for (const [key, value] of Object.entries(patch)) {
    if (FORBIDDEN_KEYS.has(key) || value === null || value === undefined) continue;

    const current = result[key];
    if (isPlainObject(current) && isPlainObject(value)) {
      result[key] = deepMergeResume(current, value);
    } else if (Array.isArray(value)) {
      result[key] = structuredClone(value);
    } else if (isPlainObject(value)) {
      result[key] = deepMergeResume({}, value);
    } else {
      result[key] = value;
    }
  }

  return result as T;
}

/**
 * Invariants that must hold after merging. Their messages are fed back to the
 * model in the repair prompt, so they should be actionable.
 */
export function resumeInvariantIssues(base: ResumeData, merged: ResumeData): string[] {
  const issues: string[] = [];

  const baseWork = base.workExperience ?? [];
  const mergedWork = merged.workExperience ?? [];

  if (mergedWork.length < baseWork.length) {
    issues.push(
      `workExperience went from ${baseWork.length} entries to ${mergedWork.length}. ` +
        'Every existing company must be preserved; only add or edit entries.'
    );
  }

  const mergedCompanies = new Set(
    mergedWork.map((work) => (work.company || '').trim().toLowerCase()).filter(Boolean)
  );
  for (const work of baseWork) {
    const name = (work.company || '').trim().toLowerCase();
    if (name && !mergedCompanies.has(name)) {
      issues.push(`Company "${work.company}" was removed. Do not drop existing companies.`);
    }
  }

  for (const key of ['fullName', 'email', 'phone', 'location', 'targetTitle'] as const) {
    if (base.contactInfo?.[key]?.trim() && !merged.contactInfo?.[key]?.trim()) {
      issues.push(`contactInfo.${key} was cleared. Keep existing values unless asked to change them.`);
    }
  }

  if (base.professionalSummary?.trim() && !merged.professionalSummary?.trim()) {
    issues.push('professionalSummary was cleared. Keep or rewrite it, do not empty it.');
  }

  return issues;
}
