// 오시는 길: 주소를 복사하거나 휴대전화의 공유 창으로 보냅니다.
(() => {
  const holder = document.currentScript.previousElementSibling;
  const tools = holder.content.firstElementChild;
  const [copy, share] = tools.querySelectorAll('button');
  const { name, address } = tools.dataset;
  copyOnPress(copy, () => address);
  if (navigator.share) {
    // 공유 창을 그냥 닫아도 오류로 처리되므로 무시합니다.
    share.addEventListener('click', () => navigator.share({ title: name, text: `${name}\n${address}`, url: location.origin + location.pathname }).catch(() => {}));
  } else share.remove();
  holder.replaceWith(tools);
})();
