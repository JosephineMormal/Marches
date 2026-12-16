/* Calculs du rétroplanning : dates, jours fériés, disponibilité des agents, génération des tâches. */
(function (g) {
  const pd = s => { if (!s) return null; const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null; };
  const iso = d => d ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` : '';
  const addD = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const addM = (d, n) => { const r = new Date(d.getFullYear(), d.getMonth() + n, 1); r.setDate(Math.min(d.getDate(), new Date(r.getFullYear(), r.getMonth() + 1, 0).getDate())); return r; };
  const diff = (a, b) => Math.round((new Date(a.getFullYear(), a.getMonth(), a.getDate()) - new Date(b.getFullYear(), b.getMonth(), b.getDate())) / 864e5);
  const rid = () => Math.random().toString(36).slice(2, 10);

  function easter(y) {
    const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), gg = Math.floor((b - f + 1) / 3),
      h = (19 * a + b - d - gg + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451),
      mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(y, mo - 1, da);
  }
  const HOL = {};
  function holidays(y) {
    if (HOL[y]) return HOL[y];
    const e = easter(y);
    const list = [[0, 1], [4, 1], [4, 8], [6, 14], [7, 15], [10, 1], [10, 11], [11, 25]].map(([m, d]) => iso(new Date(y, m, d)));
    list.push(iso(addD(e, 1)), iso(addD(e, 39)), iso(addD(e, 50)));
    return (HOL[y] = new Set(list));
  }
  const isHoliday = d => holidays(d.getFullYear()).has(iso(d));
  function isWork(d, ag) {
    const w = d.getDay();
    if (w === 0 || w === 6 || isHoliday(d)) return false;
    if (ag) {
      if ((ag.joursOff || []).includes(w)) return false;
      const s = iso(d);
      for (const a of ag.absences || []) if (a.du && a.au && s >= a.du && s <= a.au) return false;
    }
    return true;
  }

  /* Date d'ancrage d'un marché : la date du conseil choisi, sinon la date saisie. */
  function anchorOf(m, E) {
    if (m.echeanceId && E[m.echeanceId]) return pd(E[m.echeanceId].date);
    return pd(m.ancreDate);
  }

  /* Rétroplanning : tâches avant l'ancre calculées à rebours, tâches après calculées vers l'avant.
     Les tâches « en parallèle » démarrent avec la tâche précédente sans décaler la chaîne. */
  function schedule(m, A, E) {
    const T = (m.taches || []).map(t => ({ ...t, debut: null, fin: null }));
    const anc = anchorOf(m, E || {});
    if (!anc || !T.length) return { T, ok: false, anc };
    let ai = T.findIndex(t => t.ancre && !t.parallele);
    if (ai < 0) ai = T.length - 1;
    const valid = (d, t) => t.unite === 'calendaires' || isWork(d, A[t.agentId]);
    const n = t => Math.max(0, Math.round(+t.duree || 0));
    const back = (f, t) => { let s = f, c = 1, k = 0; while (c < n(t) && k++ < 3000) { s = addD(s, -1); if (valid(s, t)) c++; } return s; };
    const fwd = (s, t) => { let f = s, c = 1, k = 0; while (c < n(t) && k++ < 3000) { f = addD(f, 1); if (valid(f, t)) c++; } return f; };
    const firstValid = (d, t, dir) => { let k = 0; while (!valid(d, t) && k++ < 400) d = addD(d, dir); return d; };

    const a = T[ai];
    if (n(a) > 0) { a.fin = firstValid(anc, a, -1); a.debut = back(a.fin, a); } else { a.debut = a.fin = anc; }
    let next = a.debut;
    for (let i = ai - 1; i >= 0; i--) {
      const t = T[i]; if (t.parallele) continue;
      if (!n(t)) { t.debut = t.fin = addD(next, -1); next = t.debut; continue; }
      t.fin = firstValid(addD(next, -1), t, -1); t.debut = back(t.fin, t); next = t.debut;
    }
    let prev = a.fin;
    for (let i = ai + 1; i < T.length; i++) {
      const t = T[i]; if (t.parallele) continue;
      if (!n(t)) { t.debut = t.fin = addD(prev, 1); prev = t.fin; continue; }
      t.debut = firstValid(addD(prev, 1), t, 1); t.fin = fwd(t.debut, t); prev = t.fin;
    }
    for (let i = 0; i < T.length; i++) {
      const t = T[i]; if (!t.parallele) continue;
      let r = i - 1; while (r >= 0 && T[r].parallele) r--;
      const ref = r >= 0 ? T[r] : T.find(x => !x.parallele);
      if (!ref || !ref.debut) continue;
      if (t.acteur === 'Réunion') { t.debut = t.fin = ref.fin; continue; }
      if (!n(t)) { t.debut = t.fin = ref.debut; continue; }
      t.debut = firstValid(ref.debut, t, 1); t.fin = fwd(t.debut, t);
    }
    /* Deux passes vers l'avant : 1) dates prévues fixées à la main (debutFixe/finFixe) -> planning prévu ;
       2) dates réelles (debutReel/finReel) -> planning recalé. Un retard pousse les tâches suivantes ; une avance ne les tire pas.
       L'ancre (conseil, date souhaitée) reste fixe : si elle est dépassée, elle est marquée en conflit. */
    const pass = (kd, kf) => {
      let prev = null, conf = 0;
      for (const t of T) { t._d = t.debut; t._f = t.fin; }
      for (let i = 0; i < T.length; i++) {
        const t = T[i]; if (t.parallele || !t.debut) continue;
        const dr = pd(t[kd]), fr = pd(t[kf]);
        if (i === ai && !dr && !fr) {
          t.conflit = prev && prev >= t.debut ? diff(prev, t.debut) + 1 : 0; conf = Math.max(conf, t.conflit);
          prev = t.fin; continue;
        }
        let st = dr || t._d;
        if (!dr && prev && st <= prev) st = n(t) ? firstValid(addD(prev, 1), t, 1) : addD(prev, 1);
        let f = fr || (+st === +t._d ? t._f : (n(t) ? fwd(st, t) : st));
        if (f < st) f = st;
        t.debut = st; t.fin = f; prev = f;
      }
      for (let i = 0; i < T.length; i++) {
        const t = T[i]; if (!t.parallele || !t.debut) continue;
        let r = i - 1; while (r >= 0 && T[r].parallele) r--;
        const ref = r >= 0 ? T[r] : null;
        const dr = pd(t[kd]), fr = pd(t[kf]);
        if (t.acteur === 'Réunion') { t.debut = t.fin = dr || (ref ? ref.fin : t._d); continue; }
        const st = dr || (ref && ref.debut > t._d ? firstValid(ref.debut, t, 1) : t._d);
        t.debut = st; t.fin = fr || (+st === +t._d ? t._f : (n(t) ? fwd(st, t) : st));
      }
      for (const t of T) { delete t._d; delete t._f; }
      return conf;
    };
    pass('debutFixe', 'finFixe');
    for (const t of T) { t.debutPrevu = t.debut; t.finPrevu = t.fin; t.conflitPrevu = t.conflit || 0; }
    const conflit = pass('debutReel', 'finReel');
    for (const t of T) if (t.fin && t.finPrevu) t.retard = diff(t.fin, t.finPrevu);
    const ds = T.filter(t => t.debut);
    const debut = new Date(Math.min(...ds.map(t => t.debut))), fin = new Date(Math.max(...ds.map(t => t.fin)));
    return { T, ok: true, anc, debut, fin, conflit, debutPrevu: new Date(Math.min(...ds.map(t => t.debutPrevu))), finPrevu: new Date(Math.max(...ds.map(t => t.finPrevu))) };
  }

  const COND = {
    toujours: () => true,
    visite: p => !!p.visite,
    negociation: p => !!p.negociation,
    lots: p => (+p.lots || 1) > 1,
    complexe: p => p.complexite === 'Complexe',
  };
  const CX = { Simple: 0.8, Standard: 1, Complexe: 1.3 };

  /* Génère les tâches d'un marché à partir d'un processus type et des paramètres saisis. */
  const keep = (t, p) => t.option ? (p.options || []).includes(t.option) : (COND[t.condition || 'toujours'] || COND.toujours)(p);
  function generate(tpl, p) {
    const cx = CX[p.complexite] || 1, lots = Math.max(1, +p.lots || 1);
    return (tpl.taches || []).filter(t => keep(t, p)).map(t => ({
      id: rid(), nom: t.nom, acteur: t.acteur, unite: t.unite || 'ouvres', parallele: !!t.parallele, ancre: !!t.ancre,
      niveau: t.niveau || 'etape', option: t.option || '', reunion: !!t.reunion, reunionObjet: t.reunionObjet || '',
      duree: t.acteur === 'Jalon' ? (+t.duree || 0) : Math.round((+t.duree || 0) * (t.unite === 'calendaires' ? 1 : cx) + (+t.parLot || 0) * (lots - 1)),
      agentId: t.acteur === 'Marchés' ? (p.gm || '') : t.acteur === 'Prescripteur' ? (p.ref || '') : '',
      statut: 'À faire',
    }));
  }

  /* Réunions clés : une réunion service marchés / prescripteur à la fin de chaque étape marquée. skip = ids d'étapes à ignorer. */
  function meetings(T) { return T.filter(t => t.reunion && t.acteur !== 'Réunion'); }
  function withMeetings(T, skip) {
    const out = [];
    for (const t of T) {
      out.push(t);
      if (t.reunion && t.acteur !== 'Réunion' && !(skip || []).includes(t.id))
        out.push({ id: t.id + '-r', nom: 'Réunion marchés / prescripteur : ' + (t.reunionObjet || t.nom), acteur: 'Réunion', duree: 0, unite: 'ouvres', parallele: true, ancre: false, niveau: 'sous', option: '', agentId: '', statut: 'À faire', apres: t.id });
    }
    return out;
  }

  /* Durée approximative d'un processus type en jours calendaires (sert aux alertes de renouvellement). */
  function leadDays(tpl) {
    if (!tpl) return 270;
    return Math.round((tpl.taches || []).filter(t => !t.parallele).reduce((s, t) => s + (t.unite === 'calendaires' ? +t.duree || 0 : (+t.duree || 0) * 7 / 5), 0));
  }

  g.CORE = { pd, iso, addD, addM, diff, rid, isWork, isHoliday, schedule, generate, meetings, withMeetings, leadDays, anchorOf, COND, CX };
})(typeof window !== 'undefined' ? window : globalThis);
