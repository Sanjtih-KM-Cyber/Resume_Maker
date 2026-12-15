import { useState } from 'react';
import type { ResumeData } from '../../shared/resume';
import { generateOutreach } from '../api/resume';

/** Outreach pitch generator state. */
export function useOutreach(data: ResumeData) {
  const [outreachType, setOutreachType] = useState<'linkedin' | 'email'>('linkedin');
  const [targetJobDescription, setTargetJobDescription] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState('');

  const generate = async () => {
    if (!targetJobDescription.trim() || isGenerating) return;

    setIsGenerating(true);
    setResult('');

    try {
      const response = await generateOutreach({
        resumeData: {
          name: data.contactInfo.fullName,
          targetTitle: data.contactInfo.targetTitle,
          coreExpertise: data.skills.coreExpertise,
          technicalTools: data.skills.technicalTools,
          methodologies: data.skills.methodologies,
          topMetrics: data.workExperience.map((work) => work.bullets).flat().slice(0, 3),
        },
        targetJobDescription,
        outreachType,
      });
      setResult(response.pitch);
    } catch (error) {
      setResult(error instanceof Error ? error.message : 'Failed to generate pitch. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  return {
    outreachType,
    setOutreachType,
    targetJobDescription,
    setTargetJobDescription,
    isGenerating,
    result,
    generate,
  };
}

export type Outreach = ReturnType<typeof useOutreach>;
