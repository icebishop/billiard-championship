import React from 'react';
import MatchCard from './MatchCard';
import { Trophy, Swords, Award, Sparkles } from 'lucide-react';

export default function KnockoutView({ resolved, onSelectMatch, onCelebrate, bestOfSets = 1 }) {
  const { quarterfinals, semifinals, thirdPlace, finalMatch, podium } = resolved;

  const podiumCards = [
    {
      place: '1° Lugar · Campeón',
      team: podium.first,
      accent: '#fbbf24',
      bg: 'rgba(245, 158, 11, 0.12)',
      border: 'rgba(245, 158, 11, 0.45)',
      icon: <Trophy size={18} color="#fbbf24" />,
    },
    {
      place: '2° Lugar · Subcampeón',
      team: podium.second,
      accent: '#cbd5e1',
      bg: 'rgba(148, 163, 184, 0.1)',
      border: 'rgba(148, 163, 184, 0.35)',
      icon: <Award size={18} color="#cbd5e1" />,
    },
    {
      place: '3° Lugar · Bronce',
      team: podium.third,
      accent: '#fb923c',
      bg: 'rgba(249, 115, 22, 0.1)',
      border: 'rgba(249, 115, 22, 0.35)',
      icon: <Award size={18} color="#fb923c" />,
    },
    {
      place: '4° Lugar',
      team: podium.fourth,
      accent: 'var(--sky-light)',
      bg: 'rgba(14, 165, 233, 0.08)',
      border: 'rgba(14, 165, 233, 0.28)',
      icon: <Award size={18} color="#38bdf8" />,
    },
  ];

  return (
    <section className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 10,
        }}
      >
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: 'var(--text)' }}>
            Fase Eliminatoria · Death Match
          </h2>
          <p style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>
            2 rondas de eliminación directa al mejor de 3 sets · Gran Final y partido por el 3er y 4to puesto
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className="pill pill-amber">
            <Swords size={12} /> Muerte Súbita · 3 Sets
          </span>
          {podium.first && (
            <button type="button" className="tb-primary" onClick={onCelebrate}>
              <Sparkles size={14} /> Celebrar Campeón
            </button>
          )}
        </div>
      </div>

      {/* Podium Banner */}
      {(podium.first || podium.third) && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
            gap: 12,
          }}
        >
          {podiumCards.map((card) => (
            <div
              key={card.place}
              className="glass-panel"
              style={{
                padding: '12px 14px',
                background: card.bg,
                borderColor: card.border,
                display: 'flex',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 10,
                  background: 'rgba(7, 9, 15, 0.55)',
                  border: `1px solid ${card.border}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                {card.icon}
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 10.5, fontWeight: 700, color: card.accent, textTransform: 'uppercase' }}>
                  {card.place}
                </div>
                <div
                  style={{
                    fontSize: 14,
                    fontWeight: 700,
                    fontFamily: 'var(--font-head)',
                    color: card.team ? 'var(--text)' : 'var(--text-muted)',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {card.team ? card.team.name : 'Por definir'}
                </div>
                {card.team?.players?.length > 0 && (
                  <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>
                    {card.team.players.join(' · ')}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 3-Column Bracket Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: 16,
          alignItems: 'start',
        }}
      >
        {/* Round 1: Quarterfinals (8 -> 4) */}
        <div className="glass-panel" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderBottom: '1px solid var(--border)',
              paddingBottom: 10,
            }}
          >
            <div>
              <h3 style={{ fontSize: 14.5, fontWeight: 700 }}>Ronda 1 · Cuartos de Final</h3>
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                8 clasificados · Avanzan los 4 ganadores
              </span>
            </div>
            <span className="pill pill-sky">QF</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {quarterfinals.map((m) => (
              <MatchCard key={m.id} match={m} onSelect={onSelectMatch} bestOfSets={bestOfSets} />
            ))}
          </div>
        </div>

        {/* Round 2: Semifinals (4 -> 2) */}
        <div className="glass-panel" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderBottom: '1px solid var(--border)',
              paddingBottom: 10,
            }}
          >
            <div>
              <h3 style={{ fontSize: 14.5, fontWeight: 700 }}>Ronda 2 · Semifinales</h3>
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                Ganadores a la Final · Perdedores al 3er puesto
              </span>
            </div>
            <span className="pill pill-emerald">SF</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {semifinals.map((m) => (
              <MatchCard key={m.id} match={m} onSelect={onSelectMatch} bestOfSets={bestOfSets} />
            ))}
          </div>
        </div>

        {/* Finals: Grand Final + 3rd & 4th Place */}
        <div className="glass-panel" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderBottom: '1px solid var(--border)',
              paddingBottom: 10,
            }}
          >
            <div>
              <h3 style={{ fontSize: 14.5, fontWeight: 700 }}>Finales y Podio</h3>
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                Definición de 1°, 2°, 3° y 4° lugar
              </span>
            </div>
            <span className="pill pill-amber">FINAL</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <div
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  color: '#fbbf24',
                  marginBottom: 6,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <Trophy size={13} /> GRAN FINAL (1° y 2° Puesto)
              </div>
              <MatchCard match={finalMatch} onSelect={onSelectMatch} variant="final" bestOfSets={bestOfSets} />
            </div>

            <div>
              <div
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  color: 'var(--sky-light)',
                  marginBottom: 6,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <Award size={13} /> TERCER Y CUARTO PUESTO
              </div>
              <MatchCard match={thirdPlace} onSelect={onSelectMatch} variant="third" bestOfSets={bestOfSets} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
