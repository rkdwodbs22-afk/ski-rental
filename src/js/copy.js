// 누르면 글을 복사하고, 단추가 잠깐 "복사했습니다"로 바뀝니다. 요금과 오시는 길에서 씁니다.
const copyOnPress = (button, getText) => {
  const status = button.parentElement.querySelector('[role=status]');
  let timer;
  button.addEventListener('click', async () => {
    const text = getText();
    let ok = true;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // 앱 안에서 연 화면은 위의 방법을 막기도 해서 예전 방법으로 한 번 더 시도합니다.
      const area = document.createElement('textarea');
      area.value = text;
      area.style.cssText = 'position:fixed;top:0;opacity:0;font-size:16px';
      button.after(area);
      area.select();
      ok = document.execCommand('copy');
      area.remove();
      button.focus({ preventScroll: true });
    }
    button.classList.toggle('done', ok);
    status.classList.toggle('shown', !ok);
    status.textContent = ok ? '복사했습니다.' : '복사하지 못했습니다. 글을 길게 눌러 복사해 주세요.';
    clearTimeout(timer);
    timer = setTimeout(() => {
      button.classList.remove('done');
      status.classList.remove('shown');
      status.textContent = '';
    }, ok ? 2000 : 8000);
  });
};
