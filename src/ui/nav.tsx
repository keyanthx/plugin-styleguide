/**
 * Left-rail navigation for the five grouped sections.
 */
import { useTheme } from '../context.ts';
import { isUsable, type StyleGuide } from '../model.ts';
import { Icon, type IconName } from './icons.tsx';

export type SectionId = 'direction' | 'tokens' | 'components' | 'guardrails' | 'export';

export interface SectionDef {
  id: SectionId;
  label: string;
  icon: IconName;
}

export const SECTIONS: SectionDef[] = [
  { id: 'direction', label: 'Direction', icon: 'compass' },
  { id: 'tokens', label: 'Tokens', icon: 'square-stack' },
  { id: 'components', label: 'Components', icon: 'layers' },
  { id: 'guardrails', label: 'Guardrails', icon: 'shield' },
  { id: 'export', label: 'Export', icon: 'tray-up' },
];

export function sectionCompleteness(
  guide: StyleGuide
): Record<SectionId, 'full' | 'partial' | 'empty'> {
  const { brand, color, type, layout, components, voice, rules, motion, imagery, a11y } = guide;

  const directionFull = Boolean(
    guide.meta.siteName.trim() &&
      brand.adjectives.some((w) => w.trim()) &&
      brand.direction.trim() &&
      voice.tone.trim()
  );
  const directionPartial = Boolean(
    guide.meta.siteName.trim() ||
    brand.adjectives.some((w) => w.trim()) ||
    brand.direction.trim()
  );

  const tokensFull = Boolean(
    color.bg &&
      color.accent &&
      type.display.family.trim() &&
      type.body.family.trim() &&
      layout.maxWidth.trim()
  );
  const tokensPartial = Boolean(
    color.bg || type.display.family.trim() || type.body.family.trim()
  );

  const componentsFull = Boolean(
    components.buttons.variants.length > 0 &&
      components.links.trim() &&
      components.nav.trim()
  );
  const componentsPartial = Boolean(
    components.buttons.variants.length > 0 ||
      components.links.trim() ||
      components.forms.trim() ||
      components.nav.trim()
  );

  const guardrailsFull = Boolean(
    rules.always.length > 0 &&
      rules.never.length > 0 &&
      motion.effectBudget.trim() &&
      imagery.style.trim()
  );
  const guardrailsPartial = Boolean(
    rules.always.length > 0 ||
      rules.never.length > 0 ||
      motion.effectBudget.trim()
  );

  const exportReady = isUsable(guide);

  return {
    direction: directionFull ? 'full' : directionPartial ? 'partial' : 'empty',
    tokens: tokensFull ? 'full' : tokensPartial ? 'partial' : 'empty',
    components: componentsFull ? 'full' : componentsPartial ? 'partial' : 'empty',
    guardrails: guardrailsFull ? 'full' : guardrailsPartial ? 'partial' : 'empty',
    export: exportReady ? 'full' : 'partial',
  };
}

export interface NavProps {
  active: SectionId;
  onSelect: (id: SectionId) => void;
  completeness: Record<SectionId, 'full' | 'partial' | 'empty'>;
}

export function Nav({ active, onSelect, completeness }: NavProps) {
  const theme = useTheme();

  return (
    <div className="styleg-nav" style={{ background: theme.bgSecondary }}>
      {SECTIONS.map((section) => {
        const isActive = active === section.id;
        const state = completeness[section.id];

        const dotColor =
          state === 'full'
            ? theme.success
            : state === 'partial'
              ? 'var(--warning, #f59e0b)'
              : theme.border;

        return (
          <button
            key={section.id}
            className={`styleg-nav-item${isActive ? ' active' : ''}`}
            style={{
              background: isActive ? theme.bgTertiary : 'transparent',
              color: isActive ? theme.textPrimary : theme.textMuted,
              fontWeight: isActive ? 600 : 400,
              // Active left bar via borderLeft
              borderLeft: isActive ? `2px solid ${theme.accent}` : '2px solid transparent',
            }}
            onClick={() => onSelect(section.id)}
            title={`${section.label}${
              state === 'empty'
                ? ' (empty)'
                : state === 'partial'
                  ? ' (partial)'
                  : ''
            }`}
          >
            <span className="styleg-nav-icon">
              <Icon name={section.icon} size={14} />
            </span>
            <span className="styleg-nav-label">{section.label}</span>
            <span
              className="styleg-nav-dot"
              style={{ background: dotColor }}
            />
          </button>
        );
      })}
    </div>
  );
}
