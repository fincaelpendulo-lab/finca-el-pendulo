// Budget calculator on /retiros-personalizados. Prices arrive in data-config (src/data/personalizados.json).
// Per person = room and meals for the nights + 3 activities per night at the price for the group size.
(function () {
  'use strict';

  // The silent preview gives way to the full video, with sound and controls.
  var film = document.querySelector('[data-film]');
  var play = film && film.querySelector('[data-film-play]');
  if (play) play.addEventListener('click', function () {
    var v = film.querySelector('video');
    var pause = film.querySelector('[data-media-toggle]');
    if (pause) pause.hidden = true;
    play.hidden = true;
    v.loop = false; v.muted = false; v.controls = true;
    v.removeAttribute('aria-hidden');
    v.setAttribute('aria-label', film.getAttribute('data-label'));
    v.src = film.getAttribute('data-full');
    var p = v.play(); if (p && p.catch) p.catch(function () {});
    v.focus();
  });

  var form = document.querySelector('[data-retreat-calc]');
  if (!form) return;
  var C = JSON.parse(form.getAttribute('data-config'));
  var es = C.lang === 'es';
  var $ = function (s, r) { return (r || form).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || form).querySelectorAll(s)); };
  var money = function (n) { return '$' + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var plural = function (n, one, many) { return n + ' ' + (n === 1 ? one : many); };
  var nPeople = function (n) { return es ? plural(n, 'persona', 'personas') : plural(n, 'person', 'people'); };
  var nNights = function (n) { return es ? plural(n, 'noche', 'noches') : plural(n, 'night', 'nights'); };

  var S = { people: C.start.people, nights: C.start.nights, room: C.start.room, sharing: 'double', order: [], extras: {} };
  var byId = function (list, id) { return list.filter(function (x) { return x.id === id; })[0]; };
  var chosen = function () { return S.order.length; };
  var max = function () { return S.nights * C.perNight; };
  var count = function (id) { return S.order.filter(function (x) { return x === id; }).length; };

  // Private and Deluxe rooms take two: pairs pay the shared price and an odd person pays for a room alone.
  function budget() {
    var room = byId(C.lodging, S.room);
    var i = S.nights - 1;
    var shared = room.double && S.sharing === 'double' ? S.people - (S.people % 2) : 0;
    var alone = S.people - shared;
    var each = C.activityPrice[Math.min(S.people, C.activityPrice.length) - 1];
    var acts = max() * each;
    var extras = C.extras.reduce(function (t, x) { return t + x.price * (S.extras[x.id] || 0); }, 0);
    var lodging = shared * (shared ? room.double[i] : 0) + alone * room.single[i];
    return {
      room: room, shared: shared, alone: alone, each: each, acts: acts, extras: extras,
      sharedEach: shared ? room.double[i] : 0, aloneEach: room.single[i],
      total: lodging + acts * S.people + extras,
    };
  }

  /* ---------- Date: 72 hours ahead, and no night on a blocked day ---------- */
  var date = $('[name="date"]');
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var iso = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  var parse = function (v) { var p = v.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); };
  function earliest() { var d = new Date(); d.setDate(d.getDate() + Math.ceil(C.noticeHours / 24)); return iso(d); }
  date.min = earliest();
  function dateError() {
    if (date.validity.badInput) return es ? 'Escribe la fecha completa.' : 'Please enter the full date.';
    if (!date.value) return '';
    if (date.value < earliest()) return es ? 'Necesitamos al menos 72 horas de anticipación.' : 'We need at least 72 hours’ notice.';
    for (var i = 0; i < S.nights; i++) {
      var d = parse(date.value); d.setDate(d.getDate() + i);
      if (C.blocked.indexOf(iso(d).slice(5)) >= 0) return es ? 'No recibimos retiros el 23 y 24 de diciembre. Elige otra fecha.' : 'We do not host retreats on December 23 and 24. Please choose another date.';
    }
    return '';
  }
  function showDate() {
    var e = dateError();
    $('#rc-date-error').textContent = e;
    date.setAttribute('aria-invalid', e ? 'true' : 'false');
    return !e;
  }

  function splitNote(b) {
    if (!b.room.double) return '';
    if (!b.shared) return es ? 'una habitación por persona' : 'one room each';
    var rooms = b.shared / 2;
    var text = es ? plural(rooms, 'habitación para dos', 'habitaciones para dos') : plural(rooms, 'room for two', 'rooms for two');
    return b.alone ? text + (es ? ' y 1 individual' : ' and 1 single') : text;
  }

  function message(b) {
    var name = $('[name="name"]').value.trim();
    var out = [(es ? 'Hola' + (name ? ', soy ' + name : '') + '. Quiero agendar un retiro personalizado en la Finca.' : 'Hi' + (name ? ', I am ' + name : '') + '. I would like to book a personalized retreat at the Finca.'), ''];
    var when = date.value ? parse(date.value).toLocaleDateString(es ? 'es-MX' : 'en-US', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : (es ? 'por definir' : 'to be decided');
    out.push((es ? 'Llegada: ' : 'Arrival: ') + when);
    out.push((es ? 'Noches: ' : 'Nights: ') + S.nights);
    out.push((es ? 'Personas: ' : 'People: ') + S.people);
    var note = splitNote(b);
    out.push((es ? 'Hospedaje: ' : 'Room: ') + b.room.name + (note ? ' (' + note + ')' : ''));
    out.push('', (es ? 'Actividades (' : 'Activities (') + max() + '):');
    C.activities.forEach(function (a) { var n = count(a.id); if (n) out.push('- ' + a.name + (n > 1 ? ' x' + n : '')); });
    if (chosen() < max()) out.push('- ' + (es ? 'Por definir: ' : 'To be decided: ') + (max() - chosen()));
    var ex = C.extras.filter(function (x) { return S.extras[x.id]; });
    if (ex.length) {
      out.push('', 'Extras:');
      ex.forEach(function (x) { out.push('- ' + x.name + (S.extras[x.id] > 1 ? ' x' + S.extras[x.id] : '') + ': ' + money(x.price * S.extras[x.id])); });
    }
    out.push('', (es ? 'Presupuesto: ' : 'Budget: ') + money(b.total) + ' MXN' + (S.people > 1 ? (es ? ' en total' : ' in total') : ''));
    if (S.people > 1 && !(b.shared && b.alone) && !b.extras) out.push((es ? 'Por persona: ' : 'Per person: ') + money(b.total / S.people) + ' MXN');
    out.push((es ? 'Anticipo del ' : 'Deposit of ') + C.deposit + '%: ' + money(b.total * C.deposit / 100) + ' MXN');
    return out.join('\n');
  }

  function render() {
    // Fewer nights or people can leave activities that no longer fit.
    S.order = S.order.filter(function (id) { return byId(C.activities, id).min <= S.people; }).slice(0, max());
    var b = budget();
    var left = max() - chosen();

    $('[data-people-out]').textContent = S.people;
    $('[data-people="-1"]').disabled = S.people <= 1;
    $('[data-people="1"]').disabled = S.people >= C.maxPeople;
    $('[data-sharing]').hidden = !(b.room.double && S.people > 1);
    C.lodging.forEach(function (l) {
      var two = l.double && S.people > 1 && S.sharing === 'double';
      $('[data-room-price="' + l.id + '"]').textContent = money((two ? l.double : l.single)[S.nights - 1]) + (es ? ' por persona, con comidas' : ' MXN per person, with meals');
    });

    $('[data-act-status]').textContent = left
      ? (es ? 'Elige ' + max() + ' (3 por noche). Te faltan ' + left + '; también puedes definirlas después.' : 'Choose ' + max() + ' (3 per night). ' + left + ' to go; you can also decide later.')
      : (es ? 'Listo: elegiste tus ' + max() + ' actividades.' : 'Done: you have chosen your ' + max() + ' activities.');
    $$('[data-act]').forEach(function (li) {
      var a = byId(C.activities, li.getAttribute('data-act'));
      var n = count(a.id);
      var off = a.min > S.people;
      $('output', li).textContent = n;
      $('[data-step="-1"]', li).disabled = !n;
      $('[data-step="1"]', li).disabled = off || !left;
      li.classList.toggle('is-on', n > 0);
      li.classList.toggle('is-off', off);
    });
    $$('[data-extra]').forEach(function (li) {
      var n = S.extras[li.getAttribute('data-extra')] || 0;
      $('output', li).textContent = n;
      $('[data-step="-1"]', li).disabled = !n;
      $('[data-step="1"]', li).disabled = n >= C.maxPeople;
      li.classList.toggle('is-on', n > 0);
    });

    // An odd group sharing rooms pays two different prices, so the headline is the average.
    var mixed = b.shared && b.alone;
    var per = (b.total - b.extras) / S.people;
    $('[data-per-person]').textContent = money(per);
    $('[data-per-label]').textContent = (mixed ? (es ? 'por persona, en promedio' : 'MXN per person, on average') : (es ? 'por persona' : 'MXN per person')) + (b.extras ? (es ? ', sin extras' : ', before extras') : '');
    $('[data-headline]').textContent = [b.room.name, nPeople(S.people), nNights(S.nights)].join(' · ');

    var lines = [];
    if (b.shared) lines.push([(es ? 'Hospedaje y comidas, habitación para dos' : 'Room and meals, two to a room') + ' (' + nPeople(b.shared) + ')', b.shared * b.sharedEach]);
    if (b.alone) lines.push([(es ? 'Hospedaje y comidas' : 'Room and meals') + (mixed ? (es ? ', individual' : ', single') : '') + ' (' + nPeople(b.alone) + ')', b.alone * b.aloneEach]);
    lines.push([(es ? max() + ' actividades de ' + money(b.each) : max() + ' activities at ' + money(b.each)) + ' (' + nPeople(S.people) + ')', b.acts * S.people]);
    C.extras.forEach(function (x) { var n = S.extras[x.id]; if (n) lines.push([x.name + (n > 1 ? ' x' + n : ''), x.price * n]); });
    var dl = $('[data-lines]');
    dl.textContent = '';
    lines.forEach(function (l) {
      var row = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd');
      dt.textContent = l[0]; dd.textContent = money(l[1]);
      row.appendChild(dt); row.appendChild(dd); dl.appendChild(row);
    });
    $('[data-total-label]').textContent = S.people > 1 ? (es ? 'Total del grupo' : 'Group total') : 'Total';
    $('[data-total]').textContent = money(b.total);
    $('[data-deposit]').textContent = money(b.total * C.deposit / 100);
    $('[data-bar]').textContent = 'Total: ' + money(b.total);

    showDate();
    $('[data-calc-send]').href = 'https://wa.me/' + C.wa + '?text=' + encodeURIComponent(message(b));
  }

  form.addEventListener('submit', function (e) { e.preventDefault(); });
  form.addEventListener('input', function (e) {
    var t = e.target;
    if (t.name === 'nights') S.nights = +t.value;
    else if (t.name === 'room') S.room = t.value;
    else if (t.name === 'sharing') S.sharing = t.value;
    render();
  });
  form.addEventListener('click', function (e) {
    var btn = e.target.closest('button');
    if (!btn) return;
    if (btn.hasAttribute('data-people')) S.people = Math.max(1, Math.min(C.maxPeople, S.people + +btn.getAttribute('data-people')));
    var step = +btn.getAttribute('data-step');
    var act = btn.closest('[data-act]');
    var extra = btn.closest('[data-extra]');
    if (act) {
      var id = act.getAttribute('data-act');
      if (step > 0) S.order.push(id); else S.order.splice(S.order.lastIndexOf(id), 1);
    } else if (extra) {
      var x = extra.getAttribute('data-extra');
      S.extras[x] = Math.max(0, (S.extras[x] || 0) + step);
    }
    render();
  });
  // An invalid date stops the link, and stopPropagation keeps the click out of the WhatsApp count.
  $('[data-calc-send]').addEventListener('click', function (e) {
    render();
    if (dateError()) { e.preventDefault(); e.stopPropagation(); date.focus(); }
  });

  // The browser may restore earlier choices when the visitor comes back to the page.
  ['nights', 'room', 'sharing'].forEach(function (n) { var el = $('[name="' + n + '"]:checked'); if (el) S[n] = n === 'nights' ? +el.value : el.value; });
  render();
})();
