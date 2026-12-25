// 첫 화면과 요금: 지금이 영업시간인지 알려 줍니다. 영업시간과 보여 줄 기간은 site.config.json에서 정합니다.
(() => {
  const line = document.currentScript.previousElementSibling;
  const { open, close, from, until, yes, no } = line.dataset;
  const lit = (close - open + 24) % 24 || 24;
  const show = () => {
    // 어디에서 보든 한국 시각으로 계산합니다.
    const korea = new Date(Date.now() + 9 * 3600 * 1000);
    const today = korea.toISOString().slice(0, 10);
    const at = (korea.getUTCHours() - open + 24) % 24;
    const season = today >= from && today <= until;
    const head = document.createElement('b');
    head.textContent = at < lit ? '지금은 영업시간입니다.' : '지금은 영업시간이 아닙니다.';
    line.replaceChildren(head, ` ${at < lit ? yes : no}`);
    line.hidden = !season;
    line.classList.toggle('off', at >= lit);
    document.querySelectorAll('.lamps i').forEach((lamp, i) => lamp.classList.toggle('at', season && i === at));
  };
  show();
  setInterval(show, 60000);
  document.addEventListener('visibilitychange', show);
})();
