import type { TemplateLayoutId, TemplateTheme } from '../utils/templates/types';

interface TemplateThumbnailProps {
  theme: TemplateTheme;
  layout: TemplateLayoutId;
}

const Line = ({
  color,
  width,
  height = 2,
  opacity = 0.55,
}: {
  color: string;
  width: string;
  height?: number;
  opacity?: number;
}) => (
  <div
    style={{
      backgroundColor: color,
      width,
      height,
      opacity,
      marginBottom: 3,
      borderRadius: 1,
    }}
  />
);

/**
 * Miniature of the actual layout (not a generic wireframe), drawn with the
 * template's own palette.
 */
export const TemplateThumbnail = ({ theme, layout }: TemplateThumbnailProps) => {
  const frame = (children: React.ReactNode) => (
    <div
      className="w-full h-20 rounded-lg border border-slate-200/50 dark:border-slate-700/50 mb-3 overflow-hidden"
      style={{ backgroundColor: theme.sidebarBackground }}
      aria-hidden="true"
    >
      {children}
    </div>
  );

  switch (layout) {
    case 'sidebar':
      return frame(
        <>
          <div style={{ backgroundColor: theme.accent, height: 10 }} />
          <div className="flex" style={{ height: 'calc(100% - 10px)' }}>
            <div
              className="w-1/3 p-1.5"
              style={{ backgroundColor: theme.sidebarBackground, borderRight: `1px solid ${theme.rule}` }}
            >
              <Line color={theme.accent} width="80%" height={3} />
              <Line color={theme.muted} width="90%" />
              <Line color={theme.muted} width="65%" />
              <Line color={theme.muted} width="75%" />
            </div>
            <div className="flex-1 p-1.5">
              <Line color={theme.name} width="60%" height={3} opacity={0.8} />
              <Line color={theme.muted} width="95%" />
              <Line color={theme.muted} width="85%" />
              <Line color={theme.muted} width="90%" />
            </div>
          </div>
        </>,
      );

    case 'banner':
      return frame(
        <>
          <div style={{ backgroundColor: theme.accent, height: 20, padding: 4 }}>
            <Line color={theme.headerText} width="50%" height={3} opacity={0.95} />
            <Line color={theme.headerText} width="70%" opacity={0.6} />
          </div>
          <div className="p-2">
            <Line color={theme.name} width="40%" height={3} opacity={0.75} />
            <Line color={theme.muted} width="95%" />
            <Line color={theme.muted} width="80%" />
            <Line color={theme.muted} width="88%" />
          </div>
        </>,
      );

    case 'editorial':
      return frame(
        <div className="p-2 flex flex-col items-center">
          <Line color={theme.name} width="45%" height={4} opacity={0.85} />
          <Line color={theme.accent} width="30%" height={2} />
          <div style={{ height: 1, backgroundColor: theme.rule, width: '100%', margin: '3px 0 4px' }} />
          <Line color={theme.muted} width="90%" />
          <Line color={theme.muted} width="80%" />
          <Line color={theme.muted} width="85%" />
        </div>,
      );

    case 'compact':
      return frame(
        <div className="p-1.5">
          <Line color={theme.name} width="40%" height={3} opacity={0.8} />
          <Line color={theme.muted} width="95%" height={1.5} />
          <Line color={theme.muted} width="95%" height={1.5} />
          <Line color={theme.muted} width="90%" height={1.5} />
          <Line color={theme.muted} width="92%" height={1.5} />
          <Line color={theme.muted} width="70%" height={1.5} />
        </div>,
      );

    case 'grid':
      return frame(
        <>
          <div className="flex items-center justify-between p-1.5">
            <Line color={theme.name} width="45%" height={3} opacity={0.8} />
            <div style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: theme.accent }} />
          </div>
          <div className="flex px-1.5">
            <div className="w-1/3 pr-1">
              <Line color={theme.muted} width="90%" />
              <Line color={theme.muted} width="70%" />
            </div>
            <div className="flex-1 pl-1" style={{ borderLeft: `1px solid ${theme.rule}` }}>
              <Line color={theme.muted} width="95%" />
              <Line color={theme.muted} width="85%" />
            </div>
          </div>
        </>,
      );

    case 'timeline':
      return frame(
        <div className="p-2">
          <Line color={theme.name} width="50%" height={3} opacity={0.8} />
          {[0, 1, 2].map((row) => (
            <div key={row} className="flex" style={{ marginTop: 3 }}>
              <div style={{ width: 4, borderRight: `1px solid ${theme.accent}`, marginRight: 4 }}>
                <div
                  style={{
                    width: 4,
                    height: 4,
                    borderRadius: 2,
                    backgroundColor: theme.accent,
                    marginRight: -2.5,
                    marginTop: row === 0 ? 0 : 2,
                  }}
                />
              </div>
              <div style={{ flex: 1 }}>
                <Line color={theme.muted} width="90%" />
                <Line color={theme.muted} width="70%" />
              </div>
            </div>
          ))}
        </div>,
      );

    case 'cards':
      return frame(
        <div className="p-1.5">
          {[0, 1, 2].map((card) => (
            <div
              key={card}
              style={{
                backgroundColor: '#ffffff',
                border: `1px solid ${theme.rule}`,
                borderRadius: 3,
                padding: 3,
                marginBottom: 3,
              }}
            >
              <Line color={theme.accent} width="40%" height={2} />
              <Line color={theme.muted} width="90%" height={1.5} />
            </div>
          ))}
        </div>,
      );

    case 'infographic':
      return frame(
        <>
          <div className="p-1.5">
            <Line color={theme.name} width="50%" height={3} opacity={0.8} />
            <div className="flex" style={{ marginTop: 3, marginBottom: 3 }}>
              {[0, 1, 2, 3].map((box) => (
                <div
                  key={box}
                  style={{
                    flex: 1,
                    border: `1px solid ${theme.rule}`,
                    marginRight: 2,
                    paddingTop: 3,
                    paddingBottom: 3,
                    alignItems: 'center',
                  }}
                >
                  <div style={{ backgroundColor: theme.accent, height: 4, width: 6, marginBottom: 1 }} />
                  <div style={{ backgroundColor: theme.muted, height: 1.5, width: 8, opacity: 0.6 }} />
                </div>
              ))}
            </div>
          </div>
          <div className="flex px-1.5">
            <div className="w-2/3 pr-1">
              <Line color={theme.muted} width="95%" />
              <Line color={theme.muted} width="85%" />
            </div>
            <div className="w-1/3 pl-1" style={{ borderLeft: `1px solid ${theme.rule}` }}>
              <Line color={theme.accent} width="80%" />
              <Line color={theme.muted} width="70%" />
            </div>
          </div>
        </>,
      );

    case 'centered':
      return frame(
        <div className="p-2 flex flex-col items-center">
          <Line color={theme.name} width="50%" height={4} opacity={0.85} />
          <Line color={theme.muted} width="35%" />
          <div style={{ height: 4 }} />
          <Line color={theme.muted} width="85%" />
          <Line color={theme.muted} width="80%" />
          <Line color={theme.muted} width="82%" />
        </div>,
      );

    case 'rail':
      return frame(
        <div className="flex" style={{ height: '100%' }}>
          <div style={{ width: 6, backgroundColor: theme.accent }} />
          <div className="flex-1 p-2">
            <Line color={theme.name} width="55%" height={4} opacity={0.85} />
            <Line color={theme.muted} width="90%" />
            <Line color={theme.muted} width="80%" />
            <Line color={theme.muted} width="85%" />
          </div>
        </div>,
      );

    case 'split':
      return frame(
        <>
          <div className="flex items-center justify-between p-1.5" style={{ borderBottom: `1px solid ${theme.rule}` }}>
            <div>
              <Line color={theme.name} width="60%" height={3} opacity={0.85} />
              <Line color={theme.muted} width="40%" />
            </div>
            <div style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: theme.accent }} />
          </div>
          <div className="flex p-1.5">
            <div className="w-1/2 pr-1">
              <Line color={theme.muted} width="95%" />
              <Line color={theme.muted} width="85%" />
            </div>
            <div className="w-1/2 pl-1">
              <Line color={theme.accent} width="90%" />
              <Line color={theme.muted} width="80%" />
            </div>
          </div>
        </>,
      );

    case 'classic':
    default:
      return frame(
        <>
          <div style={{ backgroundColor: theme.accent, height: 12 }} />
          <div className="p-2">
            <Line color={theme.name} width="55%" height={4} opacity={0.8} />
            <Line color={theme.muted} width="85%" />
            <Line color={theme.muted} width="75%" />
            <Line color={theme.muted} width="80%" />
          </div>
        </>,
      );
  }
};
