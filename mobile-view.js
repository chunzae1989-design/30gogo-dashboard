// Authenticated snapshot only. No local network, broker requests or orders.
(() => {
  'use strict';
  const id = name => document.getElementById(name);
  const fmt = (n, digits = 2) => Number.isFinite(n)
    ? n.toLocaleString('ko-KR', {maximumFractionDigits: digits}) : '—';
  const usd = n => Number.isFinite(n) ? '$' + n.toFixed(2) : '—';
  const stamp = when => Number.isFinite(Date.parse(when)) ? new Date(when).toLocaleString('ko-KR', {
    month:'numeric', day:'numeric', hour:'2-digit', minute:'2-digit', hour12:false, timeZone:'Asia/Seoul'
  }) : '확인 불가';
  const elem = (tag, text, cls) => {
    const el = document.createElement(tag);
    if (text !== undefined) el.textContent = text;
    if (cls) el.className = cls;
    return el;
  };
  function render(data) {
    const card = id('mobileOps'), list = id('beginnerStrategies');
    const o = data.mobileOperations, coverage = data.mobileCoverage;
    const history = data.performance?.summary?.lastDate;
    list.replaceChildren();
    if (coverage) {
      id('beginnerAssetNote').textContent = '토스 보유 내역 대조 '+fmt(coverage.matched)+'개 · 기존 수량에 시세 반영 '+fmt(coverage.quoted)+
        '개 · 수동 기록 '+fmt(coverage.carried)+'개 ('+stamp(coverage.baseAt)+'). 현금을 포함한 등록 목록의 추정치로, 전체 계좌 잔고가 아닙니다.';
    }
    if (history && /^\d{4}-\d\d-\d\d$/.test(history)) {
      let notice = id('mobileHistory');
      if (!notice) {
        notice = elem('p', '', 'mobile-history'); notice.id='mobileHistory';
        id('beginnerHub').append(notice);
      }
      notice.textContent = '일별 성과와 비교 차트는 '+history+'까지의 기록입니다. 누락된 기간은 수익률에 반영하지 않았습니다.';
    }
    const label = id('beginnerLiveNote'), action = id('beginnerNextStep');
    const age = Date.now() - Date.parse(o?.at);
    if (!o || !(age >= -60000) || !Number.isFinite(Date.parse(o.checkedAt))) {
      label.textContent='운용 기록을 확인할 수 없습니다.';
      action.textContent='최신 상태는 Mac의 통합 관제실에서 확인해 주세요.';
      return;
    }
    label.textContent = (age>3600000?'이전 기록 · ':'저장된 상태 · ')+stamp(o.at)+' (한국) · 실시간 아님';
    const status = s => ({PAUSED:'일시중지',ACTIVE:'운용 중',COMPLETED:'종료'}[s] || '미확인');
    const row = (name, state, text) => {
      const head=elem('div',undefined,'mobile-row');
      head.append(elem('strong',name),elem('span',status(state),state==='PAUSED'?'paused':''));
      list.append(head,elem('p',text,'mobile-description'));
    };
    row('TQQQ', o.tqqq, o.tqqq==='PAUSED'?'자동매수와 익절 감시가 모두 멈춘 상태입니다.':'저장된 상태와 실제 주문·체결은 다를 수 있습니다.');
    const m=elem('dl',undefined,'mobile-metrics');
    for (const [name,value] of [
      ['사용 회차',fmt(o.used,3)+' / 40'],['남은 예산',fmt(o.remaining,3)+'회분'],
      ['보유 수량',fmt(o.quantity,6)+'주'],['평균 단가',usd(o.average)],
      ['+10% 익절 기준',usd(o.target)],['사이클 현금',usd(o.cycleCash)]
    ]) {
      const box=elem('div');box.append(elem('dt',name),elem('dd',value));m.append(box);
    }
    list.append(m,elem('p','토스 계좌 대조 '+stamp(o.checkedAt)+(o.quote?' · 당시 시세 '+usd(o.quote.price)+' ('+stamp(o.quote.at)+')':' · 시세 미확인'),'mobile-description'));
    row('SGOV',o.sgov,'TQQQ 매수자금 보충용 · '+fmt(o.sgovShares,6)+'주');
    row('SOXL',o.soxl,'기존 기록 보존 · TQQQ 운용과 별개');
    action.textContent='이 주소는 조회 전용입니다. 운용 재개는 Mac 통합 관제실 또는 별도로 연결된 승인 화면에서만 가능합니다.';
    const nav=document.querySelector('.mobile-nav');
    const jump=()=>{ setAppView('command',false);requestAnimationFrame(()=>card.scrollIntoView({block:'start'})); };
    if(nav)nav.onclick=e=>{e.preventDefault();historyJump();jump()};
    function historyJump(){window.history.replaceState(null,'','#mobileOps')}
    if(['#mobileOps','#infinite-buying','#infinite-buying-tqqq'].includes(location.hash))requestAnimationFrame(jump);
  }
  window.MobileOverview=Object.freeze({render});
})();
