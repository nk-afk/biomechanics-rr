/* ============================================================================
   Player profile · who he is, and today. A trialist has no history yet: the
   across-camps views are empty states until Camp 3 (RR plan).
   ----------------------------------------------------------------------------
   Who he is · where he stands in every area · how his key measures moved session
   by session (D-27 → N04) against his camp range · load · his latest session.
   Video is one part of it: the latest-session clips, which open the N04 view.

   BioProfile.render(el, player, { open(sectionId) })
   ============================================================================ */
window.BioProfile = (function () {
  var F = MeridianFormat, B = window.BIO, S = B.session, U = window.BioUI, C = window.BioClip, Ch = window.BioCharts, Fd = window.BioFindings, LEVEL = U.LEVEL;
  var val = U.val;

  function badge(level, normalText) {
    return U.tag(level);
  }
  function fact(k, v) { return '<div class="pf-fact"><dt>' + k + '</dt><dd>' + v + '</dd></div>'; }

  function empty(icon, title, text) {
    return '<div class="empty sm"><span class="empty-ic"><i class="ph ' + icon + '"></i></span><span class="empty-title">' + title + '</span><span class="empty-text">' + text + '</span></div>';
  }
  var CAMP3 = 'His own range across sessions arrives in Camp 3 if he attends regularly (RR plan).';

  function render(el, p) {
    var b = B.bioOf(p.id), secs = Fd.forPlayer(p), days = B.daysOf(p);
    var main = B.isBowler(p) ? 'bowling' : 'batting', rows = B.profile(p, main), ev = rows.meta;
    var run = B.runningLoad(p), D = B.deliveries(p);
    var sec = function (id) { return secs.filter(function (s) { return s.id === id; })[0]; };
    var dayText = days.length > 1 ? 'Days ' + days.join(' and ') : 'Day ' + days[0];

    /* ---- 1 · Who he is: the few details we have (trialist, no history yet) ---------------------- */
    var who = '<div class="card span-4 stack pf-who">' +
      '<div class="pf-id"><span class="pf-ava">' + p.short + '</span><div><div class="pf-name">' + p.name + ' · ' + p.code + '</div><div class="row-sub">' + F.join(B.roles[p.role], p.style) + '</div></div></div>' +
      '<dl class="pf-facts">' +
        fact('Position', b.position) + fact('Age', b.age) + fact('Height', b.height + ' cm') + fact('Body mass', b.mass + ' kg') +
        (B.isBowler(p) ? fact('Bowling arm', p.hand === 'L' ? 'Left' : 'Right') : fact('Bats', p.hand === 'L' ? 'Left-handed' : 'Right-handed')) +
        fact('Recorded', 'Camp 1 · ' + dayText) +
      '</dl>' +
      '<div class="divider"></div>' +
      '<div class="stack tight"><span class="eyebrow">Camp attendance</span><span class="row-sub">Camp 1 · ' + days.length + (days.length > 1 ? ' days' : ' day') + ' recorded. Builds as he attends more camps.</span></div>' +
      '<div class="divider"></div>' +
      '<div class="stack tight"><span class="eyebrow">Injury history</span><span class="row-sub">Nothing recorded yet. Added by the medical staff as he joins.</span></div>' +
      '<p class="chart-note">Height and body mass feed the load estimates.</p>' +
    '</div>';

    /* ---- 2 · Today, area by area (comparisons are within the day) ------------------------------ */
    var standIds = B.isBowler(p) ? ['deliveries', 'action', 'running', 'fielding'] : ['session', 'technique', 'running', 'fielding'];
    var stand = '<div class="card"><div class="chart-head"><span class="eyebrow">' + S.id + ', area by area<span class="chart-unit">against his own first balls today</span></span></div><div class="pf-stand">' +
      standIds.map(sec).filter(Boolean).map(function (s) {
        var icon = s.area === 'running' ? 'ph-person-simple-run' : s.area === 'fielding' ? 'ph-hand-grabbing' : s.id === 'deliveries' ? 'ph-chart-bar' : B.areas[s.area].icon;
        var name = s.id === 'deliveries' ? 'Bowling, delivery by delivery' : s.id === 'action' ? 'Bowling action' : s.id === 'technique' ? 'Batting technique' : s.id === 'session' ? 'Batting outcomes' : s.tab;
        return '<button class="list-row pf-area" type="button" data-open="' + s.id + '"><span class="avatar area-ic"><i class="ph ' + icon + '"></i></span>' +
          '<div class="grow"><div class="row-title">' + name + '</div><div class="row-sub">' + s.a + '</div></div>' + U.tag(s.level) + '<i class="ph ph-caret-right chev"></i></button>';
      }).join('') + '</div></div>';

    /* ---- 3 · Today in numbers ------------------------------------------------------------------- */
    var played = ev.filter(function (e) { return e.outcome !== 'left'; }), fs = ev.filter(function (e) { return e.outcome === 'false'; }).length;
    var fast = D.length ? D.filter(function (d) { return d.type !== 'SL'; }).reduce(function (m, d) { return d.ballSpeed > m.ballSpeed ? d : m; }) : null;
    var kp = B.isBowler(p)
      ? [{ n: ev.length, label: 'Balls bowled' }, { n: val(fast.ballSpeed, '', 1).trim(), label: 'Fastest ball, km/h' }, { n: fs + ' of ' + played.length, label: 'False shots drawn' },
         { n: F.num(run.distance), label: 'Distance, m' }, { n: run.accels + ' / ' + run.decels, label: 'Accelerations / decelerations' }]
      : [{ n: ev.length, label: 'Balls faced' }, { n: Math.round(100 * played.filter(function (e) { return e.outcome === 'control'; }).length / played.length) + '%', label: 'Control' }, { n: fs, label: 'False shots' },
         { n: F.num(run.distance), label: 'Distance, m' }, { n: run.accels + ' / ' + run.decels, label: 'Accelerations / decelerations' }];
    var today = '<div class="card stack"><div class="toolbar"><div><span class="eyebrow">Today</span><div class="row-title">' + F.join('Trial camp', S.title, F.date(S.date)) + '</div></div>' +
      '<button class="btn sm" type="button" data-open="' + (B.isBowler(p) ? 'deliveries' : 'session') + '"><i class="ph ph-play"></i>Open ' + S.id + '</button></div>' +
      '<div class="kpis">' + kp.map(function (k) { return '<div class="kpi"><div class="kpi-num">' + k.n + '</div><div class="kpi-label">' + k.label + '</div></div>'; }).join('') + '</div></div>';

    /* ---- 4 · What history will add: empty until Camp 3 ------------------------------------------- */
    var later = '<div class="grid">' +
      '<div class="card span-6">' + empty('ph-chart-line', 'Across camps', 'Each measure, session by session, against his own range. ' + CAMP3) + '</div>' +
      '<div class="card span-6">' + empty('ph-calendar-dots', 'Load across days', (B.isBowler(p) ? 'Balls per day and 7-day against 4-week bowling load' : 'Balls faced and running per session') + ' start from preseason, once he trains with the squad day to day.') + '</div>' +
    '</div>';

    el.innerHTML =
      '<section class="page-section"><div class="grid">' + who + '<div class="span-8 col">' + stand + today + '</div></div></section>' +
      '<section class="page-section"><div class="sec-head"><h2 class="sec-title">Over time</h2><span class="soft">Nothing to show yet: ' + p.name + ' was first recorded in Camp 1</span></div>' + later + '</section>';
    C.mount(el);
  }
  return { render: render };
})();
