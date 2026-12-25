// 모든 페이지: 휴대전화 메뉴는 바깥을 누르거나 Esc를 눌러도 닫힙니다. 메뉴를 여는 일은 자바스크립트가 없어도 됩니다.
(() => {
  const menu = document.querySelector('.menu');
  menu.classList.add('live');
  menu.addEventListener('click', (e) => { if (e.target === menu) menu.open = false; });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !menu.open) return;
    menu.open = false;
    menu.firstElementChild.focus();
  });
  // 뒤로 가기로 돌아왔을 때 메뉴가 열린 채로 남지 않게 합니다.
  addEventListener('pagehide', () => { menu.open = false; });
  // 아이폰에서도 단추가 눌리는 모습(:active)이 보이게 합니다.
  document.addEventListener('touchstart', () => {}, { passive: true });
})();
