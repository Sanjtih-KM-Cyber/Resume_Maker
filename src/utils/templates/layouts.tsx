import type { FC, ReactNode } from 'react';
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
  OrderedSections,
  SectionTitle,
  SkillsSection,
  SummarySection,
  contactParts,
  displayName,
} from './primitives';

const hasSkills = (data: TemplateRenderProps['data']) =>
  (data.skills?.coreExpertise?.length ?? 0) +
    (data.skills?.technicalTools?.length ?? 0) +
    (data.skills?.methodologies?.length ?? 0) >
  0;

const hasExtras = (data: TemplateRenderProps['data']) =>
  Boolean(
    data.certifications?.length ||
      data.projects?.length ||
      data.languages?.length
  );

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
    <OrderedSections data={data} theme={theme} />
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
    <OrderedSections data={data} theme={theme} skillsVariant="inline" />
  </Page>
);

/** Dense single column for ATS parsers and one-page resumes. */
export const CompactLayout = ({ data, theme }: TemplateRenderProps) => (
  <Page size="A4" style={{ ...pageStyle(theme), padding: 30 }}>
    <HeaderLeft data={data} theme={theme} />
    <OrderedSections data={data} theme={theme} compact skillsVariant="inline" />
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
        <OrderedSections data={data} theme={theme} />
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

/** Section label in a left gutter, content on the right. */
const GutterRow = ({
  label,
  theme,
  children,
}: {
  label: string;
  theme: TemplateTheme;
  children: ReactNode;
}) => (
  <View style={{ flexDirection: 'row', marginBottom: 6 }}>
    <Text
      style={{
        width: 66,
        paddingRight: 8,
        fontFamily: theme.headingFontFamily,
        fontSize: 7.6,
        color: theme.accent,
        letterSpacing: theme.headingLetterSpacing,
      }}
    >
      {label.toUpperCase()}
    </Text>
    <View style={{ flex: 1 }}>{children}</View>
  </View>
);

export const GutterLayout = ({ data, theme }: TemplateRenderProps) => (
  <Page size="A4" style={{ ...pageStyle(theme), padding: 38 }}>
    <HeaderLeft data={data} theme={theme} />
    <View style={{ marginTop: 6 }}>
      <GutterRow label="Profile" theme={theme}>
        <SummarySection data={data} theme={theme} title="" />
      </GutterRow>
      <GutterRow label="Experience" theme={theme}>
        <ExperienceSection data={data} theme={theme} title="" />
      </GutterRow>
      <GutterRow label="Education" theme={theme}>
        <EducationSection data={data} theme={theme} title="" />
      </GutterRow>
      <GutterRow label="Skills" theme={theme}>
        <SkillsSection data={data} theme={theme} variant="labeled" title="" />
      </GutterRow>
      <GutterRow label="Extras" theme={theme}>
        <OptionalSections data={data} theme={theme} />
      </GutterRow>
    </View>
  </Page>
);

const Band = ({ theme, children }: { theme: TemplateTheme; children: ReactNode }) => (
  <View
    style={{
      backgroundColor: theme.sidebarBackground,
      paddingVertical: 8,
      paddingHorizontal: 12,
      marginBottom: 8,
    }}
  >
    {children}
  </View>
);

export const BandedLayout = ({ data, theme }: TemplateRenderProps) => (
  <Page size="A4" style={{ ...pageStyle(theme), padding: 34 }}>
    <HeaderLeft data={data} theme={theme} />
    {data.professionalSummary?.trim() ? (
      <Band theme={theme}><SummarySection data={data} theme={theme} /></Band>
    ) : null}
    {data.workExperience?.length ? (
      <Band theme={theme}><ExperienceSection data={data} theme={theme} /></Band>
    ) : null}
    {data.education?.length ? (
      <Band theme={theme}><EducationSection data={data} theme={theme} /></Band>
    ) : null}
    {hasSkills(data) ? (
      <Band theme={theme}><SkillsSection data={data} theme={theme} variant="labeled" /></Band>
    ) : null}
    {hasExtras(data) ? (
      <Band theme={theme}><OptionalSections data={data} theme={theme} /></Band>
    ) : null}
  </Page>
);

export const MastheadLayout = ({ data, theme }: TemplateRenderProps) => (
  <Page size="A4" style={{ ...pageStyle(theme), padding: 40 }}>
    <View style={{ alignItems: 'center', paddingBottom: 5 }}>
      <Text style={{ fontFamily: theme.headingFontFamily, fontSize: 28, color: theme.name, letterSpacing: 1 }}>
        {displayName(data, theme)}
      </Text>
      {data.contactInfo.targetTitle ? (
        <Text style={{ fontSize: 8.5, letterSpacing: 2, color: theme.accent, marginTop: 2 }}>
          {data.contactInfo.targetTitle.toUpperCase()}
        </Text>
      ) : null}
      <Text style={{ fontSize: 7.8, color: theme.muted, marginTop: 4 }}>
        {contactParts(data).join('  •  ')}
      </Text>
    </View>
    <View style={{ borderTopWidth: 2.5, borderTopColor: theme.text, borderBottomWidth: 0.8, borderBottomColor: theme.text, height: 4, marginBottom: 4 }} />
    <OrderedSections data={data} theme={theme} />
  </Page>
);

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

export const MonogramLayout = ({ data, theme }: TemplateRenderProps) => (
  <Page size="A4" style={{ ...pageStyle(theme), padding: 44 }}>
    <View style={{ alignItems: 'center', marginBottom: 8 }}>
      <View
        style={{
          width: 42,
          height: 42,
          borderRadius: 21,
          borderWidth: 1,
          borderColor: theme.accent,
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 6,
        }}
      >
        <Text style={{ fontFamily: theme.headingFontFamily, fontSize: 15, color: theme.accent }}>
          {initials(data.contactInfo.fullName || 'Your Name')}
        </Text>
      </View>
      <Text style={{ fontFamily: theme.headingFontFamily, fontSize: 20, color: theme.name }}>
        {displayName(data, theme)}
      </Text>
      {data.contactInfo.targetTitle ? (
        <Text style={{ fontSize: 9.5, color: theme.accent, marginTop: 2 }}>
          {data.contactInfo.targetTitle}
        </Text>
      ) : null}
      <Text style={{ fontSize: 7.8, color: theme.muted, marginTop: 4, textAlign: 'center' }}>
        {contactParts(data).join('   •   ')}
      </Text>
    </View>
    <OrderedSections data={data} theme={theme} skillsVariant="inline" />
  </Page>
);

const Card = ({ theme, children }: { theme: TemplateTheme; children: ReactNode }) => (
  <View
    style={{
      backgroundColor: '#ffffff',
      borderWidth: 1,
      borderColor: theme.rule,
      borderRadius: 8,
      padding: 10,
      marginBottom: 8,
    }}
  >
    {children}
  </View>
);

/** Modular card dashboard: each section is its own rounded card. */
export const CardsLayout = ({ data, theme }: TemplateRenderProps) => (
  <Page size="A4" style={{ ...pageStyle(theme), backgroundColor: theme.sidebarBackground, padding: 26 }}>
    <HeaderLeft data={data} theme={theme} />
    {data.professionalSummary?.trim() ? (
      <Card theme={theme}><SummarySection data={data} theme={theme} /></Card>
    ) : null}
    {data.workExperience?.length ? (
      <Card theme={theme}><ExperienceSection data={data} theme={theme} /></Card>
    ) : null}
    {data.education?.length ? (
      <Card theme={theme}><EducationSection data={data} theme={theme} /></Card>
    ) : null}
    {hasSkills(data) ? (
      <Card theme={theme}><SkillsSection data={data} theme={theme} variant="labeled" /></Card>
    ) : null}
    {hasExtras(data) ? (
      <Card theme={theme}><OptionalSections data={data} theme={theme} /></Card>
    ) : null}
  </Page>
);

const StatBox = ({ label, value, theme }: { label: string; value: string; theme: TemplateTheme }) => (
  <View
    style={{
      flex: 1,
      borderWidth: 1,
      borderColor: theme.rule,
      borderRadius: 4,
      paddingVertical: 8,
      alignItems: 'center',
      marginRight: 6,
    }}
  >
    <Text style={{ fontFamily: theme.headingFontFamily, fontSize: 15, color: theme.accent }}>{value}</Text>
    <Text style={{ fontSize: 6.5, color: theme.muted, letterSpacing: 0.6, marginTop: 1 }}>
      {label.toUpperCase()}
    </Text>
  </View>
);

/** Header followed by a metric strip, then a split body. */
export const InfographicLayout = ({ data, theme }: TemplateRenderProps) => {
  const stats: [string, string][] = [
    ['Roles', String(data.workExperience?.length ?? 0)],
    ['Companies', String(new Set((data.workExperience ?? []).map((w) => w.company.toLowerCase()).filter(Boolean)).size)],
    ['Skills', String(
      (data.skills?.coreExpertise?.length ?? 0) +
        (data.skills?.technicalTools?.length ?? 0) +
        (data.skills?.methodologies?.length ?? 0)
    )],
    ['Credentials', String((data.certifications?.length ?? 0) + (data.education?.length ?? 0))],
  ];

  return (
    <Page size="A4" style={{ ...pageStyle(theme), padding: 34 }}>
      <HeaderLeft data={data} theme={theme} />
      <View style={{ flexDirection: 'row', marginBottom: 6 }}>
        {stats.map(([label, value]) => (
          <StatBox key={label} label={label} value={value} theme={theme} />
        ))}
      </View>
      <View style={{ flexDirection: 'row' }}>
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
};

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
  gutter: GutterLayout,
  banded: BandedLayout,
  cards: CardsLayout,
  infographic: InfographicLayout,
  masthead: MastheadLayout,
  monogram: MonogramLayout,
};

