import { useState, type FormEvent } from 'react';
import type { ResumeData } from '../../shared/resume';
import { applyResumeOperations, type ResumeOperation } from '../../shared/resumeOps';
import {
  regenerateSection as regenerateSectionApi,
  runCopilot,
  tailorResume,
  type CopilotHistoryMessage,
  type SectionTarget,
} from '../api/resume';

export interface CopilotProposalState {
  operations: ResumeOperation[];
  explanation: string;
  base: ResumeData;
}

export interface BulletSelection {
  workIndex: number;
  bulletIndex: number;
}

/**
 * Copilot conversation, section regeneration and proposal lifecycle.
 * Holds no UI; the panel renders it.
 */
export function useCopilot(
  data: ResumeData,
  commit: (data: ResumeData) => void,
  /** Called whenever a proposal is ready, so the UI can focus the Copilot. */
  onProposal?: () => void
) {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [history, setHistory] = useState<CopilotHistoryMessage[]>([]);
  const [proposal, setProposal] = useState<CopilotProposalState | null>(null);
  const [selection, setSelection] = useState<BulletSelection | null>(null);
  const [regenerating, setRegenerating] = useState<string | null>(null);

  const say = (content: string) => setHistory((prev) => [...prev, { role: 'assistant', content }]);

  const send = async (rawCommand: string) => {
    const command = rawCommand.trim();
    if (!command || isLoading || proposal) return;

    setInput('');
    setHistory((prev) => [...prev, { role: 'user', content: command }]);
    setIsLoading(true);

    try {
      const result = await runCopilot({
        resumeData: data,
        userCommand: command,
        conversationHistory: history.slice(-10),
        selection: selection ?? undefined,
      });

      if (!result.operations?.length) {
        say(result.explanation || 'No changes needed.');
      } else {
        // Nothing is applied until the user accepts the diff.
        setProposal({ operations: result.operations, explanation: result.explanation, base: data });
        onProposal?.();
      }
    } catch (error) {
      say(error instanceof Error ? error.message : 'Sorry, something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    await send(input);
  };

  const apply = (operations: ResumeOperation[]) => {
    if (!proposal || operations.length === 0) return;

    try {
      commit(applyResumeOperations(proposal.base, operations));
      const count = operations.length;
      say(`${proposal.explanation || 'Applied your requested changes.'} (${count} change${count === 1 ? '' : 's'} applied)`);
      setProposal(null);
    } catch (error) {
      say(`I could not apply that: ${error instanceof Error ? error.message : 'unknown error'}`);
    }
  };

  const discard = () => {
    setProposal(null);
    say('Discarded the suggested changes.');
  };

  /** Regenerates one section and routes the result through the proposal UI. */
  const regenerate = async (section: SectionTarget) => {
    if (regenerating || proposal) return;

    const key = section.type === 'work' ? `work-${section.workIndex}` : section.type;
    setRegenerating(key);

    try {
      const result = await regenerateSectionApi({
        resumeData: data,
        section,
        targetRole: data.contactInfo.targetTitle,
        instruction: '',
      });

      if (result.operations.length) {
        setProposal({ operations: result.operations, explanation: result.explanation, base: data });
        onProposal?.();
      } else {
        say(result.explanation || 'No changes needed.');
      }
    } catch (error) {
      say(error instanceof Error ? error.message : 'Failed to regenerate this section.');
    } finally {
      setRegenerating(null);
    }
  };

  /** Aligns the resume with a job description (summary, skills, bullets). */
  const tailor = async (jobDescription: string) => {
    if (!jobDescription.trim() || regenerating || proposal) return;

    setRegenerating('tailor');
    try {
      const result = await tailorResume({ resumeData: data, jobDescription });
      if (result.operations.length) {
        setProposal({ operations: result.operations, explanation: result.explanation, base: data });
        onProposal?.();
      } else {
        say(result.explanation || 'No changes needed.');
      }
    } catch (error) {
      say(error instanceof Error ? error.message : 'Failed to tailor the resume.');
    } finally {
      setRegenerating(null);
    }
  };

  const proposalIsStale = proposal !== null && data !== proposal.base;
  const isSelectionValid =
    selection !== null &&
    data.workExperience?.[selection.workIndex]?.bullets?.[selection.bulletIndex] !== undefined;

  return {
    input,
    setInput,
    isLoading,
    history,
    proposal,
    proposalIsStale,
    selection,
    setSelection,
    isSelectionValid,
    regenerating,
    send,
    submit,
    apply,
    discard,
    regenerate,
    tailor,
  };
}

export type Copilot = ReturnType<typeof useCopilot>;
