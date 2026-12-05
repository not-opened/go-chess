'use strict';

// Match repeated tactical ideas, never just the broad "mate" or difficulty tags.
// A missing puzzle has no authored same-skill pairing.
function createSkillFollowup({puzzles, getList, solvedIds, goTo, isReviewing}) {
  const groups = [
    ['백 두 무리를 한 수로 단수에 몰기',['go-01','go-07','go-12']],
    ['마지막 활로를 막아 백 한 점 따내기',['go-02','go-03']],
    ['공유 활로를 막아 붙은 백 두 점 따내기',['go-04','go-11']],
    ['백의 도주를 막는 자충수 함정',['go-06','go-15']],
    ['3집 궁도의 가운데를 메워 두 눈 만들기',['go-08','go-14']],
    ['한 점을 따내 바로 되따낼 수 없는 패 만들기',['go-09','go-13']],
    ['룩으로 8랭크를 막아 메이트하기',['chess-01','chess-13']],
    ['킹의 엄호로 퀸이 8랭크를 장악하기',['chess-02','chess-09']],
    ['나이트로 체크와 큰 기물 공격을 동시에 하기',['chess-04','chess-14']],
    ['나이트가 지키는 자리로 룩을 보내 메이트하기',['chess-06','chess-12']],
    ['아군이 지키는 퀸으로 킹 바로 옆에서 메이트하기',['chess-07','chess-15']],
    ['두 차가 나란한 가로줄을 함께 막아 외통 만들기',['janggi-01','janggi-13']],
    ['두 마로 장군과 도피로 차단을 나누기',['janggi-02','janggi-10']],
    ['궁성 가운데로 지켜 주는 차를 보내 외통 만들기',['janggi-04','janggi-07']],
    ['차와 포가 한 줄에서 동시에 장군 걸기',['janggi-09','janggi-15']]
  ];
  // Internal practice pages first, then the matching YouTube playlist when the
  // channel actually covers that game (only 바둑 so far). Links open in a new tab.
  const guides = {
    go: [
      ['./go-practice/','바둑 공격·수비 10수'],
      ['https://www.youtube.com/watch?v=5gRgH1OUVu4&list=PLY7qET3F1Q2o','🎬 영상 · AI가 만든 바둑 교실 — 입문부터 정석까지'],
      ['https://www.youtube.com/watch?v=MDWsE3srFWQ&list=PLUYJ_61ZAxAM','🎬 영상 · 바둑 퀴즈 — 3초 컷']
    ],
    chess: [['./chess-practice/','체스 공격·수비 10수']],
    janggi: [['./janggi-beginner/','장기 입문 5수'],['./janggi-defense/','장군을 피하는 5수']]
  };
  const byId = new Map(puzzles.map(p => [p.id,p]));
  const groupById = new Map();
  groups.forEach(([skill,ids]) => ids.forEach(id => groupById.set(id,{skill,ids})));

  const next = document.getElementById('nextBtn');
  const card = document.getElementById('skillFollowup');
  const link = document.getElementById('skillFollowupLink');
  const skillText = document.getElementById('skillFollowupSkill');
  const learn = document.getElementById('skillLearn');
  const resources = document.getElementById('skillResources');
  let target=null;

  function reset() {
    card.hidden=learn.hidden=true;
    learn.open=false;
    next.hidden=false;
    target=null;
    resources.replaceChildren();
  }

  function show(p) {
    reset();
    const links=guides[p.type] || [];
    links.forEach(([href,label]) => {
      const item = document.createElement('li');
      const a = document.createElement('a');
      a.href=href;
      if (/^https?:/i.test(href)) { a.target='_blank'; a.rel='noopener noreferrer'; }
      a.textContent=label;
      item.append(a);
      resources.append(item);
    });
    learn.hidden=!links.length;
    if (isReviewing()) return;
    const match=groupById.get(p.id);
    if (!match) return;
    const related=match.ids.map(id=>byId.get(id)).filter(q=>q && q.id!==p.id && q.type===p.type);
    const list=getList();
    const solved=new Set(solvedIds());
    target=related.find(q=>!solved.has(q.id)&&list.includes(q))
      || related.find(q=>!solved.has(q.id))
      || related.find(q=>list.includes(q)) || related[0] || null;
    if (!target) return;
    link.href='#'+target.id;
    link.textContent='같은 기술 한 번 더 → '+target.title;
    skillText.textContent=match.skill;
    card.hidden=false;
    // If the ordinary button would reach the identical target, expose one link only.
    next.hidden=list[(list.indexOf(p)+1)%list.length]===target;
  }

  link.addEventListener('click',event=>{
    if (!target || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    goTo(target);
  });
  reset();
  return {reset,show};
}
