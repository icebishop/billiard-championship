import React from 'react';
import { X, FileJson, Trophy, Users, Swords } from 'lucide-react';

export default function JsonHelpModal({ isOpen, onClose, onDownloadSample }) {
  if (!isOpen) return null;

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
      <div
        onClick={(e) => e.stopPropagation()}
        className="glass-panel fade-in"
        style={{
          width: '100%',
          maxWidth: 620,
          maxHeight: '88vh',
          overflowY: 'auto',
          padding: 22,
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid var(--border)',
            paddingBottom: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <FileJson size={20} color="var(--sky-light)" />
            <h3 style={{ fontSize: 17, fontWeight: 700 }}>Formato del Campeonato y Archivo JSON</h3>
          </div>
          <button type="button" className="tb-ghost" onClick={onClose} style={{ padding: '0 8px' }}>
            <X size={16} />
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 10 }}>
          <div style={{ padding: 12, borderRadius: 'var(--radius-md)', background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#34d399', fontSize: 12, fontWeight: 700, marginBottom: 4 }}>
              <Users size={14} /> Fase de Grupos
            </div>
            <p style={{ fontSize: 11.5, color: 'var(--text-muted)', lineHeight: 1.45 }}>
              12 equipos divididos en 4 grupos de 3. Clasifican los 2 mejores de cada grupo (8 equipos).
            </p>
          </div>
          <div style={{ padding: 12, borderRadius: 'var(--radius-md)', background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--sky-light)', fontSize: 12, fontWeight: 700, marginBottom: 4 }}>
              <Swords size={14} /> Death Match (2 Rondas)
            </div>
            <p style={{ fontSize: 11.5, color: 'var(--text-muted)', lineHeight: 1.45 }}>
              Todos los partidos son al mejor de 3 sets. Ronda 1: Cuartos (8 → 4). Ronda 2: Semifinales (4 → 2).
            </p>
          </div>
          <div style={{ padding: 12, borderRadius: 'var(--radius-md)', background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#fbbf24', fontSize: 12, fontWeight: 700, marginBottom: 4 }}>
              <Trophy size={14} /> Final y 3er/4to Puesto
            </div>
            <p style={{ fontSize: 11.5, color: 'var(--text-muted)', lineHeight: 1.45 }}>
              Los ganadores de Semifinales juegan la Gran Final y los perdedores disputan el 3er y 4to lugar.
            </p>
          </div>
        </div>

        <div>
          <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 6 }}>Estructura JSON soportada:</div>
          <pre
            style={{
              background: 'rgba(4, 7, 13, 0.9)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-md)',
              padding: 12,
              fontSize: 11,
              fontFamily: 'var(--font-mono)',
              color: '#93c5fd',
              overflowX: 'auto',
              lineHeight: 1.5,
            }}
          >{`{
  "tournament": { "name": "...", "subtitle": "...", "bestOfSets": 3 },
  "groups": [
    {
      "id": "A",
      "name": "Grupo A",
      "teams": [{ "id": "A-1", "name": "Equipo 1", "players": ["J1", "J2"] }, ...],
      "matches": [
        { "id": "A-M1", "teamA": "A-1", "teamB": "A-2", "table": "Mesa 1",
          "status": "finished", "sets": [{ "a": 15, "b": 11 }, { "a": 15, "b": 9 }] }
      ]
    }
  ],
  "knockout": {
    "quarterfinals": [{ "id": "QF1", "slotA": "A1", "slotB": "B2", "sets": [...] }, ...],
    "semifinals": [{ "id": "SF1", "fromA": "QF1", "fromB": "QF2", "sets": [...] }, ...],
    "thirdPlace": { "id": "P3", "fromA": "SF1_LOSER", "fromB": "SF2_LOSER", "sets": [...] },
    "final": { "id": "FIN", "fromA": "SF1_WINNER", "fromB": "SF2_WINNER", "sets": [...] }
  }
}`}</pre>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
            También puedes arrastrar y soltar un archivo <code>.json</code> en la ventana.
          </span>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="btn-secondary" onClick={onDownloadSample}>
              Descargar JSON actual
            </button>
            <button type="button" className="btn-primary" onClick={onClose}>
              Entendido
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
