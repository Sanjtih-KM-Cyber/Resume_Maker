import type { FC } from 'react';
import { Page, Text, View } from '@react-pdf/renderer';
import type { TemplateLayoutId, TemplateRenderProps, TemplateTheme } from './types';
import {
  ContactBlock,
  EducationSection,
  ExperienceSection,
  HeaderBanner,
  HeaderCentered,
  HeaderLeft,
  HeaderSplit,
  OptionalSections,
  SkillsSection,
  SummarySection,
} from './primitives';

const pageStyle = (theme: TemplateTheme) => ({
  fontFamily: theme.fontFamily,
  fontSize: 9,
  color: theme.text,
  backgroundColor: '#ffffff',
});

/** Single column, left header. The workhorse. */
export const ClassicLayout = ({ data, theme }: TemplateRenderProps) => (
  <Page size="A4" style={{ ...pageStyle(theme), padding: 40 }}>
    <HeaderLeft data={data} theme={theme} />
    <SummarySection data={data} theme={theme} />
    <ExperienceSection data={data} theme={theme} />
    <EducationSection data={data} theme={theme} />
    <SkillsSection data={data} theme={theme} variant="labeled" />
    <OptionalSections data={data} theme={theme} />
  </Page>
);

/** Tinted left column for contact / skills / education, main history on the right. */
export const SidebarLayout = ({ data, theme }: TemplateRenderProps) => (
  <Page size="A4" style={pageStyle(theme)}>
    <View style={{ backgroundColor: theme.headerBackground, paddingVertical: 22, paddingHorizontal: 26 }}>
      <Text style={{ fontFamily: theme.headingFontFamily, fontSize: 22, color: theme.headerText }}>
        {data.contactInfo.fullName || 'Your Name'}
      </Text>
      {data.contactInfo.targetTitle ? (
        <Text style={{ fontSize: 10, color: theme.headerText, opacity: 0.85, marginTop: 3 }}>
          {data.contactInfo.targetTitle}
        </Text>
      ) : null}
    </View>

    <View style={{ flexDirection: 'row', flexGrow: 1 }}>
      <View style={{ width: '34%', backgroundColor: theme.sidebarBackground, padding: 16 }}>
        <ContactBlock data={data} theme={theme} />
        <SkillsSection data={data} theme={theme} variant="stacked" />
        <EducationSection data={data} theme={theme} compact />
        <OptionalSections data={data} theme={theme} />
      </View>
      <View style={{ width: '66%', padding: 18 }}>
        <SummarySection data={data} theme={theme} />
        <ExperienceSection data={data} theme={theme} />
      </View>
    </View>
  </Page>
);

/** Full-width colored header band, then a single column. */
export const BannerLayout = ({ data, theme }: TemplateRenderProps) => (
  <Page size="A4" style={pageStyle(theme)}>
    <HeaderBanner data={data} theme={theme} />
    <View style={{ paddingHorizontal: 36, paddingBottom: 30 }}>
      <SummarySection data={data} theme={theme} />
      <ExperienceSection data={data} theme={theme} />
      <EducationSection data={data} theme={theme} />
      <SkillsSection data={data} theme={theme} variant="chips" />
      <OptionalSections data={data} theme={theme} />
    </View>
  </Page>
);

/** Centered, typography-first. Built for serif themes. */
export const EditorialLayout = ({ data, theme }: TemplateRenderProps) => (
  <Page size="A4" style={{ ...pageStyle(theme), padding: 44 }}>
    <HeaderCentered data={data} theme={theme} />
    <SummarySection data={data} theme={theme} />
    <ExperienceSection data={data} theme={theme} />
    <EducationSection data={data} theme={theme} />
    <SkillsSection data={data} theme={theme} variant="inline" />
    <OptionalSections data={data} theme={theme} />
  </Page>
);

/** Dense single column for ATS parsers and one-page resumes. */
export const CompactLayout = ({ data, theme }: TemplateRenderProps) => (
  <Page size="A4" style={{ ...pageStyle(theme), padding: 30 }}>
    <HeaderLeft data={data} theme={theme} />
    <SkillsSection data={data} theme={theme} variant="inline" />
    <ExperienceSection data={data} theme={theme} compact />
    <EducationSection data={data} theme={theme} compact />
    <OptionalSections data={data} theme={theme} />
  </Page>
);

/** Header with photo, then a two-column body without a tinted sidebar. */
export const GridLayout = ({ data, theme }: TemplateRenderProps) => (
  <Page size="A4" style={{ ...pageStyle(theme), padding: 34 }}>
    <HeaderSplit data={data} theme={theme} />
    <View style={{ flexDirection: 'row', marginTop: 2 }}>
      <View style={{ width: '34%', paddingRight: 12 }}>
        <SkillsSection data={data} theme={theme} variant="stacked" />
        <EducationSection data={data} theme={theme} compact />
        <OptionalSections data={data} theme={theme} />
      </View>
      <View style={{ width: '66%', borderLeftWidth: 1, borderLeftColor: theme.rule, paddingLeft: 14 }}>
        <SummarySection data={data} theme={theme} />
        <ExperienceSection data={data} theme={theme} />
      </View>
    </View>
  </Page>
);

export const LAYOUTS: Record<TemplateLayoutId, FC<TemplateRenderProps>> = {
  classic: ClassicLayout,
  sidebar: SidebarLayout,
  banner: BannerLayout,
  editorial: EditorialLayout,
  compact: CompactLayout,
  grid: GridLayout,
};
