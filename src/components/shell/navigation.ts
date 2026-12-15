import { Briefcase, FileText, LayoutTemplate, Send, type LucideIcon } from 'lucide-react';

export type Destination = 'build' | 'workspace' | 'templates' | 'outreach';

export interface NavItem {
  id: Destination;
  label: string;
  /** Short label for the mobile bar. */
  shortLabel: string;
  icon: LucideIcon;
  needsWorkspace: boolean;
}

export interface NavGroup {
  name: string;
  items: NavItem[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    name: 'Create',
    items: [
      { id: 'build', label: 'Build resume', shortLabel: 'Build', icon: FileText, needsWorkspace: false },
      { id: 'workspace', label: 'Workspace', shortLabel: 'Editor', icon: Briefcase, needsWorkspace: true },
    ],
  },
  {
    name: 'Refine',
    items: [
      { id: 'templates', label: 'Templates', shortLabel: 'Templates', icon: LayoutTemplate, needsWorkspace: true },
      { id: 'outreach', label: 'Outreach', shortLabel: 'Outreach', icon: Send, needsWorkspace: true },
    ],
  },
];

export const DESTINATION_COPY: Record<Destination, { title: string; subtitle: string }> = {
  build: { title: 'Build', subtitle: 'Upload a resume or start from scratch' },
  workspace: { title: 'Workspace', subtitle: 'Edit content, review AI changes, export' },
  templates: { title: 'Templates', subtitle: 'Pick a layout and palette' },
  outreach: { title: 'Outreach', subtitle: 'Pitches, DMs and LinkedIn content' },
};
