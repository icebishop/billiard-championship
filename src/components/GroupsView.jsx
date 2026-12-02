import React from 'react';
import MatchCard from './MatchCard';
import { CheckCircle2, Users } from 'lucide-react';

export default function GroupsView({ groupResults, onSelectMatch, bestOfSets = 1 }) {
  return (
    <section className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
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
            Fase de Grupos
          </h2>
          <p style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>
            4 grupos de 3 equipos · Los <strong style={{ color: '#34d399' }}>2 primeros</strong> de cada grupo clasifican a Cuartos de Final (Death Match)
          </p>
        </div>
        <span className="pill pill-emerald">
          <Users size={12} /> 12 Equipos · 8 Clasificados
        </span>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
          gap: 16,
        }}
      >
        {groupResults.map((group) => (
          <div
            key={group.groupId}
            className="glass-panel"
            style={{
              padding: 16,
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
            }}
          >
            {/* Group Header */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                borderBottom: '1px solid var(--border)',
                paddingBottom: 10,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 8,
                    background: 'linear-gradient(135deg, #0d5c3a, #064e3b)',
                    border: '1px solid rgba(16, 185, 129, 0.4)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: 'var(--font-head)',
                    fontWeight: 800,
                    fontSize: 13,
                    color: '#6ee7b7',
                  }}
                >
                  {group.groupId}
                </span>
                <div>
                  <h3 style={{ fontSize: 15, fontWeight: 700 }}>{group.groupName}</h3>
                  <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                    {group.finishedMatches}/{group.totalMatches} partidos completados
                  </span>
                </div>
              </div>

              <span className={`pill ${group.isGroupComplete ? 'pill-emerald' : 'pill-sky'}`}>
                {group.isGroupComplete ? (
                  <>
                    <CheckCircle2 size={11} /> Completo
                  </>
                ) : (
                  'En curso'
                )}
              </span>
            </div>

            {/* Standings Table */}
            <div style={{ overflowX: 'auto' }}>
              <table
                style={{
                  width: '100%',
                  borderCollapse: 'collapse',
                  fontSize: 12,
                }}
              >
                <thead>
                  <tr
                    style={{
                      color: 'var(--text-muted)',
                      fontSize: 10.5,
                      textTransform: 'uppercase',
                      letterSpacing: '0.04em',
                      borderBottom: '1px solid var(--border)',
                    }}
                  >
                    <th style={{ textAlign: 'left', padding: '6px 6px' }}>#</th>
                    <th style={{ textAlign: 'left', padding: '6px 6px' }}>Equipo</th>
                    <th style={{ textAlign: 'center', padding: '6px 4px' }} title="Partidos Jugados">PJ</th>
                    <th style={{ textAlign: 'center', padding: '6px 4px' }} title="Partidos Ganados">PG</th>
                    <th style={{ textAlign: 'center', padding: '6px 4px' }} title="Sets Ganados - Perdidos">Sets</th>
                    <th style={{ textAlign: 'center', padding: '6px 4px' }} title="Diferencia de Carambolas">DC</th>
                    <th style={{ textAlign: 'right', padding: '6px 6px' }} title="Puntos de Partido">Pts</th>
                  </tr>
                </thead>
                <tbody>
                  {group.standings.map((row) => (
                    <tr
                      key={row.team.id}
                      style={{
                        borderBottom: '1px solid rgba(255,255,255,0.04)',
                        background: row.qualified
                          ? 'rgba(16, 185, 129, 0.06)'
                          : 'transparent',
                      }}
                    >
                      <td style={{ padding: '8px 6px', width: 28 }}>
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: 20,
                            height: 20,
                            borderRadius: 5,
                            fontSize: 11,
                            fontWeight: 700,
                            fontFamily: 'var(--font-mono)',
                            background: row.qualified
                              ? 'rgba(16, 185, 129, 0.2)'
                              : 'rgba(255, 255, 255, 0.05)',
                            color: row.qualified ? '#34d399' : 'var(--text-muted)',
                          }}
                        >
                          {row.rank}
                        </span>
                      </td>
                      <td style={{ padding: '8px 6px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span style={{ fontWeight: row.qualified ? 600 : 400, color: 'var(--text)' }}>
                            {row.team.name}
                          </span>
                          {row.qualified && (
                            <span
                              style={{
                                fontSize: 9,
                                fontWeight: 700,
                                padding: '1px 5px',
                                borderRadius: 4,
                                background: 'rgba(16, 185, 129, 0.16)',
                                color: '#34d399',
                                border: '1px solid rgba(16, 185, 129, 0.3)',
                              }}
                            >
                              CLASIFICA
                            </span>
                          )}
                        </div>
                        {row.team.players?.length > 0 && (
                          <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                            {row.team.players.join(' · ')}
                          </div>
                        )}
                      </td>
                      <td style={{ textAlign: 'center', padding: '8px 4px', fontFamily: 'var(--font-mono)' }}>
                        {row.played}
                      </td>
                      <td style={{ textAlign: 'center', padding: '8px 4px', fontFamily: 'var(--font-mono)' }}>
                        {row.won}
                      </td>
                      <td style={{ textAlign: 'center', padding: '8px 4px', fontFamily: 'var(--font-mono)' }}>
                        {row.setsWon}-{row.setsLost}
                      </td>
                      <td
                        style={{
                          textAlign: 'center',
                          padding: '8px 4px',
                          fontFamily: 'var(--font-mono)',
                          color: row.ptsDiff > 0 ? '#34d399' : row.ptsDiff < 0 ? '#f87171' : 'var(--text-muted)',
                        }}
                      >
                        {row.ptsDiff > 0 ? `+${row.ptsDiff}` : row.ptsDiff}
                      </td>
                      <td
                        style={{
                          textAlign: 'right',
                          padding: '8px 6px',
                          fontFamily: 'var(--font-mono)',
                          fontWeight: 800,
                          color: row.qualified ? 'var(--sky-light)' : 'var(--text)',
                        }}
                      >
                        {row.matchPts}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Group Matches */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div
                style={{
                  fontSize: 10.5,
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  color: 'var(--text-muted)',
                }}
              >
                Partidos del Grupo (Al mejor de 3 sets)
              </div>
              {group.matches.map((m) => (
                <MatchCard key={m.id} match={m} onSelect={onSelectMatch} bestOfSets={bestOfSets} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
