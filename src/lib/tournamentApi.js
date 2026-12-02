/**
 * Tournament API — thin wrapper over Supabase auto-generated REST API.
 *
 * Copy this file into the frontend at: src/lib/tournamentApi.js
 *
 * This module exposes the same data shape the frontend already uses,
 * so the existing tournamentEngine.js requires zero changes.
 *
 * Usage in App.jsx:
 *   import { loadTournament, saveMatch } from './lib/tournamentApi';
 */

import { supabase } from './supabaseClient';

// ─────────────────────────────────────────────────────────────────────────────
// READ  — assemble the full tournament JSON from the four Supabase tables
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Load the full tournament document for a given tournament UUID.
 * Returns the same nested JSON shape that the frontend currently reads from
 * sampleChampionship.json, so resolveTournament() works unchanged.
 *
 * @param {string} tournamentId  UUID from the tournaments table
 * @returns {Promise<object>}    { tournament, groups, knockout }
 */
export async function loadTournament(tournamentId) {
  // 1. Tournament header
  const { data: t, error: tErr } = await supabase
    .from('tournaments')
    .select('*')
    .eq('id', tournamentId)
    .single();
  if (tErr) throw tErr;

  // 2. Groups
  const { data: groups, error: gErr } = await supabase
    .from('groups')
    .select('*')
    .eq('tournament_id', tournamentId)
    .order('id');
  if (gErr) throw gErr;

  // 3. Teams (non-reserve, with group assignment)
  const { data: teams, error: tmErr } = await supabase
    .from('teams')
    .select('*')
    .eq('tournament_id', tournamentId)
    .eq('is_reserve', false)
    .order('pair_number');
  if (tmErr) throw tmErr;

  // 4. Matches + sets in one joined query
  const { data: matches, error: mErr } = await supabase
    .from('matches')
    .select(`
      *,
      match_sets (set_index, score_a, score_b)
    `)
    .eq('tournament_id', tournamentId)
    .order('order_index');
  if (mErr) throw mErr;

  // ── Helper to convert a DB match row → frontend match shape ──────────────
  const toFrontendMatch = (m) => {
    // Sort sets by index and map to { a, b }
    const sets = (m.match_sets || [])
      .sort((a, b) => a.set_index - b.set_index)
      .map((s) => ({ a: s.score_a, b: s.score_b }));

    return {
      id:     m.id,
      label:  m.label,
      table:  m.table_name,
      status: m.status,
      sets,
      // group matches
      teamA: m.team_a_id ?? undefined,
      teamB: m.team_b_id ?? undefined,
      // knockout: slot references
      slotA: m.slot_a ?? undefined,
      slotB: m.slot_b ?? undefined,
      // knockout: chain references
      fromA: m.from_a ?? undefined,
      fromB: m.from_b ?? undefined,
    };
  };

  // ── Helper to convert a DB team row → frontend team shape ────────────────
  const toFrontendTeam = (tm) => ({
    id:         tm.id,
    pairNumber: Number(tm.pair_number) || tm.pair_number,
    name:       tm.name,
    players:    tm.players,
    hcpTotal:   tm.hcp_total,
  });

  // ── Assemble groups[] ─────────────────────────────────────────────────────
  const groupsData = groups.map((g) => ({
    id:           g.id,
    name:         g.name,
    scheduledDay: g.scheduled_day,
    teams:  teams
      .filter((tm) => tm.group_id === g.id)
      .map(toFrontendTeam),
    matches: matches
      .filter((m) => m.stage === 'group' && m.group_id === g.id)
      .sort((a, b) => a.order_index - b.order_index)
      .map(toFrontendMatch),
  }));

  // ── Assemble knockout{} ───────────────────────────────────────────────────
  const byStage = (stage) =>
    matches
      .filter((m) => m.stage === stage)
      .sort((a, b) => a.order_index - b.order_index)
      .map(toFrontendMatch);

  const thirdRow  = matches.find((m) => m.stage === 'thirdPlace');
  const finalRow  = matches.find((m) => m.stage === 'final');

  const knockout = {
    quarterfinals: byStage('quarterfinal'),
    semifinals:    byStage('semifinal'),
    thirdPlace:    thirdRow  ? toFrontendMatch(thirdRow)  : undefined,
    final:         finalRow  ? toFrontendMatch(finalRow)  : undefined,
  };

  // ── Tournament header ─────────────────────────────────────────────────────
  const tournament = {
    name:             t.name,
    subtitle:         t.subtitle,
    location:         t.location,
    date:             t.date,
    setTargetPoints:  t.set_target_points,
    bestOfSets:       t.best_of_sets,
  };

  return { tournament, groups: groupsData, knockout };
}

// ─────────────────────────────────────────────────────────────────────────────
// WRITE — save a single match result  (sets + table + status)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Persist a match result back to Supabase.
 * Mirrors the handleSaveMatch() signature already used in App.jsx.
 *
 * @param {string} tournamentId   UUID
 * @param {string} matchId        e.g. 'A-M1', 'QF1', 'FIN'
 * @param {{ sets: {a,b}[], table: string, status: string }} updates
 */
export async function saveMatch(tournamentId, matchId, updates) {
  // 1. Update the match row (table_name, status)
  const { error: mErr } = await supabase
    .from('matches')
    .update({
      table_name: updates.table,
      status:     updates.status,
    })
    .eq('id', matchId)
    .eq('tournament_id', tournamentId);

  if (mErr) throw mErr;

  // 2. Upsert each set score
  const setRows = updates.sets.map((s, idx) => ({
    match_id:      matchId,
    tournament_id: tournamentId,
    set_index:     idx,
    score_a:       s.a,
    score_b:       s.b,
  }));

  const { error: sErr } = await supabase
    .from('match_sets')
    .upsert(setRows, { onConflict: 'match_id,tournament_id,set_index' });

  if (sErr) throw sErr;
}

// ─────────────────────────────────────────────────────────────────────────────
// WRITE — reset all scores in a tournament  (matches back to pending)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Reset every match to pending with zeroed sets.
 * @param {string} tournamentId
 */
export async function resetTournamentScores(tournamentId) {
  // Reset all matches to pending
  const { error: mErr } = await supabase
    .from('matches')
    .update({ status: 'pending' })
    .eq('tournament_id', tournamentId);
  if (mErr) throw mErr;

  // Zero out all set scores
  const { error: sErr } = await supabase
    .from('match_sets')
    .update({ score_a: 0, score_b: 0 })
    .eq('tournament_id', tournamentId);
  if (sErr) throw sErr;
}

// ─────────────────────────────────────────────────────────────────────────────
// WRITE — create a brand-new tournament from a validated JSON document
// (equivalent to the existing "Load JSON" feature, but persists to Supabase)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Insert a full tournament document into Supabase and return the new UUID.
 * @param {object} data  The same JSON shape loaded by the frontend
 * @returns {Promise<string>} New tournament UUID
 */
export async function createTournament(data) {
  const t = data.tournament;

  // 1. Insert tournament row
  const { data: inserted, error: tErr } = await supabase
    .from('tournaments')
    .insert({
      name:              t.name,
      subtitle:          t.subtitle   ?? null,
      location:          t.location   ?? null,
      date:              t.date       ?? null,
      set_target_points: t.setTargetPoints ?? 15,
      best_of_sets:      t.bestOfSets      ?? 3,
    })
    .select('id')
    .single();
  if (tErr) throw tErr;

  const tid = inserted.id;

  // 2. Insert groups
  const groupRows = (data.groups || []).map((g) => ({
    id:            g.id,
    tournament_id: tid,
    name:          g.name,
    scheduled_day: g.scheduledDay ?? null,
  }));
  const { error: gErr } = await supabase.from('groups').insert(groupRows);
  if (gErr) throw gErr;

  // 3. Insert teams
  const teamRows = (data.groups || []).flatMap((g) =>
    (g.teams || []).map((tm) => ({
      id:            tm.id,
      tournament_id: tid,
      group_id:      g.id,
      pair_number:   String(tm.pairNumber),
      name:          tm.name,
      players:       tm.players ?? [],
      hcp_total:     tm.hcpTotal ?? 0,
      is_reserve:    false,
    }))
  );
  const { error: tmErr } = await supabase.from('teams').insert(teamRows);
  if (tmErr) throw tmErr;

  // 4. Insert group matches
  const groupMatchRows = (data.groups || []).flatMap((g) =>
    (g.matches || []).map((m, idx) => ({
      id:            m.id,
      tournament_id: tid,
      stage:         'group',
      group_id:      g.id,
      label:         m.label ?? null,
      table_name:    m.table ?? 'Mesa 1',
      status:        m.status ?? 'pending',
      order_index:   idx,
      team_a_id:     m.teamA,
      team_b_id:     m.teamB,
    }))
  );
  const { error: gmErr } = await supabase.from('matches').insert(groupMatchRows);
  if (gmErr) throw gmErr;

  // 5. Insert knockout matches
  const ko = data.knockout || {};
  const koRows = [
    ...(ko.quarterfinals || []).map((m, i) => ({
      id: m.id, tournament_id: tid, stage: 'quarterfinal',
      label: m.label ?? null, table_name: m.table ?? 'Mesa 1',
      status: m.status ?? 'pending', order_index: i,
      slot_a: m.slotA ?? null, slot_b: m.slotB ?? null,
      team_a_id: m.teamA ?? null, team_b_id: m.teamB ?? null,
    })),
    ...(ko.semifinals || []).map((m, i) => ({
      id: m.id, tournament_id: tid, stage: 'semifinal',
      label: m.label ?? null, table_name: m.table ?? 'Mesa 1',
      status: m.status ?? 'pending', order_index: i,
      from_a: m.fromA ?? null, from_b: m.fromB ?? null,
      team_a_id: m.teamA ?? null, team_b_id: m.teamB ?? null,
    })),
    ...(ko.thirdPlace ? [{
      id: ko.thirdPlace.id, tournament_id: tid, stage: 'thirdPlace',
      label: ko.thirdPlace.label ?? '3er y 4to Puesto',
      table_name: ko.thirdPlace.table ?? 'Mesa 2',
      status: ko.thirdPlace.status ?? 'pending', order_index: 0,
      from_a: ko.thirdPlace.fromA ?? null, from_b: ko.thirdPlace.fromB ?? null,
    }] : []),
    ...(ko.final ? [{
      id: ko.final.id, tournament_id: tid, stage: 'final',
      label: ko.final.label ?? 'Gran Final',
      table_name: ko.final.table ?? 'Mesa Central',
      status: ko.final.status ?? 'pending', order_index: 0,
      from_a: ko.final.fromA ?? null, from_b: ko.final.fromB ?? null,
    }] : []),
  ];
  const { error: koErr } = await supabase.from('matches').insert(koRows);
  if (koErr) throw koErr;

  // 6. Insert initial set rows (all zeros) for every match
  const { data: allMatches, error: amErr } = await supabase
    .from('matches')
    .select('id')
    .eq('tournament_id', tid);
  if (amErr) throw amErr;

  const setRows = allMatches.flatMap((m) =>
    [0, 1].map((idx) => ({
      match_id: m.id, tournament_id: tid,
      set_index: idx, score_a: 0, score_b: 0,
    }))
  );
  const { error: srErr } = await supabase.from('match_sets').insert(setRows);
  if (srErr) throw srErr;

  return tid;
}
