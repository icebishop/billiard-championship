/**
 * Evaluate a best-of-3-sets billiard match.
 */
export function evaluateMatch(match, bestOfSets = 3) {
  const sets = Array.isArray(match?.sets) ? match.sets : [];
  const neededToWin = Math.ceil(bestOfSets / 2);

  let setsA = 0;
  let setsB = 0;
  let ptsA = 0;
  let ptsB = 0;

  for (const s of sets) {
    const a = Number(s?.a ?? 0);
    const b = Number(s?.b ?? 0);
    if (Number.isNaN(a) || Number.isNaN(b)) continue;
    ptsA += a;
    ptsB += b;
    if (a > b) setsA += 1;
    else if (b > a) setsB += 1;
  }

  let winnerSide = null;
  if (setsA >= neededToWin && setsA > setsB) winnerSide = 'A';
  else if (setsB >= neededToWin && setsB > setsA) winnerSide = 'B';
  else if (match?.status === 'finished' && setsA !== setsB) {
    winnerSide = setsA > setsB ? 'A' : 'B';
  }

  const isFinished = winnerSide !== null || match?.status === 'finished';

  return {
    setsA,
    setsB,
    ptsA,
    ptsB,
    winnerSide,
    isFinished,
    playedSetsCount: sets.filter((s) => (Number(s?.a ?? 0) > 0 || Number(s?.b ?? 0) > 0)).length,
  };
}

/**
 * Compute standings for a single 3-team group.
 * Top 2 teams qualify for the Knockout Death Match round (Quarterfinals).
 */
export function computeGroupStandings(group, bestOfSets = 3) {
  const statsMap = new Map();

  for (const team of group.teams || []) {
    statsMap.set(team.id, {
      team,
      played: 0,
      won: 0,
      lost: 0,
      matchPts: 0,
      setsWon: 0,
      setsLost: 0,
      setDiff: 0,
      ptsFor: 0,
      ptsAgainst: 0,
      ptsDiff: 0,
    });
  }

  const matches = group.matches || [];
  let finishedMatches = 0;

  for (const match of matches) {
    const ev = evaluateMatch(match, bestOfSets);
    const rowA = statsMap.get(match.teamA);
    const rowB = statsMap.get(match.teamB);
    if (!rowA || !rowB) continue;

    if (ev.isFinished && ev.winnerSide) {
      finishedMatches += 1;
      rowA.played += 1;
      rowB.played += 1;

      rowA.setsWon += ev.setsA;
      rowA.setsLost += ev.setsB;
      rowB.setsWon += ev.setsB;
      rowB.setsLost += ev.setsA;

      rowA.ptsFor += ev.ptsA;
      rowA.ptsAgainst += ev.ptsB;
      rowB.ptsFor += ev.ptsB;
      rowB.ptsAgainst += ev.ptsA;

      if (ev.winnerSide === 'A') {
        rowA.won += 1;
        rowA.matchPts += 2;
        rowB.lost += 1;
      } else {
        rowB.won += 1;
        rowB.matchPts += 2;
        rowA.lost += 1;
      }
    }
  }

  const rows = Array.from(statsMap.values()).map((r) => ({
    ...r,
    setDiff: r.setsWon - r.setsLost,
    ptsDiff: r.ptsFor - r.ptsAgainst,
  }));

  rows.sort((a, b) => {
    if (b.matchPts !== a.matchPts) return b.matchPts - a.matchPts;
    if (b.setDiff !== a.setDiff) return b.setDiff - a.setDiff;
    if (b.ptsDiff !== a.ptsDiff) return b.ptsDiff - a.ptsDiff;
    if (b.ptsFor !== a.ptsFor) return b.ptsFor - a.ptsFor;
    return a.team.name.localeCompare(b.team.name);
  });

  const isGroupComplete = matches.length > 0 && finishedMatches === matches.length;

  return {
    groupId: group.id,
    groupName: group.name,
    isGroupComplete,
    finishedMatches,
    totalMatches: matches.length,
    standings: rows.map((row, idx) => ({
      ...row,
      rank: idx + 1,
      qualified: idx < 2,
    })),
  };
}

/**
 * Resolve the entire championship: groups, standings, quarterfinals, semifinals, 3rd place, final, and podium.
 */
export function resolveTournament(data) {
  const bestOfSets = data?.tournament?.bestOfSets ?? 3;
  const groups = data?.groups || [];

  const teamMap = new Map();
  for (const g of groups) {
    for (const t of g.teams || []) {
      teamMap.set(t.id, { ...t, groupId: g.id, groupName: g.name });
    }
  }

  const groupResults = groups.map((g) => {
    const standingsData = computeGroupStandings(g, bestOfSets);
    const enrichedMatches = (g.matches || []).map((m) => {
      const ev = evaluateMatch(m, bestOfSets);
      const teamAObj = teamMap.get(m.teamA) || null;
      const teamBObj = teamMap.get(m.teamB) || null;
      return {
        ...m,
        stage: 'group',
        groupName: g.name,
        teamAObj,
        teamBObj,
        eval: ev,
        winnerId: ev.winnerSide === 'A' ? m.teamA : ev.winnerSide === 'B' ? m.teamB : null,
        loserId: ev.winnerSide === 'A' ? m.teamB : ev.winnerSide === 'B' ? m.teamA : null,
      };
    });

    return {
      ...standingsData,
      matches: enrichedMatches,
    };
  });

  // Slot map: A1, A2, B1, B2, C1, C2, D1, D2
  const slotMap = new Map();
  for (const gr of groupResults) {
    for (const row of gr.standings) {
      slotMap.set(`${gr.groupId}${row.rank}`, {
        team: row.team,
        provisional: !gr.isGroupComplete,
      });
    }
  }

  const resolveTeamRef = (explicitId, slotCode) => {
    if (explicitId && teamMap.has(explicitId)) {
      return { team: teamMap.get(explicitId), provisional: false, slotLabel: slotCode || '' };
    }
    if (slotCode && slotMap.has(slotCode)) {
      const entry = slotMap.get(slotCode);
      return { team: entry.team, provisional: entry.provisional, slotLabel: slotCode };
    }
    return { team: null, provisional: true, slotLabel: slotCode || 'TBD' };
  };

  const ko = data?.knockout || {};

  // 1. Quarterfinals (Death Match Round 1: 8 classified teams -> 4 winners)
  const quarterfinals = (ko.quarterfinals || []).map((m) => {
    const refA = resolveTeamRef(m.teamA, m.slotA);
    const refB = resolveTeamRef(m.teamB, m.slotB);
    const ev = evaluateMatch(m, bestOfSets);
    const idA = refA.team?.id || null;
    const idB = refB.team?.id || null;
    return {
      ...m,
      stage: 'quarterfinal',
      teamAObj: refA.team,
      teamBObj: refB.team,
      slotALabel: m.slotA || 'TBD',
      slotBLabel: m.slotB || 'TBD',
      provisionalA: refA.provisional,
      provisionalB: refB.provisional,
      eval: ev,
      winnerId: ev.winnerSide === 'A' ? idA : ev.winnerSide === 'B' ? idB : null,
      loserId: ev.winnerSide === 'A' ? idB : ev.winnerSide === 'B' ? idA : null,
    };
  });

  const qfMap = new Map(quarterfinals.map((m) => [m.id, m]));

  // 2. Semifinals (Death Match Round 2: 4 winners -> 2 finalists & 2 for 3rd/4th place)
  const semifinals = (ko.semifinals || []).map((m) => {
    const prevA = qfMap.get(m.fromA);
    const prevB = qfMap.get(m.fromB);
    const idA = m.teamA || prevA?.winnerId || null;
    const idB = m.teamB || prevB?.winnerId || null;
    const teamAObj = idA ? teamMap.get(idA) || null : null;
    const teamBObj = idB ? teamMap.get(idB) || null : null;
    const ev = evaluateMatch(m, bestOfSets);
    return {
      ...m,
      stage: 'semifinal',
      teamAObj,
      teamBObj,
      slotALabel: m.fromA ? `Ganador ${m.fromA}` : 'TBD',
      slotBLabel: m.fromB ? `Ganador ${m.fromB}` : 'TBD',
      provisionalA: !idA,
      provisionalB: !idB,
      eval: ev,
      winnerId: ev.winnerSide === 'A' ? idA : ev.winnerSide === 'B' ? idB : null,
      loserId: ev.winnerSide === 'A' ? idB : ev.winnerSide === 'B' ? idA : null,
    };
  });

  const sfMap = new Map(semifinals.map((m) => [m.id, m]));

  const resolveFromSF = (ref) => {
    if (!ref) return null;
    if (ref.endsWith('_WINNER')) {
      const sf = sfMap.get(ref.replace('_WINNER', ''));
      return sf?.winnerId || null;
    }
    if (ref.endsWith('_LOSER')) {
      const sf = sfMap.get(ref.replace('_LOSER', ''));
      return sf?.loserId || null;
    }
    return sfMap.get(ref)?.winnerId || null;
  };

  // 3. 3rd & 4th Place Match
  const rawThird = ko.thirdPlace || {
    id: 'P3',
    label: '3er y 4to Puesto',
    fromA: 'SF1_LOSER',
    fromB: 'SF2_LOSER',
    table: 'Mesa 2',
    status: 'pending',
    sets: [],
  };
  const thirdIdA = rawThird.teamA || resolveFromSF(rawThird.fromA);
  const thirdIdB = rawThird.teamB || resolveFromSF(rawThird.fromB);
  const thirdEv = evaluateMatch(rawThird, bestOfSets);
  const thirdPlace = {
    ...rawThird,
    stage: 'thirdPlace',
    teamAObj: thirdIdA ? teamMap.get(thirdIdA) || null : null,
    teamBObj: thirdIdB ? teamMap.get(thirdIdB) || null : null,
    slotALabel: 'Perdedor SF1',
    slotBLabel: 'Perdedor SF2',
    eval: thirdEv,
    winnerId: thirdEv.winnerSide === 'A' ? thirdIdA : thirdEv.winnerSide === 'B' ? thirdIdB : null,
    loserId: thirdEv.winnerSide === 'A' ? thirdIdB : thirdEv.winnerSide === 'B' ? thirdIdA : null,
  };

  // 4. Grand Final
  const rawFinal = ko.final || {
    id: 'FIN',
    label: 'Gran Final',
    fromA: 'SF1_WINNER',
    fromB: 'SF2_WINNER',
    table: 'Mesa Central',
    status: 'pending',
    sets: [],
  };
  const finIdA = rawFinal.teamA || resolveFromSF(rawFinal.fromA);
  const finIdB = rawFinal.teamB || resolveFromSF(rawFinal.fromB);
  const finEv = evaluateMatch(rawFinal, bestOfSets);
  const finalMatch = {
    ...rawFinal,
    stage: 'final',
    teamAObj: finIdA ? teamMap.get(finIdA) || null : null,
    teamBObj: finIdB ? teamMap.get(finIdB) || null : null,
    slotALabel: 'Ganador SF1',
    slotBLabel: 'Ganador SF2',
    eval: finEv,
    winnerId: finEv.winnerSide === 'A' ? finIdA : finEv.winnerSide === 'B' ? finIdB : null,
    loserId: finEv.winnerSide === 'A' ? finIdB : finEv.winnerSide === 'B' ? finIdA : null,
  };

  const podium = {
    first: finalMatch.winnerId ? teamMap.get(finalMatch.winnerId) : null,
    second: finalMatch.loserId ? teamMap.get(finalMatch.loserId) : null,
    third: thirdPlace.winnerId ? teamMap.get(thirdPlace.winnerId) : null,
    fourth: thirdPlace.loserId ? teamMap.get(thirdPlace.loserId) : null,
  };

  return {
    tournament: data?.tournament || {},
    teamMap,
    groupResults,
    quarterfinals,
    semifinals,
    thirdPlace,
    finalMatch,
    podium,
  };
}

/**
 * Validate loaded JSON structure.
 */
export function validateTournamentJson(data) {
  if (!data || typeof data !== 'object') {
    return 'El archivo JSON no contiene un objeto válido.';
  }
  if (!Array.isArray(data.groups) || data.groups.length !== 4) {
    return 'El campeonato debe tener exactamente 4 grupos ("groups" con 4 elementos).';
  }
  for (const g of data.groups) {
    if (!Array.isArray(g.teams) || g.teams.length !== 3) {
      return `El ${g.name || g.id || 'grupo'} debe tener exactamente 3 equipos.`;
    }
    if (!Array.isArray(g.matches)) {
      return `El ${g.name || g.id || 'grupo'} debe incluir un arreglo "matches".`;
    }
  }
  if (!data.knockout || !Array.isArray(data.knockout.quarterfinals) || !Array.isArray(data.knockout.semifinals)) {
    return 'Falta la sección "knockout" con "quarterfinals" y "semifinals".';
  }
  return null;
}
