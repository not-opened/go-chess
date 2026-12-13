/* 2026-12-14 3차: /go-chess/ 연습 코스 4종의 완료 진도(이 기기 localStorage 전용, 개인정보 없음).
   - 코스 페이지(tactics-course.js · janggi-course.js)가 정답을 맞힐 때 mark()로 기록한다.
   - /go-chess/ 메인의 '연습 코스 보기' 4칸이 [data-course] 배지에 n/전체를 그린다.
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

  function readAll() {
    try {
      var v = JSON.parse(window.localStorage.getItem(KEY) || '{}');
      if (!v || typeof v !== 'object' || Array.isArray(v)) return {};
      return v;
    } catch (e) { return {}; }
  }
  function saveAll(obj) {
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

  function paint() {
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

  window.courseProgress = {
    courses: COURSES,
    countOf: countOf,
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
