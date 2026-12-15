import { useSyncExternalStore } from 'react';
import {
  createCustomTemplate,
  getCustomTemplates,
  setCustomTemplates,
  subscribeCustomTemplates,
  type CustomTemplateFile,
} from '../utils/templates/customTemplates';

/** Subscribes to the user's custom template collection. */
export function useCustomTemplates() {
  const templates = useSyncExternalStore(
    subscribeCustomTemplates,
    getCustomTemplates,
    getCustomTemplates
  );

  const add = (spec: CustomTemplateFile) => {
    const template = createCustomTemplate(spec);
    setCustomTemplates([...getCustomTemplates(), template]);
    return template;
  };

  const remove = (id: string) => {
    setCustomTemplates(getCustomTemplates().filter((template) => template.id !== id));
  };

  return { templates, add, remove };
}
