import React from 'react';
import { Trophy, Award, Edit3 } from 'lucide-react';

export default function MatchCard({ match, onSelect, variant = 'default', bestOfSets = 1 }) {
  const { teamAObj, teamBObj, slotALabel, slotBLabel, eval: ev, sets = [], table, label } = match;
  const isFinal = variant === 'final';
  const isThird = variant === 'third';

  const borderColor = isFinal
    ? 'rgba(245, 158, 11, 0.4)'
    : isThird
      ? 'rgba(14, 165, 233, 0.32)'
      : 'var(--border)';

  const renderTeamRow = (team, slotLabel, side) => {
    const isWinner = ev.winnerSide === side;
    const isLoser = ev.winnerSide && ev.winnerSide !== side;
    const setsWon = side === 'A' ? ev.setsA : ev.setsB;

    return (
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr auto auto',
          alignItems: 'center',
          gap: 10,
          padding: '7px 10px',
          borderRadius: 'var(--radius-sm)',
          background: isWinner
            ? isFinal
              ? 'rgba(245, 158, 11, 0.1)'
              : 'rgba(16, 185, 129, 0.09)'
            : 'rgba(255, 255, 255, 0.025)',
          border: `1px solid ${
            isWinner
              ? isFinal
                ? 'rgba(245, 158, 11, 0.35)'
                : 'rgba(16, 185, 129, 0.3)'
              : 'transparent'
          }`,
          opacity: isLoser ? 0.65 : 1,
        }}
      >
        {/* Team name & players */}
        <div style={{ minWidth: 0 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 12.5,
              fontWeight: isWinner ? 700 : 500,
              color: team ? 'var(--text)' : 'var(--text-muted)',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {isWinner && isFinal && <Trophy size={12} color="#fbbf24" style={{ flexShrink: 0 }} />}
            {isWinner && isThird && <Award size={12} color="#38bdf8" style={{ flexShrink: 0 }} />}
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {team ? team.name : slotLabel || 'Por definir'}
            </span>
          </div>
          {team?.players?.length > 0 && (
            <div
              style={{
                fontSize: 10,
                color: 'var(--text-muted)',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                marginTop: 1,
              }}
            >
              {team.players.join(' · ')}
            </div>
          )}
        </div>

        {/* Individual set scores */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          {Array.from({ length: bestOfSets }, (_, idx) => {
            const s = sets[idx];
            const val = s ? (side === 'A' ? s.a : s.b) : null;
            const oppVal = s ? (side === 'A' ? s.b : s.a) : null;
            const wonSet = s && val > oppVal;
            const hasScore = s && (s.a > 0 || s.b > 0);
            return (
              <span
                key={idx}
                style={{
                  width: 24,
                  height: 22,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: 4,
                  fontSize: 11,
                  fontFamily: 'var(--font-mono)',
                  fontWeight: wonSet ? 700 : 500,
                  background: hasScore
                    ? wonSet
                      ? 'rgba(14, 165, 233, 0.18)'
                      : 'rgba(255, 255, 255, 0.04)'
                    : 'rgba(255, 255, 255, 0.02)',
                  color: hasScore
                    ? wonSet
                      ? 'var(--sky-light)'
                      : 'var(--text-muted)'
                    : 'var(--text-subtle)',
                  border: `1px solid ${wonSet ? 'rgba(14, 165, 233, 0.35)' : 'rgba(255, 255, 255, 0.05)'}`,
                }}
              >
                {hasScore ? val : '–'}
              </span>
            );
          })}
        </div>

        {/* Total sets won */}
        <div
          style={{
            width: 26,
            height: 26,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: 6,
            fontFamily: 'var(--font-mono)',
            fontSize: 13,
            fontWeight: 800,
            background: isWinner
              ? isFinal
                ? 'rgba(245, 158, 11, 0.22)'
                : 'rgba(16, 185, 129, 0.2)'
              : 'rgba(255, 255, 255, 0.05)',
            color: isWinner
              ? isFinal
                ? '#fbbf24'
                : '#34d399'
              : 'var(--text-muted)',
          }}
        >
          {ev.isFinished || ev.playedSetsCount > 0 ? setsWon : '0'}
        </div>
      </div>
    );
  };

  return (
    <div
      onClick={() => onSelect?.(match)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect?.(match);
        }
      }}
      style={{
        background: 'var(--bg-card)',
        border: `1px solid ${borderColor}`,
        borderRadius: 'var(--radius-md)',
        padding: 10,
        display: 'flex',
        flexDirection: 'column',
        gap: 6,
        cursor: onSelect ? 'pointer' : 'default',
        transition: 'border-color 0.15s, transform 0.15s, background 0.15s',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = 'var(--border-active)';
        e.currentTarget.style.background = 'rgba(19, 28, 48, 0.95)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = borderColor;
        e.currentTarget.style.background = 'var(--bg-card)';
      }}
    >
      {/* Card top metadata */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          fontSize: 10.5,
          color: 'var(--text-muted)',
          padding: '0 2px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span
            style={{
              fontWeight: 700,
              color: isFinal ? '#fbbf24' : isThird ? 'var(--sky-light)' : 'var(--text)',
              fontFamily: 'var(--font-head)',
              fontSize: 11.5,
            }}
          >
            {label || match.id}
          </span>
          {table && (
            <span
              style={{
                padding: '1px 6px',
                borderRadius: 4,
                background: 'rgba(13, 92, 58, 0.35)',
                border: '1px solid rgba(16, 185, 129, 0.28)',
                color: '#6ee7b7',
                fontSize: 9.5,
                fontWeight: 600,
              }}
            >
              {table}
            </span>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ fontSize: 9.5, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
            {Array.from({ length: bestOfSets }, (_, i) => `S${i + 1}`).join(' · ')}
          </span>
          {onSelect && <Edit3 size={11} color="var(--text-muted)" />}
        </div>
      </div>

      {renderTeamRow(teamAObj, slotALabel, 'A')}
      {renderTeamRow(teamBObj, slotBLabel, 'B')}
    </div>
  );
}
