import React, { useEffect, useMemo, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  Trophy,
  Users,
  Swords,
  LayoutGrid,
  Upload,
  Download,
  RotateCcw,
  HelpCircle,
  Calendar,
  MapPin,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { resolveTournament, validateTournamentJson } from './utils/tournamentEngine';
import { loadTournament, saveMatch, resetTournamentScores, createTournament } from './lib/tournamentApi';
import GroupsView from './components/GroupsView';
import KnockoutView from './components/KnockoutView';
import MatchModal from './components/MatchModal';
import JsonHelpModal from './components/JsonHelpModal';

// Fixed UUID matching the seed in 003_seed.sql.
// Replace with a URL param or env var if you host multiple tournaments.
const TOURNAMENT_ID = '00000000-0000-0000-0000-000000000001';

export default function App() {
  const [tournamentData, setTournamentData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'groups' | 'knockout'
  const [selectedMatch, setSelectedMatch] = useState(null);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [banner, setBanner] = useState(null); // { type: 'ok' | 'err', text: string }

  // Load tournament from Supabase on mount
  useEffect(() => {
    setLoading(true);
    loadTournament(TOURNAMENT_ID)
      .then((data) => setTournamentData(data))
      .catch((err) => showBanner('err', `Error al cargar el torneo: ${err.message}`))
      .finally(() => setLoading(false));
  }, []);

  const resolved = useMemo(
    () => (tournamentData ? resolveTournament(tournamentData) : null),
    [tournamentData]
  );

  const totalMatches = useMemo(() => {
    if (!resolved) return 0;
    const groupCount = resolved.groupResults.reduce((acc, g) => acc + g.matches.length, 0);
    return groupCount + resolved.quarterfinals.length + resolved.semifinals.length + 2;
  }, [resolved]);

  const finishedMatches = useMemo(() => {
    if (!resolved) return 0;
    const groupDone = resolved.groupResults.reduce((acc, g) => acc + g.finishedMatches, 0);
    const qfDone = resolved.quarterfinals.filter((m) => m.eval.isFinished).length;
    const sfDone = resolved.semifinals.filter((m) => m.eval.isFinished).length;
    const finDone = (resolved.thirdPlace.eval.isFinished ? 1 : 0) + (resolved.finalMatch.eval.isFinished ? 1 : 0);
    return groupDone + qfDone + sfDone + finDone;
  }, [resolved]);

  const showBanner = (type, text) => {
    setBanner({ type, text });
    window.clearTimeout(window.__championshipBannerTimer);
    window.__championshipBannerTimer = window.setTimeout(() => setBanner(null), 4500);
  };

  const loadJsonText = async (text, fileName = 'archivo.json') => {
    try {
      const parsed = JSON.parse(text);
      const err = validateTournamentJson(parsed);
      if (err) {
        showBanner('err', err);
        return;
      }
      showBanner('ok', 'Guardando campeonato en Supabase…');
      const newId = await createTournament(parsed);
      const data = await loadTournament(newId);
      setTournamentData(data);
      showBanner('ok', `Campeonato cargado correctamente desde ${fileName}.`);
    } catch (e) {
      showBanner('err', `Error al cargar JSON: ${e.message}`);
    }
  };

  const handleLoadJSON = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,application/json';
    input.onchange = (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => loadJsonText(ev.target.result, file.name);
      reader.readAsText(file);
    };
    input.click();
  };

  const handleExportJSON = () => {
    const jsonStr = JSON.stringify(tournamentData, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `billiard-championship-${Date.now()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showBanner('ok', 'Archivo JSON exportado.');
  };

  const handleResetScores = async () => {
    if (!window.confirm('¿Limpiar todos los marcadores para iniciar un torneo nuevo?')) return;
    try {
      await resetTournamentScores(TOURNAMENT_ID);
      const data = await loadTournament(TOURNAMENT_ID);
      setTournamentData(data);
      showBanner('ok', 'Marcadores reiniciados.');
    } catch (e) {
      showBanner('err', `Error al reiniciar: ${e.message}`);
    }
  };

  const handleLoadSample = async () => {
    try {
      const data = await loadTournament(TOURNAMENT_ID);
      setTournamentData(data);
      showBanner('ok', 'Datos recargados desde Supabase.');
    } catch (e) {
      showBanner('err', `Error al recargar: ${e.message}`);
    }
  };

  const handleSaveMatch = async (match, updates) => {
    try {
      await saveMatch(TOURNAMENT_ID, match.id, updates);
      const data = await loadTournament(TOURNAMENT_ID);
      setTournamentData(data);
      setSelectedMatch(null);
      showBanner('ok', `Marcador actualizado (${match.label || match.id}).`);
    } catch (e) {
      showBanner('err', `Error al guardar: ${e.message}`);
    }
  };

  const handleCelebrate = () => {
    confetti({
      particleCount: 90,
      spread: 70,
      origin: { y: 0.6 },
    });
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer?.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => loadJsonText(ev.target.result, file.name);
    reader.readAsText(file);
  };

  const tInfo = resolved?.tournament ?? {};
  const bestOfSets = tInfo.bestOfSets ?? 1;

  if (loading || !resolved) {
    return (
      <div
        style={{
          minHeight: '100dvh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'var(--bg)',
          color: 'var(--text-muted)',
          fontFamily: 'var(--font-ui)',
          fontSize: 14,
          gap: 10,
        }}
      >
        <Trophy size={18} />
        Cargando campeonato…
      </div>
    );
  }

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      style={{
        minHeight: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        background: 'var(--bg)',
        color: 'var(--text)',
        fontFamily: 'var(--font-ui)',
        position: 'relative',
      }}
    >
      {/* Drag & drop overlay */}
      {isDragging && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 200,
            background: 'rgba(7, 9, 15, 0.85)',
            backdropFilter: 'blur(6px)',
            border: '2px dashed var(--sky)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 10,
            pointerEvents: 'none',
          }}
        >
          <Upload size={38} color="var(--sky-light)" />
          <div style={{ fontSize: 18, fontWeight: 700, fontFamily: 'var(--font-head)' }}>
            Suelta tu archivo JSON del campeonato aquí
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════
          HEADER (matching billiard-sketcher)
      ══════════════════════════════════════════════ */}
      <header
        style={{
          height: 'var(--header-h)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 20px',
          borderBottom: '1px solid var(--border)',
          background: 'rgba(7,9,15,0.97)',
          backdropFilter: 'blur(20px)',
          position: 'sticky',
          top: 0,
          zIndex: 50,
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <img
            src="/logo.svg"
            alt="Billiard Championship"
            style={{ width: 36, height: 36, borderRadius: 10, flexShrink: 0 }}
          />
          <div>
            <h1
              style={{
                fontFamily: 'var(--font-head)',
                fontSize: 17,
                fontWeight: 700,
                lineHeight: 1.2,
                background: 'linear-gradient(90deg, #f8fafc 30%, #38bdf8 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              Billiard Championship
            </h1>
            <p style={{ fontSize: 10.5, color: 'var(--text-muted)', lineHeight: 1 }}>
              {tInfo.name || '3-Cushion Tournament Scoreboard'}
            </p>
          </div>
        </div>

        <span className="pill pill-sky">
          12 Equipos · 4 Grupos
        </span>
      </header>

      {/* ══════════════════════════════════════════════
          HORIZONTAL TOOLBAR (sticky below header)
      ══════════════════════════════════════════════ */}
      <nav className="toolbar-bar" aria-label="Herramientas del campeonato">
        <div className="tb-group">
          <button
            type="button"
            className={`tb-tab ${activeTab === 'all' ? 'active' : ''}`}
            onClick={() => setActiveTab('all')}
          >
            <LayoutGrid size={15} />
            Vista Completa
          </button>
          <button
            type="button"
            className={`tb-tab ${activeTab === 'groups' ? 'active' : ''}`}
            onClick={() => setActiveTab('groups')}
          >
            <Users size={15} />
            Fase de Grupos
          </button>
          <button
            type="button"
            className={`tb-tab ${activeTab === 'knockout' ? 'active' : ''}`}
            onClick={() => setActiveTab('knockout')}
          >
            <Swords size={15} />
            Cuadro Eliminatorio
          </button>
        </div>

        <div className="tb-sep" />

        <div className="tb-group">
          <button type="button" className="tb-primary" onClick={handleLoadJSON}>
            <Upload size={14} />
            Cargar JSON
          </button>
          <button type="button" className="tb-ghost" onClick={handleExportJSON}>
            <Download size={14} />
            Exportar JSON
          </button>
        </div>

        <div className="tb-sep" />

        <div className="tb-group">
          <button type="button" className="tb-ghost" onClick={handleResetScores}>
            <RotateCcw size={14} />
            Limpiar Marcadores
          </button>
          <button type="button" className="tb-ghost" onClick={handleLoadSample}>
            <Trophy size={14} />
            Ejemplo
          </button>
          <button type="button" className="tb-ghost" onClick={() => setIsHelpOpen(true)}>
            <HelpCircle size={14} />
            Guía JSON
          </button>
        </div>
      </nav>

      {/* ══════════════════════════════════════════════
          MAIN WORKSPACE
      ══════════════════════════════════════════════ */}
      <main
        style={{
          flex: 1,
          width: '100%',
          maxWidth: 1440,
          margin: '0 auto',
          padding: '18px 20px 32px',
          display: 'flex',
          flexDirection: 'column',
          gap: 22,
        }}
      >
        {/* Notification banner */}
        {banner && (
          <div
            className="fade-in"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '10px 14px',
              borderRadius: 'var(--radius-md)',
              background: banner.type === 'err' ? 'rgba(239, 68, 68, 0.14)' : 'rgba(16, 185, 129, 0.12)',
              border: `1px solid ${banner.type === 'err' ? 'rgba(239, 68, 68, 0.4)' : 'rgba(16, 185, 129, 0.35)'}`,
              color: banner.type === 'err' ? '#fca5a5' : '#6ee7b7',
              fontSize: 12.5,
              fontWeight: 500,
            }}
          >
            {banner.type === 'err' ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
            <span>{banner.text}</span>
          </div>
        )}

        {/* Tournament Summary Bar */}
        <div
          className="glass-panel"
          style={{
            padding: '14px 18px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 14,
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <h2 style={{ fontSize: 20, fontWeight: 800, color: 'var(--text)' }}>
                {tInfo.name || 'Campeonato de Billar'}
              </h2>
              <span className="pill pill-emerald">Mejor de {tInfo.bestOfSets || 3} Sets</span>
            </div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                flexWrap: 'wrap',
                marginTop: 5,
                fontSize: 12,
                color: 'var(--text-muted)',
              }}
            >
              {tInfo.subtitle && <span>{tInfo.subtitle}</span>}
              {tInfo.location && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <MapPin size={12} color="var(--sky-light)" /> {tInfo.location}
                </span>
              )}
              {tInfo.date && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <Calendar size={12} color="var(--sky-light)" /> {tInfo.date}
                </span>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 10.5, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                Progreso del Torneo
              </div>
              <div style={{ fontSize: 16, fontWeight: 800, fontFamily: 'var(--font-mono)', color: 'var(--sky-light)' }}>
                {finishedMatches} / {totalMatches} partidos
              </div>
            </div>
          </div>
        </div>

        {/* Views */}
        {(activeTab === 'all' || activeTab === 'knockout') && (
          <KnockoutView
            resolved={resolved}
            onSelectMatch={setSelectedMatch}
            onCelebrate={handleCelebrate}
            bestOfSets={bestOfSets}
          />
        )}

        {(activeTab === 'all' || activeTab === 'groups') && (
          <GroupsView
            groupResults={resolved.groupResults}
            onSelectMatch={setSelectedMatch}
            bestOfSets={bestOfSets}
          />
        )}
      </main>

      {/* ══════════════════════════════════════════════
          FOOTER (matching billiard-sketcher)
      ══════════════════════════════════════════════ */}
      <footer
        style={{
          borderTop: '1px solid var(--border)',
          padding: '9px 20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: 10.5,
          color: 'var(--text-subtle)',
          background: 'rgba(7,9,15,0.9)',
          flexShrink: 0,
        }}
      >
        <span>Billiard Championship · Haz clic en cualquier partido para editar sus 3 sets</span>
        <span
          style={{
            fontSize: 10,
            color: 'rgba(14,165,233,0.5)',
            fontFamily: "'SF Mono', monospace",
          }}
        >
          CARAMBOLA 3C
        </span>
      </footer>

      {/* Match Score Editor Modal */}
      {selectedMatch && (
        <MatchModal
          match={selectedMatch}
          onClose={() => setSelectedMatch(null)}
          onSave={handleSaveMatch}
          bestOfSets={bestOfSets}
        />
      )}

      {/* JSON Schema & Rules Help Modal */}
      <JsonHelpModal
        isOpen={isHelpOpen}
        onClose={() => setIsHelpOpen(false)}
        onDownloadSample={handleExportJSON}
      />
    </div>
  );
}
