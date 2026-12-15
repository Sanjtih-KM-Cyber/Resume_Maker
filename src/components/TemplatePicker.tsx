import React, { useState } from 'react';
import {
  BookOpen,
  Briefcase,
  ChevronDown,
  ChevronUp,
  Cpu,
  FolderOpen,
  GraduationCap,
  LayoutTemplate,
  Sparkles,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { TEMPLATE_COUNT, TEMPLATE_GROUPS } from '../utils/templates/catalog';
import type { TemplateLayoutId } from '../utils/templates/types';
import { TemplateStudio } from './TemplateStudio';
import { TemplateThumbnail } from './TemplateThumbnail';

interface TemplatePickerProps {
  selected: string;
  onSelect: (id: string) => void;
}

const GROUP_ICONS: Partial<Record<TemplateLayoutId, React.ReactNode>> = {
  classic: <Briefcase className="w-5 h-5 text-slate-600 dark:text-slate-400" />,
  banner: <LayoutTemplate className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />,
  sidebar: <LayoutTemplate className="w-5 h-5 text-amber-600 dark:text-amber-400" />,
  split: <LayoutTemplate className="w-5 h-5 text-teal-600 dark:text-teal-400" />,
  grid: <Cpu className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />,
  editorial: <BookOpen className="w-5 h-5 text-violet-600 dark:text-violet-400" />,
  centered: <BookOpen className="w-5 h-5 text-slate-500 dark:text-slate-400" />,
  masthead: <BookOpen className="w-5 h-5 text-slate-700 dark:text-slate-300" />,
  monogram: <Sparkles className="w-5 h-5 text-fuchsia-500 dark:text-fuchsia-400" />,
  rail: <Briefcase className="w-5 h-5 text-emerald-700 dark:text-emerald-300" />,
  timeline: <Cpu className="w-5 h-5 text-sky-600 dark:text-sky-400" />,
  gutter: <LayoutTemplate className="w-5 h-5 text-rose-600 dark:text-rose-400" />,
  banded: <LayoutTemplate className="w-5 h-5 text-orange-600 dark:text-orange-400" />,
  compact: <GraduationCap className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />,
};

export const TemplatePicker: React.FC<TemplatePickerProps> = ({ selected, onSelect }) => {
  const initialGroup =
    TEMPLATE_GROUPS.find((group) => group.templates.some((tpl) => tpl.id === selected))?.id ??
    TEMPLATE_GROUPS[0].id;
  const [activeGroup, setActiveGroup] = useState<string>(initialGroup);

  return (
    <div className="space-y-4">
      <p className="text-xs text-slate-500 dark:text-slate-400">
        {TEMPLATE_COUNT} templates · each one is a distinct layout and palette, no repeats.
      </p>

      <TemplateStudio selected={selected} onSelect={onSelect} />

      {TEMPLATE_GROUPS.map((group) => {
        const isOpen = activeGroup === group.id;

        return (
          <div
            key={group.id}
            className="border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 overflow-hidden shadow-sm"
          >
            <button
              type="button"
              onClick={() => setActiveGroup(isOpen ? '' : group.id)}
              aria-expanded={isOpen}
              className="w-full flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${isOpen ? 'bg-white dark:bg-slate-700 shadow-sm' : 'bg-transparent'}`}>
                  {isOpen ? (
                    <FolderOpen className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                  ) : (
                    GROUP_ICONS[group.id] ?? <LayoutTemplate className="w-5 h-5 text-slate-500" />
                  )}
                </div>
                <div className="text-left">
                  <h2 className="font-bold text-slate-800 dark:text-slate-200 text-sm md:text-base tracking-wide">
                    {group.name}
                  </h2>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">{group.description}</p>
                </div>
              </div>
              {isOpen ? (
                <ChevronUp className="w-5 h-5 text-slate-400 shrink-0" />
              ) : (
                <ChevronDown className="w-5 h-5 text-slate-400 shrink-0" />
              )}
            </button>

            <AnimatePresence>
              {isOpen && (
                <motion.div
                  // Opacity only: animating a large grid's height is what made
                  // switching groups feel laggy.
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18, ease: 'easeOut' }}
                >
                  <div className="p-4 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 border-t border-slate-200 dark:border-slate-700">
                    {group.templates.map(({ id, definition }) => {
                      const isSelected = selected === id;
                      const { theme } = definition;

                      return (
                        <button
                          type="button"
                          key={id}
                          onClick={() => onSelect(id)}
                          aria-pressed={isSelected}
                          className={`text-left p-3 rounded-xl border-2 transition-all group ${
                            isSelected
                              ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-900/20 dark:border-indigo-500 shadow-md transform scale-[1.02]'
                              : 'border-slate-100 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                          }`}
                        >
                          <TemplateThumbnail theme={theme} layout={definition.layout} />

                          <div className="flex items-center justify-between gap-2 mb-1">
                            <h3 className={`font-semibold text-sm ${isSelected ? 'text-indigo-900 dark:text-indigo-300' : 'text-slate-800 dark:text-slate-200'}`}>
                              {definition.name}
                            </h3>
                            <span className="text-[9px] uppercase tracking-wider text-slate-400 dark:text-slate-500 shrink-0">
                              {definition.layout}
                            </span>
                          </div>
                          <p className={`text-xs line-clamp-2 leading-relaxed ${isSelected ? 'text-indigo-700/80 dark:text-indigo-400/80' : 'text-slate-500 dark:text-slate-400'}`}>
                            {definition.description}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
};
