'use client';
import { useState } from 'react';
import { useMapLayerStore } from '@/store/mapLayers';
import { useT } from '@/lib/i18n';
import { Layers, ChevronRight, Eye, EyeOff, Radio, Target, Shield, Map, Crosshair, Search, X } from 'lucide-react';
import clsx from 'clsx';

interface LayerGroup {
  key: keyof ReturnType<typeof useMapLayerStore.getState>['layers'];
  label: string;
  icon: React.ReactNode;
  subLayers: { key: string; label: string }[];
}

const LAYER_GROUPS: LayerGroup[] = [
  {
    key: 'isrAssets',
    label: 'ISR ASSETS',
    icon: <Radio className="w-3 h-3" />,
    subLayers: [
      { key: 'isr.droneTracks', label: 'Asset tracks & routes' },
      { key: 'isr.satCoverage', label: 'FOB / C2 origin node' },
      { key: 'isr.sigintArea', label: 'SIGINT / sensor arcs' },
    ],
  },
  {
    key: 'threatAnalysis',
    label: 'THREAT ANALYSIS',
    icon: <Target className="w-3 h-3" />,
    subLayers: [
      { key: 'threat.rangeRadials', label: 'Threat range radials' },
      { key: 'threat.hostileZone', label: 'Danger / caution rings' },
      { key: 'threat.cdeRings', label: 'Lethal / CDE ring' },
    ],
  },
  {
    key: 'targeting',
    label: 'TARGETING',
    icon: <Crosshair className="w-3 h-3" />,
    subLayers: [
      { key: 'target.primaryMarker', label: 'Primary target reticle' },
      { key: 'target.secondaryMarkers', label: 'Strike / laser vectors' },
      { key: 'target.patternTracks', label: 'Pattern-of-life tracks' },
    ],
  },
  {
    key: 'battlefield',
    label: 'BATTLEFIELD GEOMETRY',
    icon: <Shield className="w-3 h-3" />,
    subLayers: [
      { key: 'battle.engagementZone', label: 'Engagement zone' },
      { key: 'battle.sensorFans', label: 'Live drone sensor cones' },
      { key: 'battle.approachVectors', label: 'COA approach vectors' },
    ],
  },
  {
    key: 'reference',
    label: 'REFERENCE',
    icon: <Map className="w-3 h-3" />,
    subLayers: [
      { key: 'ref.civilianInfra', label: 'Civilian infrastructure' },
      { key: 'ref.noStrikeZones', label: 'No-strike zones (IHL)' },
    ],
  },
];

export function TacticalLayersPanel() {
  const t = useT();
  const { layers, subLayers, panelOpen, toggleLayer, toggleSubLayer, setPanelOpen, setAllLayers } = useMapLayerStore();
  const [query, setQuery] = useState('');

  const q = query.trim().toLowerCase();
  const filteredGroups = q
    ? LAYER_GROUPS.map((g) => ({
        ...g,
        subLayers: g.label.toLowerCase().includes(q)
          ? g.subLayers
          : g.subLayers.filter((s) => s.label.toLowerCase().includes(q)),
      })).filter((g) => g.label.toLowerCase().includes(q) || g.subLayers.length > 0)
    : LAYER_GROUPS;

  return (
    <div className="relative pointer-events-auto">
      {/* Toggle button */}
      <button
        onClick={() => setPanelOpen(!panelOpen)}
        className={clsx(
          'flex items-center gap-1.5 px-2.5 py-1.5 rounded font-mono text-[9px] font-bold uppercase transition-all duration-200 cursor-pointer',
          panelOpen
            ? 'bg-terminal-blue/20 border border-terminal-blue text-terminal-blue'
            : 'bg-terminal-panel/90 border border-terminal-border text-terminal-text-dim hover:text-terminal-text hover:border-terminal-border-bright'
        )}
        style={{ backdropFilter: 'blur(8px)' }}
      >
        <Layers className="w-3.5 h-3.5" />
        {t('hudLayers')}
        <ChevronRight className={clsx('w-3 h-3 transition-transform duration-200', panelOpen && 'rotate-90')} />
      </button>

      {/* Dropdown Panel */}
      <div
        className={clsx(
          'absolute top-9 left-0 z-30 w-60 bg-terminal-panel/95 border border-terminal-border rounded shadow-2xl font-mono text-[8.5px] transition-all duration-200 backdrop-blur-sm',
          panelOpen ? 'opacity-100 translate-y-0 pointer-events-auto' : 'opacity-0 -translate-y-2 pointer-events-none'
        )}
      >
        {/* Panel header */}
        <div className="flex items-center justify-between px-3 py-2 border-b border-terminal-border">
          <span className="text-terminal-text font-bold tracking-widest">{t('mapLayersTitle')}</span>
          <div className="flex gap-1">
            <button
              onClick={() => setAllLayers(true)}
              className="px-1.5 py-0.5 text-terminal-green hover:bg-terminal-green/10 rounded transition-all"
              title="Show all layers"
            >
              <Eye className="w-3 h-3" />
            </button>
            <button
              onClick={() => setAllLayers(false)}
              className="px-1.5 py-0.5 text-terminal-text-dim hover:bg-terminal-red/10 hover:text-terminal-red rounded transition-all"
              title="Hide all layers"
            >
              <EyeOff className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Working Search Filter */}
        <div className="px-2.5 py-1.5 border-b border-terminal-border flex items-center gap-1.5">
          <Search className="w-3 h-3 text-terminal-text-faint shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('filterOverlaysPlaceholder')}
            className="w-full bg-transparent text-[8.5px] text-terminal-text placeholder:text-terminal-text-faint outline-none font-mono"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="text-terminal-text-faint hover:text-terminal-text"
              title="Clear filter"
            >
              <X className="w-2.5 h-2.5" />
            </button>
          )}
        </div>

        {/* Layer groups */}
        <div className="max-h-[48vh] overflow-y-auto py-1">
          {filteredGroups.length === 0 ? (
            <div className="px-3 py-3 text-center text-terminal-text-faint">No matching overlays</div>
          ) : (
            filteredGroups.map((group) => {
              const isOn = layers[group.key];
              return (
                <div key={group.key} className="px-2 py-0.5">
                  <button
                    onClick={() => toggleLayer(group.key)}
                    className={clsx(
                      'flex items-center gap-1.5 w-full px-1.5 py-1 rounded transition-all group',
                      isOn ? 'text-terminal-text' : 'text-terminal-text-faint'
                    )}
                  >
                    <span
                      className={clsx(
                        'w-3 h-3 rounded-sm border flex items-center justify-center transition-all shrink-0',
                        isOn
                          ? 'bg-terminal-blue border-terminal-blue'
                          : 'border-terminal-border group-hover:border-terminal-text-dim'
                      )}
                    >
                      {isOn && <span className="text-white text-[7px] font-bold">✓</span>}
                    </span>
                    <span className="flex items-center gap-1 truncate">
                      {group.icon}
                      <span className="font-bold tracking-wider truncate">{group.label}</span>
                    </span>
                  </button>

                  {isOn && (
                    <div className="ml-5 mt-0.5 space-y-0.5">
                      {group.subLayers.map((sub) => {
                        const subOn = subLayers[sub.key] ?? true;
                        return (
                          <button
                            key={sub.key}
                            onClick={() => toggleSubLayer(sub.key)}
                            className={clsx(
                              'flex items-center gap-1.5 w-full px-1.5 py-0.5 rounded transition-all text-left',
                              subOn
                                ? 'text-terminal-text-dim hover:text-terminal-text'
                                : 'text-terminal-text-faint hover:text-terminal-text-dim'
                            )}
                          >
                            <span
                              className={clsx(
                                'w-2.5 h-2.5 rounded-sm border flex items-center justify-center transition-all shrink-0',
                                subOn ? 'bg-terminal-green/60 border-terminal-green' : 'border-terminal-border'
                              )}
                            >
                              {subOn && <span className="text-white text-[6px]">✓</span>}
                            </span>
                            <span className="truncate">{sub.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="px-3 py-1.5 border-t border-terminal-border text-terminal-text-faint text-center text-[7.5px]">
          TACTICAL OVERLAY ENGINE
        </div>
      </div>
    </div>
  );
}
