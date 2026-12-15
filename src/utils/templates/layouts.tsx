import type { FC } from 'react';
import { Page, Text, View } from '@react-pdf/renderer';
import type { TemplateLayoutId, TemplateRenderProps, TemplateTheme } from './types';
import {
  ContactBlock,
  EducationSection,
  ExperienceEntry,
  ExperienceSection,
  HeaderBanner,
  HeaderCentered,
  HeaderLeft,
  HeaderSplit,
  OptionalSections,
  SectionTitle,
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

/** Experience as a vertical timeline. */
export const TimelineLayout = ({ data, theme }: TemplateRenderProps) => (
  <Page size="A4" style={{ ...pageStyle(theme), padding: 40 }}>
    <HeaderLeft data={data} theme={theme} />
    <SummarySection data={data} theme={theme} />

    {data.workExperience?.length ? (
      <View>
        <SectionTitle theme={theme}>Experience</SectionTitle>
        {data.workExperience.map((work, index) => (
          <View key={index} style={{ flexDirection: 'row' }}>
            <View style={{ width: 14, alignItems: 'center' }}>
              <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: theme.accent, marginTop: 4 }} />
              <View style={{ width: 1, flexGrow: 1, backgroundColor: theme.rule, marginTop: 2 }} />
            </View>
            <View style={{ flex: 1, paddingLeft: 4 }}>
              <ExperienceEntry work={work} theme={theme} />
            </View>
          </View>
        ))}
      </View>
    ) : null}

    <EducationSection data={data} theme={theme} />
    <SkillsSection data={data} theme={theme} variant="labeled" />
    <OptionalSections data={data} theme={theme} />
  </Page>
);

/** Centered, minimal, no rules. */
export const CenteredLayout = ({ data, theme }: TemplateRenderProps) => (
  <Page size="A4" style={{ ...pageStyle(theme), padding: 48 }}>
    <HeaderCentered data={data} theme={theme} />
    <SummarySection data={data} theme={theme} />
    <ExperienceSection data={data} theme={theme} />
    <EducationSection data={data} theme={theme} />
    <SkillsSection data={data} theme={theme} variant="inline" />
    <OptionalSections data={data} theme={theme} />
  </Page>
);

/** Accent rail down the full left edge. */
export const RailLayout = ({ data, theme }: TemplateRenderProps) => (
  <Page size="A4" style={{ ...pageStyle(theme), paddingLeft: 0 }}>
    <View style={{ flexDirection: 'row', flexGrow: 1 }}>
      <View fixed style={{ width: 10, backgroundColor: theme.accent }} />
      <View style={{ flex: 1, paddingVertical: 34, paddingHorizontal: 30 }}>
        <HeaderLeft data={data} theme={theme} />
        <SummarySection data={data} theme={theme} />
        <ExperienceSection data={data} theme={theme} />
        <EducationSection data={data} theme={theme} />
        <SkillsSection data={data} theme={theme} variant="labeled" />
        <OptionalSections data={data} theme={theme} />
      </View>
    </View>
  </Page>
);

/** 64/36 split: history on the left, skills and education in the right aside. */
export const SplitLayout = ({ data, theme }: TemplateRenderProps) => (
  <Page size="A4" style={{ ...pageStyle(theme), padding: 36 }}>
    <HeaderSplit data={data} theme={theme} />
    <View style={{ flexDirection: 'row', marginTop: 2 }}>
      <View style={{ width: '64%', paddingRight: 14 }}>
        <SummarySection data={data} theme={theme} />
        <ExperienceSection data={data} theme={theme} />
      </View>
      <View style={{ width: '36%', paddingLeft: 14, borderLeftWidth: 1, borderLeftColor: theme.rule }}>
        <SkillsSection data={data} theme={theme} variant="stacked" />
        <EducationSection data={data} theme={theme} compact />
        <OptionalSections data={data} theme={theme} />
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
  timeline: TimelineLayout,
  centered: CenteredLayout,
  rail: RailLayout,
  split: SplitLayout,
};
