import type { ResumeData, ResumePreferences, SkillCategories, WorkExperience } from '../../shared/resume';
import { parseResumeDate } from '../../shared/resumeUtils';
import type { ResumeEditor } from '../state/resumeEditor';

/**
 * Every mutation the editor UI can perform, in one place.
 * Reads and writes go through the editor reducer (single source of truth).
 */
export function useResumeActions(data: ResumeData, editor: ResumeEditor) {
  const updateContact = (field: keyof ResumeData['contactInfo'], value: string) => {
    editor.edit({ ...data, contactInfo: { ...data.contactInfo, [field]: value } }, `contact-${field}`);
  };

  const updateRootString = (
    field: 'professionalSummary' | 'linkedinUrl' | 'portfolioUrl',
    value: string
  ) => {
    editor.edit({ ...data, [field]: value }, `root-${field}`);
  };

  const updateWork = (index: number, field: keyof WorkExperience, value: unknown) => {
    const newWork = [...data.workExperience];
    newWork[index] = { ...newWork[index], [field]: value };
    editor.edit({ ...data, workExperience: newWork }, `work-${index}-${field}`);
  };

  const updateWorkHighlight = (workIndex: number, bulletIndex: number, value: string) => {
    const newWork = [...data.workExperience];
    const newBullets = [...newWork[workIndex].bullets];
    newBullets[bulletIndex] = value;
    newWork[workIndex] = { ...newWork[workIndex], bullets: newBullets };
    editor.edit({ ...data, workExperience: newWork }, `bullet-${workIndex}-${bulletIndex}`);
  };

  const updateSkillCategory = (category: keyof SkillCategories, valueString: string) => {
    editor.edit(
      {
        ...data,
        skills: {
          ...data.skills,
          [category]: valueString.split(',').map((s) => s.trim()).filter(Boolean),
        },
      },
      `skills-${category}`
    );
  };

  const togglePreference = (pref: keyof ResumePreferences) => {
    editor.commit({
      ...data,
      preferences: { ...data.preferences, [pref]: !(data.preferences?.[pref] ?? true) },
    });
  };

  const addCompany = () => {
    const newWork: WorkExperience[] = [
      { id: crypto.randomUUID(), company: '', roleTitle: '', dates: '', location: '', bullets: [''] },
      ...(data.workExperience || []),
    ];
    editor.commit({ ...data, workExperience: newWork });
  };

  const removeCompany = (index: number) => {
    const newWork = [...data.workExperience];
    newWork.splice(index, 1);
    editor.commit({ ...data, workExperience: newWork });
  };

  const addBullet = (workIndex: number) => {
    const newWork = structuredClone(data.workExperience || []);
    if (!newWork[workIndex].bullets) newWork[workIndex].bullets = [];
    newWork[workIndex].bullets.push('');
    editor.commit({ ...data, workExperience: newWork });
  };

  const removeBullet = (workIndex: number, bulletIndex: number) => {
    const newWork = structuredClone(data.workExperience || []);
    newWork[workIndex].bullets.splice(bulletIndex, 1);
    editor.commit({ ...data, workExperience: newWork });
  };

  const sortTimeline = () => {
    const sorted = [...(data.workExperience || [])].sort(
      (a, b) => parseResumeDate(b.dates || '') - parseResumeDate(a.dates || '')
    );
    editor.commit({ ...data, workExperience: sorted });
  };

  const checkpoint = () => editor.checkpoint();

  return {
    updateContact,
    updateRootString,
    updateWork,
    updateWorkHighlight,
    updateSkillCategory,
    togglePreference,
    addCompany,
    removeCompany,
    addBullet,
    removeBullet,
    sortTimeline,
    checkpoint,
    commit: editor.commit,
  };
}

export type ResumeActions = ReturnType<typeof useResumeActions>;
