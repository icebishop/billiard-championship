import React, { useState } from 'react';
import { X, Save, Trophy } from 'lucide-react';
import { evaluateMatch } from '../utils/tournamentEngine';

export default function MatchModal({ match, onClose, onSave }) {
  const initialSets = [0, 1, 2].map((i) => ({
    a: match?.sets?.[i]?.a ?? 0,
    b: match?.sets?.[i]?.b ?? 0,
  }));

  const [sets, setSets] = useState(initialSets);
  const [table, setTable] = useState(match?.table || 'Mesa 1');
  const [status, setStatus] = useState(match?.status || 'finished');

  if (!match) return null;

  const previewEval = evaluateMatch({ sets, status }, 3);
  const nameA = match.teamAObj?.name || match.slotALabel || 'Equipo A';
  const nameB = match.teamBObj?.name || match.slotBLabel || 'Equipo B';

  const handleSetChange = (idx, side, value) => {
    const num = Math.max(0, Math.min(999, parseInt(value || '0', 10) || 0));
    setSets((prev) => prev.map((s, i) => (i === idx ? { ...s, [side]: num } : s)));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanedSets = sets.filter((s, idx) => idx < 2 || s.a > 0 || s.b > 0);
    onSave(match, {
      table,
      status,
      sets: cleanedSets,
    });
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100,
        background: 'rgba(3, 6, 12, 0.78)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
      }}
    >
      <form
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
        className="glass-panel fade-in"
        style={{
          width: '100%',
          maxWidth: 480,
          padding: 20,
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.65)',
        }}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid var(--border)',
            paddingBottom: 12,
          }}
        >
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 700 }}>
              {match.label || match.id}
            </h3>
            <p style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
              Marcador al mejor de 3 sets · {match.groupName || 'Fase Eliminatoria'}
            </p>
          </div>
          <button type="button" className="tb-ghost" onClick={onClose} style={{ padding: '0 8px' }}>
            <X size={16} />
          </button>
        </div>

        {/* Score Summary Banner */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr auto 1fr',
            alignItems: 'center',
            gap: 12,
            padding: '12px 14px',
            borderRadius: 'var(--radius-md)',
            background: 'rgba(14, 165, 233, 0.08)',
            border: '1px solid rgba(14, 165, 233, 0.25)',
          }}
        >
          <div style={{ textAlign: 'left' }}>
            <div style={{ fontSize: 13.5, fontWeight: 700, color: previewEval.winnerSide === 'A' ? '#34d399' : 'var(--text)' }}>
              {nameA}
            </div>
            <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>
              {previewEval.ptsA} carambolas
            </div>
          </div>

          <div
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 22,
              fontWeight: 800,
              color: 'var(--sky-light)',
              padding: '4px 12px',
              borderRadius: 8,
              background: 'rgba(7, 9, 15, 0.6)',
            }}
          >
            {previewEval.setsA} - {previewEval.setsB}
          </div>

          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 13.5, fontWeight: 700, color: previewEval.winnerSide === 'B' ? '#34d399' : 'var(--text)' }}>
              {nameB}
            </div>
            <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>
              {previewEval.ptsB} carambolas
            </div>
          </div>
        </div>

        {/* 3 Sets Inputs */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '70px 1fr 1fr',
              gap: 10,
              fontSize: 11,
              color: 'var(--text-muted)',
              padding: '0 4px',
            }}
          >
            <span>Set</span>
            <span style={{ textAlign: 'center' }}>{nameA}</span>
            <span style={{ textAlign: 'center' }}>{nameB}</span>
          </div>

          {sets.map((s, idx) => (
            <div
              key={idx}
              style={{
                display: 'grid',
                gridTemplateColumns: '70px 1fr 1fr',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-muted)' }}>
                Set {idx + 1}
              </span>
              <input
                type="number"
                min={0}
                max={999}
                value={s.a}
                onChange={(e) => handleSetChange(idx, 'a', e.target.value)}
                style={{
                  width: '100%',
                  height: 36,
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-strong)',
                  background: 'rgba(7, 9, 15, 0.7)',
                  color: 'var(--text)',
                  textAlign: 'center',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 14,
                  fontWeight: 700,
                }}
              />
              <input
                type="number"
                min={0}
                max={999}
                value={s.b}
                onChange={(e) => handleSetChange(idx, 'b', e.target.value)}
                style={{
                  width: '100%',
                  height: 36,
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-strong)',
                  background: 'rgba(7, 9, 15, 0.7)',
                  color: 'var(--text)',
                  textAlign: 'center',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 14,
                  fontWeight: 700,
                }}
              />
            </div>
          ))}
        </div>

        {/* Table & Status */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <div>
            <label style={{ display: 'block', fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>
              Mesa
            </label>
            <input
              type="text"
              value={table}
              onChange={(e) => setTable(e.target.value)}
              style={{
                width: '100%',
                height: 34,
                padding: '0 10px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-strong)',
                background: 'rgba(7, 9, 15, 0.7)',
                color: 'var(--text)',
                fontSize: 12.5,
              }}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>
              Estado
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              style={{
                width: '100%',
                height: 34,
                padding: '0 10px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-strong)',
                background: 'rgba(7, 9, 15, 0.9)',
                color: 'var(--text)',
                fontSize: 12.5,
              }}
            >
              <option value="pending">Pendiente</option>
              <option value="live">En juego</option>
              <option value="finished">Finalizado</option>
            </select>
          </div>
        </div>

        {/* Winner indicator */}
        {previewEval.winnerSide && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              fontSize: 12,
              color: '#34d399',
              background: 'rgba(16, 185, 129, 0.1)',
              border: '1px solid rgba(16, 185, 129, 0.25)',
              padding: '8px 12px',
              borderRadius: 'var(--radius-sm)',
            }}
          >
            <Trophy size={14} />
            <span>
              Ganador: <strong>{previewEval.winnerSide === 'A' ? nameA : nameB}</strong>
            </span>
          </div>
        )}

        {/* Footer actions */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, paddingTop: 4 }}>
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancelar
          </button>
          <button type="submit" className="btn-primary">
            <Save size={14} /> Guardar Marcador
          </button>
        </div>
      </form>
    </div>
  );
}
