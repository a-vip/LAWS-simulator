'use client';
import { Fragment, useState, useMemo } from 'react';
import {
  TREATY_COUNTRIES,
  generateAdvocacyLetter,
  getDaysTo2028Deadline,
  type CountryTreatyRecord,
  type LawsPosition,
  type TreatyStatus,
} from '@/lib/engine/treatyData';
import { X, ExternalLink, ShieldAlert, Search, Mail, Copy, Check, Clock, FileText } from 'lucide-react';

const POSITION_CONFIG: Record<LawsPosition, { label: string; color: string; bg: string; borderColor: string }> = {
  AGAINST: { label: 'AGAINST', color: '#ff1a2e', bg: 'rgba(255,26,46,0.12)', borderColor: 'rgba(255,26,46,0.35)' },
  NEUTRAL: { label: 'NEUTRAL', color: '#ffaa00', bg: 'rgba(255,170,0,0.12)', borderColor: 'rgba(255,170,0,0.35)' },
  MIXED: { label: 'MIXED', color: '#a855f7', bg: 'rgba(168,85,247,0.12)', borderColor: 'rgba(168,85,247,0.35)' },
  PRO: { label: 'PRO', color: '#00d47e', bg: 'rgba(0,212,126,0.12)', borderColor: 'rgba(0,212,126,0.35)' },
};

const SECTION_LABELS: Record<LawsPosition, string> = {
  AGAINST: 'OPPOSE / BLOCK BINDING TREATY',
  NEUTRAL: 'NEUTRAL — VOLUNTARY POLITICAL DECLARATIONS ONLY',
  MIXED: 'MIXED / CONDITIONAL POSITIONS',
  PRO: 'CHAMPIONS OF A LEGALLY BINDING TREATY',
};

const GROUP_ORDER: LawsPosition[] = ['AGAINST', 'NEUTRAL', 'MIXED', 'PRO'];

function TreatyCheck({ status }: { status: TreatyStatus }) {
  if (status === 'party') return <span style={{ color: '#00d47e', fontWeight: 700 }}>✓</span>;
  if (status === 'signatory') return <span style={{ color: '#ffaa00', fontWeight: 700 }}>◎</span>;
  if (status === 'observer') return <span style={{ color: '#536878' }}>○</span>;
  return <span style={{ color: '#2d3748' }}>—</span>;
}

function VotePill({ vote }: { vote: CountryTreatyRecord['unga79Vote'] }) {
  const color = vote === 'YES' ? '#00d47e' : vote === 'NO' ? '#ff1a2e' : '#ffaa00';
  return (
    <span
      style={{
        fontSize: '7.5px',
        fontWeight: 800,
        color,
        border: `1px solid ${color}44`,
        background: `${color}15`,
        padding: '1px 4px',
        borderRadius: '3px',
      }}
    >
      {vote}
    </span>
  );
}

interface IHLPolicyModalProps {
  onClose: () => void;
  contextScenarioTitle?: string;
  contextApplicableLaw?: string;
  contextAdvocacyAsk?: string;
}

export function IHLPolicyModal({
  onClose,
  contextScenarioTitle,
  contextApplicableLaw,
  contextAdvocacyAsk,
}: IHLPolicyModalProps) {
  const [hoveredRow, setHoveredRow] = useState<string | null>(null);
  const [expandedRow, setExpandedRow] = useState<string | null>('US');
  const [sortGroup, setSortGroup] = useState<LawsPosition | 'ALL'>('ALL');
  const [search, setSearch] = useState('');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [treatyTrack, setTreatyTrack] = useState<'ccw' | 'ottawa'>('ccw');

  const daysRemaining = useMemo(() => getDaysTo2028Deadline(), []);

  const filteredCountries = useMemo(() => {
    const q = search.trim().toLowerCase();
    return TREATY_COUNTRIES.filter((c) => {
      const matchesPos = sortGroup === 'ALL' || c.position === sortGroup;
      const matchesQ = !q || c.name.toLowerCase().includes(q) || c.region.toLowerCase().includes(q) || c.code.toLowerCase().includes(q);
      return matchesPos && matchesQ;
    });
  }, [sortGroup, search]);

  const displayGroups = useMemo(() => {
    const groups = sortGroup === 'ALL' ? GROUP_ORDER : [sortGroup];
    return groups
      .map((pos) => ({
        pos,
        countries: filteredCountries.filter((c) => c.position === pos),
      }))
      .filter((g) => g.countries.length > 0);
  }, [sortGroup, filteredCountries]);

  const colStyle: React.CSSProperties = {
    fontFamily: 'monospace',
    fontSize: '8px',
    color: '#6e8499',
    fontWeight: 700,
    letterSpacing: '0.5px',
    padding: '5px 6px',
    textAlign: 'center' as const,
  };

  const handleCopyLetter = (c: CountryTreatyRecord) => {
    const text = generateAdvocacyLetter(c, contextScenarioTitle, contextApplicableLaw, contextAdvocacyAsk);
    navigator.clipboard?.writeText(text).then(() => {
      setCopiedCode(c.code);
      setTimeout(() => setCopiedCode(null), 2500);
    });
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.86)',
        backdropFilter: 'blur(5px)',
        zIndex: 99999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '14px',
        overflow: 'hidden',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '860px',
          maxWidth: '100%',
          height: 'min(740px, calc(100vh - 28px))',
          background: 'rgba(5, 8, 14, 0.99)',
          border: '1px solid rgba(0, 150, 255, 0.3)',
          borderRadius: '10px',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          boxShadow: '0 24px 80px rgba(0,0,0,0.92), 0 0 40px rgba(0,150,255,0.1)',
          fontFamily: 'monospace',
          position: 'relative',
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '12px 16px',
            borderBottom: '1px solid rgba(0,150,255,0.18)',
            background: 'rgba(0,150,255,0.05)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '10px',
            flexShrink: 0,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <ShieldAlert size={16} style={{ color: '#ff1a2e' }} />
            <div>
              <div style={{ fontSize: '11.5px', fontWeight: 900, color: '#ffffff', letterSpacing: '0.1em' }}>
                2026–2028 UN TREATY TRACKER &amp; ADVOCACY ACTION ENGINE
              </div>
              <div style={{ fontSize: '8.5px', color: '#829ab1', marginTop: '1px' }}>
                UNGA Res. 79/62 (166–3–15) · Oct 2026 First Committee (163 FOR) · Nov 2026 CCW RevCon Mandate
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
            <span
              style={{
                fontSize: '8.5px',
                fontWeight: 800,
                color: '#ffaa00',
                background: 'rgba(255,170,0,0.12)',
                border: '1px solid rgba(255,170,0,0.4)',
                padding: '3px 8px',
                borderRadius: '4px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
              }}
            >
              <Clock size={11} />
              {daysRemaining} DAYS TO 2028 DEADLINE
            </span>
            <button
              onClick={onClose}
              style={{
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.12)',
                color: '#ffffff',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '5px',
                borderRadius: '5px',
              }}
              aria-label="Close treaty tracker"
            >
              <X size={13} />
            </button>
          </div>
        </div>

        {/* ── TIER 2: 193-STATE "163 vs. 5" INTERACTIVE UN CONSENSUS SIMULATOR ── */}
        <div
          style={{
            padding: '12px 16px',
            borderBottom: '1px solid rgba(255,255,255,0.08)',
            background: treatyTrack === 'ccw' ? 'rgba(40,8,14,0.45)' : 'rgba(5,32,22,0.45)',
            flexShrink: 0,
            transition: 'background 0.25s ease',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '8px' }}>
            <div>
              <div style={{ fontSize: '9px', fontWeight: 900, letterSpacing: '0.12em', color: treatyTrack === 'ccw' ? '#ff5263' : '#00e58f' }}>
                OCT 2026 UNGA FIRST COMMITTEE (193 MEMBER STATES) · 163 YES · 9 ABSTAIN · 5 NO
              </div>
              <div style={{ fontSize: '11px', color: '#e2e8f0', fontFamily: 'Inter, sans-serif', marginTop: '2px', fontWeight: 600 }}>
                {treatyTrack === 'ccw'
                  ? 'CCW Consensus Rule (Geneva): A single military power veto blocks all 163 states — stalled to 2028.'
                  : 'Ottawa / Oslo Parallel-Track Precedent: Majority negotiation adopts a binding global treaty without a veto.'}
              </div>
            </div>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              <button
                onClick={() => setTreatyTrack('ccw')}
                style={{
                  padding: '5px 10px',
                  borderRadius: '6px',
                  fontSize: '9px',
                  fontWeight: 900,
                  cursor: 'pointer',
                  border: treatyTrack === 'ccw' ? '1px solid #ff2a3c' : '1px solid rgba(255,255,255,0.15)',
                  background: treatyTrack === 'ccw' ? '#ff1a2e' : 'rgba(255,255,255,0.05)',
                  color: treatyTrack === 'ccw' ? '#ffffff' : '#cbd5e1',
                }}
              >
                SIMULATE CCW VETO
              </button>
              <button
                onClick={() => setTreatyTrack('ottawa')}
                style={{
                  padding: '5px 10px',
                  borderRadius: '6px',
                  fontSize: '9px',
                  fontWeight: 900,
                  cursor: 'pointer',
                  border: treatyTrack === 'ottawa' ? '1px solid #00d47e' : '1px solid rgba(255,255,255,0.15)',
                  background: treatyTrack === 'ottawa' ? '#00d47e' : 'rgba(255,255,255,0.05)',
                  color: treatyTrack === 'ottawa' ? '#04120c' : '#cbd5e1',
                }}
              >
                SIMULATE OTTAWA / OSLO TRACK →
              </button>
            </div>
          </div>

          {/* 193-Member UNGA Voting Dot Matrix */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '3px', alignItems: 'center' }}>
            {Array.from({ length: 193 }, (_, i) => {
              const isNo = i >= 188; // 5 NO
              const isAbstain = i >= 179 && i < 188; // 9 ABSTAIN
              const isAbsent = i >= 163 && i < 179; // 16 ABSENT
              const bg = isNo
                ? '#ff1a2e'
                : isAbstain
                ? '#ffaa00'
                : isAbsent
                ? '#334155'
                : treatyTrack === 'ccw'
                ? 'rgba(0,212,126,0.32)'
                : '#00d47e';
              const shadow =
                isNo && treatyTrack === 'ccw'
                  ? '0 0 6px #ff1a2e'
                  : !isNo && !isAbstain && !isAbsent && treatyTrack === 'ottawa'
                  ? '0 0 5px rgba(0,212,126,0.65)'
                  : 'none';
              return (
                <span
                  key={i}
                  title={isNo ? 'Voted NO (Blocks CCW Consensus)' : isAbstain ? 'Abstained' : isAbsent ? 'Absent / Non-voting' : 'Voted YES for Binding LAWS Treaty'}
                  style={{
                    width: '6.5px',
                    height: '6.5px',
                    borderRadius: '2px',
                    background: bg,
                    boxShadow: shadow,
                    transition: 'all 0.25s ease',
                  }}
                />
              );
            })}
          </div>
        </div>

        {/* Search + Filter Bar */}
        <div
          style={{
            padding: '10px 16px',
            borderBottom: '1px solid rgba(255,255,255,0.06)',
            flexShrink: 0,
            background: 'rgba(0,0,0,0.28)',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
            {/* Search */}
            <div style={{ position: 'relative', flex: '1 1 220px', maxWidth: '300px' }}>
              <Search size={12} style={{ position: 'absolute', left: '9px', top: '50%', transform: 'translateY(-50%)', color: '#6e8499' }} />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search your country or region..."
                style={{
                  width: '100%',
                  background: 'rgba(0,0,0,0.45)',
                  border: '1px solid rgba(255,255,255,0.14)',
                  borderRadius: '4px',
                  padding: '5px 8px 5px 27px',
                  fontSize: '9.5px',
                  color: '#e2ebf4',
                  fontFamily: 'monospace',
                  outline: 'none',
                }}
              />
            </div>

            {/* Position filter tabs */}
            <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
              {(['ALL', ...GROUP_ORDER] as (LawsPosition | 'ALL')[]).map((pos) => {
                const cfg =
                  pos === 'ALL'
                    ? { color: '#0096ff', bg: 'rgba(0,150,255,0.14)', borderColor: 'rgba(0,150,255,0.4)', label: 'ALL (24)' }
                    : POSITION_CONFIG[pos];
                const active = sortGroup === pos;
                return (
                  <button
                    key={pos}
                    onClick={() => setSortGroup(pos)}
                    style={{
                      fontSize: '8px',
                      fontWeight: 800,
                      padding: '4px 8px',
                      borderRadius: '3px',
                      cursor: 'pointer',
                      fontFamily: 'monospace',
                      letterSpacing: '0.5px',
                      background: active ? cfg.bg : 'transparent',
                      color: active ? cfg.color : '#829ab1',
                      border: `1px solid ${active ? cfg.borderColor : 'rgba(255,255,255,0.08)'}`,
                    }}
                  >
                    {cfg.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div style={{ fontSize: '8px', color: '#829ab1', display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            <span>Click any country row to inspect its 2026 UN voting record and generate a tailored advocacy letter.</span>
            <span style={{ color: '#00d47e' }}>✓ Party · ◎ Signatory · — Non-Party</span>
          </div>
        </div>

        {/* Table (horizontally scrollable cleanly on narrow mobile viewports) */}
        <div style={{ overflowY: 'auto', overflowX: 'auto', flex: 1, minHeight: 0 }} className="ihl-table-scroll">
          <table style={{ width: '100%', minWidth: '520px', borderCollapse: 'collapse' }}>
            <thead style={{ position: 'sticky', top: 0, background: 'rgba(5,8,14,0.98)', zIndex: 2 }}>
              <tr>
                <th style={{ ...colStyle, textAlign: 'left', padding: '8px 16px', width: '170px' }}>STATE</th>
                <th style={{ ...colStyle, width: '92px' }}>STANCE</th>
                <th style={{ ...colStyle, width: '72px' }}>UNGA 79/62</th>
                <th style={{ ...colStyle, width: '72px' }}>2026 VOTE</th>
                <th style={{ ...colStyle }}>GC</th>
                <th style={{ ...colStyle }}>CCW</th>
                <th style={{ ...colStyle }}>ICC</th>
                <th style={{ ...colStyle }}>ACTION</th>
              </tr>
            </thead>
            <tbody>
              {displayGroups.map(({ pos, countries }) => (
                <Fragment key={`group-${pos}`}>
                  <tr>
                    <td
                      colSpan={8}
                      style={{
                        padding: '5px 16px',
                        fontSize: '7.5px',
                        fontWeight: 800,
                        letterSpacing: '0.8px',
                        color: POSITION_CONFIG[pos].color,
                        background: POSITION_CONFIG[pos].bg,
                        borderTop: '1px solid rgba(255,255,255,0.05)',
                      }}
                    >
                      {SECTION_LABELS[pos]} ({countries.length})
                    </td>
                  </tr>
                  {countries.map((c) => {
                    const cfg = POSITION_CONFIG[c.position];
                    const isHovered = hoveredRow === c.code;
                    const isExpanded = expandedRow === c.code;
                    const letterText = isExpanded
                      ? generateAdvocacyLetter(c, contextScenarioTitle, contextApplicableLaw, contextAdvocacyAsk)
                      : '';
                    const mailtoHref = isExpanded
                      ? `mailto:?subject=${encodeURIComponent(
                          `Urgent: Support a Legally Binding Autonomous Weapons Treaty (${c.name} — 2028 UN Mandate)`
                        )}&body=${encodeURIComponent(letterText)}`
                      : '';

                    return (
                      <Fragment key={c.code}>
                        <tr
                          onClick={() => setExpandedRow(isExpanded ? null : c.code)}
                          onMouseEnter={() => setHoveredRow(c.code)}
                          onMouseLeave={() => setHoveredRow(null)}
                          style={{
                            cursor: 'pointer',
                            background: isHovered || isExpanded ? 'rgba(255,255,255,0.04)' : 'transparent',
                            borderBottom: '1px solid rgba(255,255,255,0.04)',
                          }}
                        >
                          <td style={{ padding: '7px 16px', fontSize: '10.5px', fontWeight: isExpanded ? 800 : 600, color: isExpanded ? '#ffffff' : '#d4dee8' }}>
                            {c.name}
                            <span style={{ fontSize: '8px', color: '#6e8499', marginLeft: '6px' }}>{c.region}</span>
                          </td>
                          <td style={{ textAlign: 'center', padding: '7px 6px' }}>
                            <span
                              style={{
                                fontSize: '8px',
                                fontWeight: 800,
                                padding: '2px 6px',
                                borderRadius: '3px',
                                color: cfg.color,
                                background: cfg.bg,
                                border: `1px solid ${cfg.borderColor}`,
                              }}
                            >
                              {cfg.label}
                            </span>
                          </td>
                          <td style={{ textAlign: 'center', padding: '7px 4px' }}>
                            <VotePill vote={c.unga79Vote} />
                          </td>
                          <td style={{ textAlign: 'center', padding: '7px 4px' }}>
                            <VotePill vote={c.unga2026Vote} />
                          </td>
                          <td style={{ textAlign: 'center', fontSize: '11px', padding: '7px 6px' }}>
                            <TreatyCheck status={c.gc} />
                          </td>
                          <td style={{ textAlign: 'center', fontSize: '11px', padding: '7px 6px' }}>
                            <TreatyCheck status={c.ccw} />
                          </td>
                          <td style={{ textAlign: 'center', fontSize: '11px', padding: '7px 6px' }}>
                            <TreatyCheck status={c.icc} />
                          </td>
                          <td style={{ textAlign: 'center', padding: '7px 6px' }}>
                            <span
                              style={{
                                fontSize: '8px',
                                fontWeight: 800,
                                color: '#38bdf8',
                                border: '1px solid rgba(56,189,248,0.35)',
                                padding: '2px 6px',
                                borderRadius: '3px',
                                background: 'rgba(56,189,248,0.08)',
                              }}
                            >
                              {isExpanded ? 'HIDE' : 'LETTER ▾'}
                            </span>
                          </td>
                        </tr>

                        {isExpanded && (
                          <tr>
                            <td
                              colSpan={8}
                              style={{
                                padding: '12px 18px 16px 24px',
                                background: 'rgba(4, 10, 20, 0.9)',
                                borderBottom: '1px solid rgba(0,150,255,0.2)',
                              }}
                            >
                              <div style={{ fontSize: '9.5px', color: '#cbd5e1', lineHeight: 1.55, marginBottom: '10px' }}>
                                <strong style={{ color: cfg.color }}>DIPLOMATIC ASSESSMENT: </strong>
                                {c.positionNote}
                                {' '}
                                <a
                                  href={c.source}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={(e) => e.stopPropagation()}
                                  style={{ color: '#38bdf8', textDecoration: 'underline', marginLeft: '6px', display: 'inline-flex', alignItems: 'center', gap: '3px' }}
                                >
                                  UN/Primary Source <ExternalLink size={9} />
                                </a>
                              </div>

                              {/* Tailored Advocacy Letter Generator */}
                              <div
                                style={{
                                  border: '1px solid rgba(0,212,126,0.35)',
                                  borderRadius: '6px',
                                  background: 'rgba(0,0,0,0.45)',
                                  padding: '10px 12px',
                                }}
                              >
                                <div
                                  style={{
                                    display: 'flex',
                                    flexWrap: 'wrap',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    gap: '8px',
                                    marginBottom: '8px',
                                  }}
                                >
                                  <div style={{ fontSize: '9px', fontWeight: 900, color: '#00d47e', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                    <FileText size={12} />
                                    PRE-DRAFTED ADVOCACY LETTER TO {c.ministryTitle.toUpperCase()}
                                  </div>
                                  <div style={{ display: 'flex', gap: '6px' }}>
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleCopyLetter(c);
                                      }}
                                      style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '4px',
                                        fontSize: '8.5px',
                                        fontWeight: 800,
                                        padding: '4px 9px',
                                        borderRadius: '4px',
                                        cursor: 'pointer',
                                        background: 'rgba(0,212,126,0.16)',
                                        border: '1px solid #00d47e',
                                        color: '#00d47e',
                                      }}
                                    >
                                      {copiedCode === c.code ? <Check size={11} /> : <Copy size={11} />}
                                      {copiedCode === c.code ? 'LETTER COPIED' : 'COPY LETTER'}
                                    </button>
                                    <a
                                      href={mailtoHref}
                                      onClick={(e) => e.stopPropagation()}
                                      style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '4px',
                                        fontSize: '8.5px',
                                        fontWeight: 800,
                                        padding: '4px 9px',
                                        borderRadius: '4px',
                                        textDecoration: 'none',
                                        background: 'rgba(0,150,255,0.18)',
                                        border: '1px solid #0096ff',
                                        color: '#38bdf8',
                                      }}
                                    >
                                      <Mail size={11} />
                                      OPEN IN EMAIL
                                    </a>
                                  </div>
                                </div>
                                <pre
                                  style={{
                                    margin: 0,
                                    whiteSpace: 'pre-wrap',
                                    fontFamily: 'monospace',
                                    fontSize: '8.5px',
                                    lineHeight: 1.5,
                                    color: '#b8c7d9',
                                    maxHeight: '155px',
                                    overflowY: 'auto',
                                    background: 'rgba(255,255,255,0.02)',
                                    padding: '8px',
                                    borderRadius: '4px',
                                    border: '1px solid rgba(255,255,255,0.06)',
                                  }}
                                >
                                  {letterText}
                                </pre>
                              </div>
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    );
                  })}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div
          style={{
            padding: '8px 16px',
            borderTop: '1px solid rgba(255,255,255,0.06)',
            background: 'rgba(2,4,10,0.6)',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '8px',
            fontSize: '7.5px',
            color: '#829ab1',
            flexShrink: 0,
          }}
        >
          <span>24 KEY STATES · UNODA / ICRC / STOP KILLER ROBOTS (UPDATED NOV 2026)</span>
          <span style={{ color: '#ff1a2e', fontWeight: 800 }}>NO LEGALLY BINDING TREATY EXISTS YET</span>
        </div>
      </div>
    </div>
  );
}
