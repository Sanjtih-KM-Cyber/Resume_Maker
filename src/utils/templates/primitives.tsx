import type { ReactNode } from 'react';
import { Image, Text, View } from '@react-pdf/renderer';
import type { ResumeData, WorkExperience } from '../../../shared/resume';
import type { TemplateTheme } from './types';

/**
 * Shared resume building blocks. Every template is composed from these, so a
 * fix here applies to the whole catalog.
 */

export const contactParts = (data: ResumeData): string[] =>
  [
    data.contactInfo.email,
    data.contactInfo.phone,
    data.contactInfo.location,
    data.linkedinUrl,
    data.portfolioUrl,
  ].filter((part): part is string => Boolean(part && part.trim()));

export const Photo = ({
  data,
  theme,
  size = 64,
}: {
  data: ResumeData;
  theme: TemplateTheme;
  size?: number;
}) => {
  if (!theme.photo || data.preferences?.showPhoto === false || !data.profileImageBase64) return null;
  return (
    <Image
      src={data.profileImageBase64}
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        objectFit: 'cover',
        marginLeft: 14,
      }}
    />
  );
};

export const SectionTitle = ({ children, theme }: { children: string; theme: TemplateTheme }) => {
  if (!children) return null;

  const label = theme.headingTransform === 'uppercase' ? children.toUpperCase() : children;
  const textStyle = {
    fontFamily: theme.headingFontFamily,
    fontSize: 9.5,
    color: theme.accent,
    letterSpacing: theme.headingLetterSpacing,
  };

  if (theme.sectionStyle === 'bar') {
    return (
      <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 11, marginBottom: 5 }}>
        <View style={{ width: 3, height: 10, backgroundColor: theme.accent, marginRight: 6 }} />
        <Text style={textStyle}>{label}</Text>
      </View>
    );
  }

  if (theme.sectionStyle === 'underline') {
    return (
      <View style={{ marginTop: 11, marginBottom: 5, borderBottomWidth: 1, borderBottomColor: theme.accent, paddingBottom: 2 }}>
        <Text style={textStyle}>{label}</Text>
      </View>
    );
  }

  if (theme.sectionStyle === 'plain') {
    return <Text style={{ ...textStyle, marginTop: 11, marginBottom: 3 }}>{label}</Text>;
  }

  if (theme.sectionStyle === 'double') {
    return (
      <View style={{ marginTop: 11, marginBottom: 5 }}>
        <Text style={textStyle}>{label}</Text>
        <View style={{ borderBottomWidth: 1, borderBottomColor: theme.accent, marginTop: 2 }} />
        <View style={{ borderBottomWidth: 1, borderBottomColor: theme.accent, marginTop: 1.5 }} />
      </View>
    );
  }

  if (theme.sectionStyle === 'tag') {
    return (
      <View style={{ flexDirection: 'row', marginTop: 11, marginBottom: 5 }}>
        <Text
          style={{
            ...textStyle,
            color: theme.headerText,
            backgroundColor: theme.accent,
            paddingVertical: 1.5,
            paddingHorizontal: 5,
            borderRadius: 2,
          }}
        >
          {label}
        </Text>
      </View>
    );
  }

  return (
    <View style={{ marginTop: 11, marginBottom: 5, borderBottomWidth: 1, borderBottomColor: theme.rule, paddingBottom: 2 }}>
      <Text style={textStyle}>{label}</Text>
    </View>
  );
};

const BULLET_MARKS: Record<TemplateTheme['bullet'], string> = {
  dot: '•',
  dash: '–',
  square: '▪',
  arrow: '→',
};

export const bulletMark = (theme: TemplateTheme): string => BULLET_MARKS[theme.bullet];

export const displayName = (data: ResumeData, theme: TemplateTheme): string => {
  const name = data.contactInfo.fullName || 'Your Name';
  return theme.nameTransform === 'upper' ? name.toUpperCase() : name;
};

export const HeaderLeft = ({ data, theme }: { data: ResumeData; theme: TemplateTheme }) => (
  <View style={{ marginBottom: 4 }}>
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      <View
        style={{
          flex: 1,
          alignItems: theme.headerAlign === 'center' ? 'center' : 'flex-start',
        }}
      >
        <Text
          style={{
            fontFamily: theme.headingFontFamily,
            fontSize: 22,
            color: theme.name,
            letterSpacing: 0.2,
            textAlign: theme.headerAlign,
          }}
        >
          {displayName(data, theme)}
        </Text>
        {data.contactInfo.targetTitle ? (
          <Text style={{ fontSize: 10.5, color: theme.accent, marginTop: 3, textAlign: theme.headerAlign }}>
            {data.contactInfo.targetTitle}
          </Text>
        ) : null}
        <Text style={{ fontSize: 8.5, color: theme.muted, marginTop: 5, textAlign: theme.headerAlign }}>
          {contactParts(data).join('   •   ')}
        </Text>
      </View>
      <Photo data={data} theme={theme} size={56} />
    </View>
  </View>
);

export const HeaderCentered = ({ data, theme }: { data: ResumeData; theme: TemplateTheme }) => (
  <View style={{ alignItems: 'center', marginBottom: 4 }}>
    <Text style={{ fontFamily: theme.headingFontFamily, fontSize: 24, color: theme.name }}>
      {data.contactInfo.fullName || 'Your Name'}
    </Text>
    {data.contactInfo.targetTitle ? (
      <Text style={{ fontSize: 10.5, color: theme.accent, marginTop: 3, letterSpacing: 1 }}>
        {data.contactInfo.targetTitle}
      </Text>
    ) : null}
    <Text style={{ fontSize: 8, color: theme.muted, marginTop: 5, textAlign: 'center' }}>
      {contactParts(data).join('   •   ')}
    </Text>
  </View>
);

export const HeaderBanner = ({ data, theme }: { data: ResumeData; theme: TemplateTheme }) => (
  <View
    style={{
      backgroundColor: theme.headerBackground,
      paddingVertical: 22,
      paddingHorizontal: 26,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    }}
  >
    <View style={{ flex: 1 }}>
      <Text style={{ fontFamily: theme.headingFontFamily, fontSize: 24, color: theme.headerText }}>
        {data.contactInfo.fullName || 'Your Name'}
      </Text>
      {data.contactInfo.targetTitle ? (
        <Text style={{ fontSize: 10.5, color: theme.headerText, opacity: 0.85, marginTop: 3 }}>
          {data.contactInfo.targetTitle}
        </Text>
      ) : null}
      <Text style={{ fontSize: 8, color: theme.headerText, opacity: 0.75, marginTop: 6 }}>
        {contactParts(data).join('   •   ')}
      </Text>
    </View>
    <Photo data={data} theme={theme} size={62} />
  </View>
);

export const HeaderSplit = ({ data, theme }: { data: ResumeData; theme: TemplateTheme }) => (
  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
    <View style={{ flex: 1 }}>
      <Text style={{ fontFamily: theme.headingFontFamily, fontSize: 23, color: theme.name }}>
        {data.contactInfo.fullName || 'Your Name'}
      </Text>
      {data.contactInfo.targetTitle ? (
        <Text style={{ fontSize: 10.5, color: theme.accent, marginTop: 3 }}>
          {data.contactInfo.targetTitle}
        </Text>
      ) : null}
      <Text style={{ fontSize: 8.5, color: theme.muted, marginTop: 5 }}>
        {contactParts(data).join('   •   ')}
      </Text>
    </View>
    <Photo data={data} theme={theme} size={68} />
  </View>
);

export const ContactBlock = ({ data, theme }: { data: ResumeData; theme: TemplateTheme }) => {
  const parts = contactParts(data);
  if (!parts.length) return null;
  return (
    <View>
      <SectionTitle theme={theme}>Contact</SectionTitle>
      {parts.map((part, index) => (
        <Text key={index} style={{ fontSize: 8, color: theme.text, marginBottom: 2 }}>
          {part}
        </Text>
      ))}
    </View>
  );
};

export const SummarySection = ({
  data,
  theme,
  title = 'Profile',
}: {
  data: ResumeData;
  theme: TemplateTheme;
  title?: string;
}) => {
  if (!data.professionalSummary?.trim()) return null;
  return (
    <View>
      <SectionTitle theme={theme}>{title}</SectionTitle>
      <Text style={{ fontSize: 8.8, lineHeight: 1.45, color: theme.text }}>
        {data.professionalSummary}
      </Text>
    </View>
  );
};

/** One work entry, shared by the standard and timeline layouts. */
export const ExperienceEntry = ({
  work,
  theme,
  compact = false,
}: {
  work: WorkExperience;
  theme: TemplateTheme;
  compact?: boolean;
}) => (
  <View style={{ marginBottom: compact ? 5 : 8 }} break={work.pageBreakBefore ? true : undefined}>
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
      <Text style={{ fontFamily: theme.headingFontFamily, fontSize: 9.3, color: theme.name, flex: 1 }}>
        {work.roleTitle || 'Role'}
      </Text>
      <Text style={{ fontSize: 7.8, color: theme.muted }}>{work.dates}</Text>
    </View>
    <Text style={{ fontSize: 8.3, color: theme.accent, marginBottom: 2 }}>
      {[work.company, work.location].filter(Boolean).join(' · ')}
    </Text>
    {(work.bullets || []).map((bullet, bulletIndex) => (
      <View key={bulletIndex} style={{ flexDirection: 'row', marginBottom: 1.5 }}>
        {/* Built-in font: a custom body font may not contain the bullet glyph. */}
        <Text style={{ fontFamily: 'Helvetica', fontSize: 8.5, color: theme.accent, width: 8 }}>{bulletMark(theme)}</Text>
        <Text style={{ flex: 1, fontSize: 8.5, lineHeight: 1.4, color: theme.text }}>
          {bullet}
        </Text>
      </View>
    ))}
  </View>
);

export const ExperienceSection = ({
  data,
  theme,
  compact = false,
  title = 'Experience',
}: {
  data: ResumeData;
  theme: TemplateTheme;
  compact?: boolean;
  title?: string;
}) => {
  if (!data.workExperience?.length) return null;

  return (
    <View>
      <SectionTitle theme={theme}>{title}</SectionTitle>
      {data.workExperience.map((work, index) => (
        <ExperienceEntry key={index} work={work} theme={theme} compact={compact} />
      ))}
    </View>
  );
};

export const EducationSection = ({
  data,
  theme,
  compact = false,
  title = 'Education',
}: {
  data: ResumeData;
  theme: TemplateTheme;
  compact?: boolean;
  title?: string;
}) => {
  if (!data.education?.length) return null;

  return (
    <View>
      <SectionTitle theme={theme}>{title}</SectionTitle>
      {data.education.map((education, index) => (
        <View
          key={index}
          style={{ marginBottom: compact ? 3 : 4 }}
          break={education.pageBreakBefore ? true : undefined}
        >
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <Text style={{ fontFamily: theme.headingFontFamily, fontSize: 8.8, color: theme.name, flex: 1 }}>
              {education.institution}
            </Text>
            <Text style={{ fontSize: 7.8, color: theme.muted }}>{education.graduationYear}</Text>
          </View>
          {education.degree ? (
            <Text style={{ fontSize: 8.2, color: theme.muted }}>{education.degree}</Text>
          ) : null}
        </View>
      ))}
    </View>
  );
};

type SkillsVariant = 'labeled' | 'inline' | 'chips' | 'stacked';

export const SkillsSection = ({
  data,
  theme,
  variant = 'labeled',
  title = 'Skills',
}: {
  data: ResumeData;
  theme: TemplateTheme;
  variant?: SkillsVariant;
  title?: string;
}) => {
  const rows = (
    [
      ['Core Expertise', data.skills?.coreExpertise ?? []],
      ['Technical Tools', data.skills?.technicalTools ?? []],
      ['Methodologies', data.skills?.methodologies ?? []],
    ] as [string, string[]][]
  ).filter(([, values]) => values.length > 0);

  if (!rows.length) return null;

  if (variant === 'inline') {
    return (
      <View>
        <SectionTitle theme={theme}>{title}</SectionTitle>
        <Text style={{ fontSize: 8.4, color: theme.text, lineHeight: 1.5 }}>
          {rows.flatMap(([, values]) => values).join('  ·  ')}
        </Text>
      </View>
    );
  }

  if (variant === 'chips') {
    return (
      <View>
        <SectionTitle theme={theme}>{title}</SectionTitle>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {rows.flatMap(([, values]) => values).map((value, index) => (
            <Text
              key={index}
              style={{
                fontSize: 7.4,
                color: theme.accent,
                borderWidth: 0.5,
                borderColor: theme.rule,
                backgroundColor: theme.sidebarBackground,
                borderRadius: 2,
                paddingVertical: 1.5,
                paddingHorizontal: 4,
                marginRight: 4,
                marginBottom: 4,
              }}
            >
              {value}
            </Text>
          ))}
        </View>
      </View>
    );
  }

  if (variant === 'stacked') {
    return (
      <View>
        <SectionTitle theme={theme}>{title}</SectionTitle>
        {rows.map(([label, values]) => (
          <View key={label} style={{ marginBottom: 4 }}>
            <Text style={{ fontFamily: theme.headingFontFamily, fontSize: 7.8, color: theme.accent, marginBottom: 1 }}>
              {label}
            </Text>
            <Text style={{ fontSize: 7.8, color: theme.text, lineHeight: 1.4 }}>
              {values.join(', ')}
            </Text>
          </View>
        ))}
      </View>
    );
  }

  return (
    <View>
      <SectionTitle theme={theme}>{title}</SectionTitle>
      {rows.map(([label, values]) => (
        <Text key={label} style={{ fontSize: 8.4, marginBottom: 2, color: theme.text }}>
          <Text style={{ fontFamily: theme.headingFontFamily, color: theme.accent }}>{label}: </Text>
          {values.join(', ')}
        </Text>
      ))}
    </View>
  );
};

type SectionKey = 'summary' | 'experience' | 'education' | 'skills' | 'extras';

const SECTION_ORDERS: Record<TemplateTheme['sectionOrder'], SectionKey[]> = {
  standard: ['summary', 'experience', 'education', 'skills', 'extras'],
  'skills-first': ['skills', 'summary', 'experience', 'education', 'extras'],
  'education-first': ['education', 'skills', 'experience', 'summary', 'extras'],
  'experience-first': ['experience', 'summary', 'skills', 'education', 'extras'],
  'summary-last': ['experience', 'education', 'skills', 'summary', 'extras'],
};

/**
 * Renders the body sections in the order chosen by the theme, so two templates
 * on the same layout can still differ structurally.
 */
export const OrderedSections = ({
  data,
  theme,
  compact = false,
  skillsVariant = 'labeled',
}: {
  data: ResumeData;
  theme: TemplateTheme;
  compact?: boolean;
  skillsVariant?: SkillsVariant;
}) => {
  const blocks: Record<SectionKey, ReactNode> = {
    summary: <SummarySection data={data} theme={theme} />,
    experience: <ExperienceSection data={data} theme={theme} compact={compact} />,
    education: <EducationSection data={data} theme={theme} compact={compact} />,
    skills: <SkillsSection data={data} theme={theme} variant={skillsVariant} />,
    extras: <OptionalSections data={data} theme={theme} />,
  };

  return (
    <>
      {SECTION_ORDERS[theme.sectionOrder].map((key) => (
        <View key={key}>{blocks[key]}</View>
      ))}
    </>
  );
};

export const OptionalSections = ({
  data,
  theme,
}: {
  data: ResumeData;
  theme: TemplateTheme;
}) => (
  <>
    {data.preferences?.showCertifications !== false && data.certifications?.length ? (
      <View>
        <SectionTitle theme={theme}>Certifications</SectionTitle>
        {data.certifications.map((certification, index) => (
          <Text key={index} style={{ fontSize: 8.3, color: theme.text, marginBottom: 1.5 }}>
            <Text style={{ fontFamily: 'Helvetica' }}>{bulletMark(theme)}</Text> {certification}
          </Text>
        ))}
      </View>
    ) : null}

    {data.preferences?.showProjects !== false && data.projects?.length ? (
      <View>
        <SectionTitle theme={theme}>Projects</SectionTitle>
        {data.projects.map((project, index) => (
          <View key={index} style={{ marginBottom: 4 }}>
            <Text style={{ fontFamily: theme.headingFontFamily, fontSize: 8.5, color: theme.name }}>
              {project.title}
            </Text>
            <Text style={{ fontSize: 8, color: theme.muted, lineHeight: 1.4 }}>
              {project.description}
            </Text>
          </View>
        ))}
      </View>
    ) : null}

    {data.preferences?.showLanguages !== false && data.languages?.length ? (
      <View>
        <SectionTitle theme={theme}>Languages</SectionTitle>
        <Text style={{ fontSize: 8.3, color: theme.text }}>{data.languages.join('  ·  ')}</Text>
      </View>
    ) : null}
  </>
);
