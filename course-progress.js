/* 2026-12-14 3차: /go-chess/ 연습 코스 4종의 완료 진도(이 기기 localStorage 전용, 개인정보 없음).
   - 코스 페이지(tactics-course.js · janggi-course.js)가 정답을 맞힐 때 mark()로 기록한다.
   - /go-chess/ 메인의 '연습 코스 보기' 4칸이 [data-course] 배지에 n/전체를 그린다.
   - 4차: 코스 완료 화면의 .course-total[data-course-total]에 4코스 합계 진도(30수)와
     미완료 코스 바로가기를 그린다. 지금 코스는 '지금 코스', 다음에 풀 코스는 '이어서'.
   - 저장 값은 { "go-practice": [0,3,7], ... } 처럼 푼 문제 번호만 담는다. */
'use strict';
(function () {
  var KEY = 'gochess.course.v1';
  var COURSES = {
    'go-practice': { label: '바둑 공격·수비', total: 10 },
    'chess-practice': { label: '체스 공격·수비', total: 10 },
    'janggi-beginner': { label: '장기 입문', total: 5 },
    'janggi-defense': { label: '장기 내 궁 살리기', total: 5 }
  };
  var ORDER = ['go-practice', 'chess-practice', 'janggi-beginner', 'janggi-defense'];
  var GRAND_TOTAL = ORDER.reduce(function (n, k) { return n + COURSES[k].total; }, 0);
  var mem = null;

  function readAll() {
    try {
      var v = JSON.parse(window.localStorage.getItem(KEY) || '{}');
      if (!v || typeof v !== 'object' || Array.isArray(v)) return mem || {};
      return v;
    } catch (e) { return mem || {}; }
  }
  function saveAll(obj) {
    mem = obj;
    try { window.localStorage.setItem(KEY, JSON.stringify(obj)); } catch (e) { /* private mode */ }
  }
  function clean(key, list) {
    var total = COURSES[key] ? COURSES[key].total : 0;
    var seen = [];
    (Array.isArray(list) ? list : []).forEach(function (i) {
      if (typeof i === 'number' && i >= 0 && i < total && seen.indexOf(i) === -1) seen.push(i);
    });
    return seen;
  }
  function countOf(key) {
    if (!COURSES[key]) return 0;
    return clean(key, readAll()[key]).length;
  }
  function totalDone() {
    return ORDER.reduce(function (n, k) { return n + countOf(k); }, 0);
  }
  function mark(key, index) {
    if (!COURSES[key] || typeof index !== 'number') return;
    var all = readAll();
    var list = clean(key, all[key]);
    if (list.indexOf(index) === -1) {
      list.push(index);
      all[key] = list;
      saveAll(all);
      document.dispatchEvent(new CustomEvent('courseprogresschange', { detail: { key: key, count: list.length } }));
    }
  }
  function keyFromPath() {
    var parts = window.location.pathname.split('/').filter(Boolean);
    if (parts[0] !== 'go-chess' || parts.length < 2) return '';
    return COURSES[parts[1]] ? parts[1] : '';
  }

  function paintBadges() {
    var badges = document.querySelectorAll('.course-progress[data-course]');
    for (var i = 0; i < badges.length; i++) {
      var el = badges[i];
      var key = el.getAttribute('data-course');
      if (!COURSES[key]) continue;
      var n = countOf(key);
      var total = COURSES[key].total;
      el.textContent = n + '/' + total;
      el.setAttribute('aria-label', COURSES[key].label + ' 완료 ' + n + '수 / 전체 ' + total + '수' + (n === total ? ' — 모두 마쳤어요' : ''));
      el.classList.toggle('is-done', n === total);
      el.hidden = false;
    }
  }

  /* 4차: 4코스 합계 진도 + 미완료 코스 바로가기 */
  function paintTotal() {
    var hosts = document.querySelectorAll('[data-course-total]');
    if (!hosts.length) return;
    var here = keyFromPath();
    var done = totalDone();
    var pct = Math.round(done / GRAND_TOTAL * 100);
    var next = ORDER.filter(function (k) {
      return k !== here && countOf(k) < COURSES[k].total;
    })[0] || '';

    for (var h = 0; h < hosts.length; h++) {
      var host = hosts[h];
      host.textContent = '';
      host.setAttribute('role', 'group');
      host.setAttribute('aria-label', '4개 코스 합계 진도 ' + done + '수 / ' + GRAND_TOTAL + '수');

      var head = document.createElement('div');
      head.className = 'ct-head';
      var title = document.createElement('p');
      title.className = 'ct-title';
      title.append(document.createTextNode('4개 코스 합계 '));
      var strong = document.createElement('strong');
      strong.textContent = done + ' / ' + GRAND_TOTAL + '수';
      title.append(strong);
      var pctEl = document.createElement('span');
      pctEl.className = 'ct-pct';
      pctEl.textContent = pct + '%';
      head.append(title, pctEl);

      var bar = document.createElement('div');
      bar.className = 'ct-bar';
      bar.setAttribute('role', 'progressbar');
      bar.setAttribute('aria-valuemin', '0');
      bar.setAttribute('aria-valuemax', String(GRAND_TOTAL));
      bar.setAttribute('aria-valuenow', String(done));
      var fill = document.createElement('span');
      fill.style.width = pct + '%';
      bar.append(fill);

      var list = document.createElement('ul');
      list.className = 'ct-list';
      ORDER.forEach(function (k) {
        var n = countOf(k);
        var total = COURSES[k].total;
        var li = document.createElement('li');
        li.className = 'ct-item';
        var state;
        if (n === total) {
          li.classList.add('is-done');
          state = '완료';
        } else if (k === here) {
          li.classList.add('is-current');
          state = '지금 코스 · ' + n + '/' + total;
        } else if (k === next) {
          li.classList.add('is-next');
          state = '이어서 ' + (total - n) + '수 →';
        } else {
          state = n + '/' + total;
        }
        var a = document.createElement('a');
        a.href = '/go-chess/' + k + '/';
        if (k === here) a.setAttribute('aria-current', 'page');
        var name = document.createElement('span');
        name.className = 'ct-name';
        name.textContent = COURSES[k].label;
        var st = document.createElement('span');
        st.className = 'ct-state';
        st.textContent = state;
        a.append(name, st);
        li.append(a);
        list.append(li);
      });

      var hint = document.createElement('p');
      hint.className = 'ct-hint';
      hint.textContent = done === GRAND_TOTAL
        ? '네 코스를 모두 마쳤어요. 기존 바둑·장기 퍼즐로 실전 감각을 이어 가 보세요.'
        : next
          ? '미완료 코스는 눌러서 바로 이어서 풀 수 있어요. 진도는 이 기기에만 저장됩니다.'
          : '다른 코스를 눌러 이어서 풀 수 있어요. 진도는 이 기기에만 저장됩니다.';

      host.append(head, bar, list, hint);
      host.hidden = false;
    }
  }

  function paint() {
    paintBadges();
    paintTotal();
  }

  window.courseProgress = {
    courses: COURSES,
    order: ORDER,
    grandTotal: GRAND_TOTAL,
    countOf: countOf,
    totalDone: totalDone,
    mark: mark,
    keyFromPath: keyFromPath,
    markHere: function (index) { var k = keyFromPath(); if (k) mark(k, index); return k; },
    refresh: paint
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', paint);
  } else {
    paint();
  }
  document.addEventListener('courseprogresschange', paint);
})();
