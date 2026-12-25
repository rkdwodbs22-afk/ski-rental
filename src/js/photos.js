// 매장 소개: 사진을 누르면 화면 가득 보여 줍니다. 자바스크립트가 없으면 링크가 사진 파일을 엽니다.
(() => {
  const holder = document.currentScript.previousElementSibling;
  const box = holder.content.firstElementChild;
  if (!box.showModal) return;
  const reel = box.querySelector('.reel');
  const text = box.querySelector('[aria-live]');
  const turns = [...box.querySelectorAll('[data-turn]')];
  const links = [...document.querySelectorAll('.gallery a')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let at = 0;
  let timer;

  const bigs = links.map((link) => {
    const photo = link.firstElementChild.cloneNode(true);
    const img = photo.lastElementChild;
    photo.querySelectorAll('[sizes]').forEach((el) => { el.sizes = '100vw'; });
    // 원본보다 크게 늘려 흐려지지 않게 합니다.
    img.style.maxWidth = `min(100%, ${img.getAttribute('width')}px)`;
    reel.append(photo);
    return img;
  });
  holder.replaceWith(box);

  const say = () => {
    text.textContent = `${links[at].parentElement.querySelector('figcaption').textContent} (${at + 1}/${links.length})`;
    turns.forEach((button) => button.setAttribute('aria-disabled', !links[at + Number(button.dataset.turn)]));
  };
  const turn = (to, smooth) => {
    if (!links[to]) return;
    at = to;
    reel.scrollTo({ left: to * reel.clientWidth, behavior: smooth && !calm.matches ? 'smooth' : 'instant' });
    say();
  };
  // 손가락으로 넘겼을 때는 멈춘 자리의 사진 이름으로 바꿉니다.
  reel.addEventListener('scroll', () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      const now = Math.round(reel.scrollLeft / reel.clientWidth);
      if (links[now] && now !== at) { at = now; say(); }
    }, 120);
  });

  // 누른 사진이 그 자리에서 커지고, 닫으면 제자리로 돌아갑니다.
  const morph = (from, change, to) => {
    if (!document.startViewTransition || calm.matches) { change(); return; }
    from.style.viewTransitionName = 'photo';
    const moving = document.startViewTransition(() => {
      from.style.viewTransitionName = '';
      change();
      to.style.viewTransitionName = 'photo';
    });
    // 화면이 가려져 있으면 브라우저가 움직임만 건너뜁니다. 사진은 그대로 열리고 닫힙니다.
    moving.ready.catch(() => {});
    moving.finished.finally(() => { to.style.viewTransitionName = ''; });
  };
  const small = (i) => links[i].querySelector('img');
  links.forEach((link, i) => link.addEventListener('click', (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    // 큰 사진이 내려오는 동안 이미 받은 작은 사진을 보여 줍니다.
    bigs[i].style.backgroundImage = `url("${small(i).currentSrc}")`;
    morph(small(i), () => { box.showModal(); turn(i); }, bigs[i]);
  }));
  const shut = () => {
    const i = at;
    morph(bigs[i], () => {
      box.close();
      links[i].focus({ preventScroll: true });
      links[i].scrollIntoView({ block: 'nearest', behavior: 'instant' });
    }, small(i));
  };

  turns.forEach((button) => button.addEventListener('click', () => turn(at + Number(button.dataset.turn), true)));
  box.querySelector('.shut-photo').addEventListener('click', shut);
  reel.addEventListener('click', (e) => { if (e.target.tagName !== 'IMG') shut(); });
  box.addEventListener('cancel', (e) => { e.preventDefault(); shut(); });
  box.addEventListener('keydown', (e) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!step) return;
    e.preventDefault();
    turn(at + step);
  });
})();
