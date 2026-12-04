'use client';
import { useSimulationStore } from '@/store/simulation';
import { useT, type UiKey } from '@/lib/i18n';

const MODULES: { id: string; key: UiKey; shortLabel: string; activeColor: string; dimColor: string }[] = [
  { id: 'hub',        key: 'navHub',     shortLabel: 'HUB',  activeColor: '#00d47e',  dimColor: '#00d47e40' },
  { id: 'gauntlet',   key: 'navChair',   shortLabel: '20s',  activeColor: '#ff1a2e',  dimColor: '#ff1a2e55' },
  { id: 'local',      key: 'navCity',    shortLabel: 'CITY', activeColor: '#ffaa00',  dimColor: '#ffaa0055' },
  { id: 'ratchet',    key: 'navRatchet', shortLabel: 'EW',   activeColor: '#c084fc',  dimColor: '#c084fc55' },
  { id: 'pipeline',   key: 'navM1',      shortLabel: 'M1',   activeColor: '#38bdf8',  dimColor: '#38bdf840' },
  { id: 'lavender',   key: 'navM2',      shortLabel: 'M2',   activeColor: '#ffaa00',  dimColor: '#ffaa0040' },
  { id: 'habsora',    key: 'navM3',      shortLabel: 'M3',   activeColor: '#ff6600',  dimColor: '#ff660040' },
  { id: 'daddy',      key: 'navM4',      shortLabel: 'M4',   activeColor: '#ff1a2e',  dimColor: '#ff1a2e40' },
  { id: 'human',      key: 'navM5',      shortLabel: 'M5',   activeColor: '#ffaa00',  dimColor: '#ffaa0040' },
  { id: 'compliance', key: 'navM6',      shortLabel: 'M6',   activeColor: '#00d47e',  dimColor: '#00d47e40' },
];

export function ModuleNav() {
  const t = useT();
  const activeModule = useSimulationStore((s) => s.activeModule);
  const setActiveModule = useSimulationStore((s) => s.setActiveModule);

  return (
    <div
      className="flex items-center overflow-x-auto"
      style={{
        background: 'rgba(4,6,12,0.7)',
        border: '1px solid rgba(26,37,53,0.6)',
        borderRadius: 6,
        padding: '2px 4px',
        gap: 2,
        maxWidth: '100%',
        scrollbarWidth: 'none',
      }}
    >
      {MODULES.map((mod) => {
        const isActive = activeModule === mod.id;
        return (
          <button
            key={mod.id}
            onClick={() => setActiveModule(mod.id)}
            style={{
              padding: '3px 7px',
              borderRadius: 4,
              fontSize: 8.5,
              fontWeight: 700,
              letterSpacing: '0.05em',
              textTransform: 'uppercase',
              whiteSpace: 'nowrap',
              cursor: 'pointer',
              transition: 'all 0.18s',
              fontFamily: 'inherit',
              border: isActive ? `1px solid ${mod.dimColor}` : '1px solid transparent',
              background: isActive ? `${mod.activeColor}18` : 'transparent',
              color: isActive ? mod.activeColor : '#7c93aa',
              boxShadow: isActive ? `0 0 8px ${mod.activeColor}22` : 'none',
            }}
            onMouseEnter={(e) => {
              if (!isActive) {
                e.currentTarget.style.color = '#d4dee8';
                e.currentTarget.style.background = 'rgba(26,37,53,0.45)';
              }
            }}
            onMouseLeave={(e) => {
              if (!isActive) {
                e.currentTarget.style.color = '#7c93aa';
                e.currentTarget.style.background = 'transparent';
              }
            }}
          >
            <span className="hidden xl:inline">{t(mod.key)}</span>
            <span className="xl:hidden">{mod.shortLabel}</span>
          </button>
        );
      })}
    </div>
  );
}
