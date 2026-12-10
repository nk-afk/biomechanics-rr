/* Players · the day's trialists, grouped by role, as sortable tables. No history yet:
   status is today's (his last balls against his first), and his own range arrives in Camp 3.
   Personal details (position, age, height, mass) live on his profile, not here.
   Selecting a player opens his profile (the whole camp), not the session. */
(function () {
  var F = MeridianFormat, B = window.BIO, S = B.session, U = window.BioUI, Fd = window.BioFindings, LEVEL = U.LEVEL;
  U.setNav();
  var val = U.val;

  var GROUPS = [{ v: 'bat', label: 'Batters', roles: ['batter', 'keeper'] }, { v: 'pace', label: 'Pace bowlers', roles: ['pace'] }, { v: 'spin', label: 'Spin bowlers', roles: ['spin'] }];
  var RANKS = { outside: 2, watch: 1, normal: 0 };

  var players = B.players.map(function (p) {
    var area = B.isBowler(p) ? 'bowling' : 'batting', rows = B.profile(p, area), ev = rows.meta, secs = Fd.forPlayer(p);
    var b = B.bioOf(p.id);
    var look = window.BioAttention.of(p), status = look.status;   // same status and headline as Squad (attention.js)
    var played = ev.filter(function (e) { return e.outcome !== 'left'; });
    var pace = rows.filter(function (r) { return r.def.key === 'pace'; })[0];
    var latest = B.isBowler(p) ? ev.length + ' balls · ' + val(pace.current, 'km/h', 1)
                               : ev.length + ' faced · ' + Math.round(100 * played.filter(function (e) { return e.outcome === 'control'; }).length / played.length) + '% control';
    var run = B.runningLoad(p), days = B.daysOf(p);
    return Object.assign({}, p, { bio: b, look: look, status: status, latest: latest, run: run, days: days,
      group: GROUPS.filter(function (g) { return g.roles.indexOf(p.role) > -1; })[0].v });
  });

  /* ---- Header + summary ------------------------------------------------------------ */
  document.getElementById('ctx').textContent = F.join(S.phase, S.title, F.date(S.date));
  document.getElementById('pageSub').textContent = players.length + ' players on ' + B.session.id + ' of the trial camp · IDs are by first day (D1-P01, D2-P01) · select a player to open his day';
  document.getElementById('sumUnit').textContent = B.session.id + ' of 3 · ' + F.date(S.date);
  document.getElementById('sumNote').textContent = 'Each player\u2019s own range arrives in Camp 3 if he attends regularly · today compares him with his first balls and today\u2019s group';
  var count = function (f) { return players.filter(f).length; };
  document.getElementById('kpis').innerHTML = [
    { n: players.length, label: 'Players' },
    { n: count(function (p) { return B.isBowler(p); }) + ' / ' + count(function (p) { return !B.isBowler(p); }), label: 'Bowlers / batters' },
    { n: count(function (p) { return p.status === 'outside'; }), label: 'Changed late in the day', cls: 'bad' },
    { n: count(function (p) { return p.status === 'watch'; }), label: 'To watch', cls: 'warn' },
    { n: count(function (p) { return p.status === 'normal'; }), label: 'Steady today' },
    { n: players[0] ? players[0].days.length : 0, label: 'Days recorded, this group' }
  ].map(function (k) { return '<div class="kpi ' + (k.cls || '') + '"><div class="kpi-num">' + (typeof k.n === 'number' ? F.num(k.n) : k.n) + '</div><div class="kpi-label">' + k.label + '</div></div>'; }).join('');

  /* ---- Filters ---------------------------------------------------------------------- */
  var state = { group: 'all', norm: 'all', q: '' };
  var roster = document.getElementById('roster'), chipBox = document.getElementById('roleChips'), normDd = document.getElementById('normDd');
  chipBox.innerHTML = [{ v: 'all', label: 'All', n: players.length }].concat(GROUPS.map(function (g) { return { v: g.v, label: g.label, n: count(function (p) { return p.group === g.v; }) }; }))
    .map(function (c) { return '<button class="fchip" type="button" data-group="' + c.v + '">' + c.label + ' · ' + c.n + '</button>'; }).join('');
  function matches(p) {
    if (state.group !== 'all' && p.group !== state.group) return false;
    if (state.norm !== 'all' && p.status !== state.norm) return false;
    if (state.q && (p.name + ' ' + p.code).toLowerCase().indexOf(state.q) === -1) return false;
    return true;
  }

  /* ---- One table per role ------------------------------------------------------------------ */
  function row(p) {
    var st = window.BioAttention.mark(p.status);
    return '<tr class="clickable" data-player="' + p.id + '" tabindex="0">' +
      '<td data-sort="' + p.name + '"><div class="cell-player"><span class="pc-ava">' + p.short + '</span><div><span class="pc-name">' + p.name + ' · ' + p.code + '</span><span class="pc-sub">' + p.style + '</span></div></div></td>' +
      '<td data-sort="' + RANKS[p.status] + '">' + st + (p.status !== 'normal' && p.look.lead ? '<div class="pc-sub pl-why">' + window.BioAttention.what(p.look, true) + (p.look.more ? ' · +' + p.look.more + ' more' : '') + '</div>' : '') + '</td>' +
      '<td data-sort="' + p.days.length + '">Camp 1 · ' + p.days.length + (p.days.length > 1 ? ' days' : ' day') + '<div class="pc-sub nowrap">Own range from Camp 3</div></td>' +
      '<td class="num" data-sort="' + p.run.distance + '">' + F.num(p.run.distance) + '</td>' +
      '<td>' + p.latest + '</td>' +
      '<td class="col-act"><i class="ph ph-caret-right soft"></i></td></tr>';
  }
  function render() {
    var shown = 0;
    roster.innerHTML = GROUPS.map(function (g) {
      var list = players.filter(function (p) { return p.group === g.v && matches(p); })
        .sort(function (a, b) { return RANKS[b.status] - RANKS[a.status] || a.code.localeCompare(b.code); });
      shown += list.length;
      if (!list.length) return '';
      return '<div class="role-sec"><div class="sec-head"><h2 class="sec-title">' + g.label + '</h2><span class="soft">' + list.length + '</span></div>' +
        '<div class="table-wrap"><table class="dtable" data-sortable><thead><tr>' +
          '<th class="sortable">Player</th><th class="sortable">Today</th><th class="sortable">Recorded</th>' +
          '<th class="sortable num">Distance today, m</th><th>' + S.id + '</th><th class="col-act"></th>' +
        '</tr></thead><tbody>' + list.map(row).join('') + '</tbody></table></div></div>';
    }).join('');
    if (!shown) roster.innerHTML = '<div class="card"><div class="empty"><span class="empty-ic"><i class="ph ph-magnifying-glass"></i></span><span class="empty-title">No players match</span>' +
      '<span class="empty-text">Try a different name or clear the filters.</span><div class="empty-act"><button class="btn sm" type="button" data-clear>Clear filters</button></div></div></div>';
    MeridianTable.init(roster);
    var filtered = state.group !== 'all' || state.norm !== 'all' || state.q;
    document.getElementById('resultCount').textContent = shown + (shown === 1 ? ' player' : ' players');
    document.getElementById('clearBtn').hidden = !filtered;
    [].forEach.call(chipBox.children, function (b) { var on = b.dataset.group === state.group; b.classList.toggle('active', on); b.setAttribute('aria-pressed', on); });
  }
  function clearFilters() { state = { group: 'all', norm: 'all', q: '' }; normDd.dropdown.value = 'all'; document.getElementById('q').value = ''; render(); }

  chipBox.addEventListener('click', function (e) { var b = e.target.closest('[data-group]'); if (b) { state.group = b.dataset.group; render(); } });
  normDd.addEventListener('change', function (e) { state.norm = e.detail.value; render(); });
  document.getElementById('q').addEventListener('input', function (e) { state.q = e.target.value.trim().toLowerCase(); render(); });
  document.getElementById('clearBtn').addEventListener('click', clearFilters);
  function openRow(e) {
    if (e.target.closest('[data-clear]')) { clearFilters(); return; }
    var r = e.target.closest('[data-player]'); if (r) location.href = U.playerUrl(r.dataset.player) + '&from=players';
  }
  roster.addEventListener('click', openRow);
  roster.addEventListener('keydown', function (e) { if (e.key === 'Enter') openRow(e); });
  render();
})();
