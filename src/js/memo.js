// 요금: 전화하기 전에 적어 두는 메모입니다. 적은 내용은 이 창(sessionStorage)에만 두고 어디로도 보내지 않습니다.
(() => {
  const holder = document.currentScript.previousElementSibling;
  const memo = document.importNode(holder.content, true).firstElementChild;
  const one = (query, el = memo) => el.querySelector(query);
  const all = (query, el = memo) => [...el.querySelectorAll(query)];
  const [blank, undo] = one('template').content.children;
  const list = one('.people');
  const add = one('.add');
  const paper = one('.paper-text');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const nth = ['첫', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열'].map((word) => `${word} 번째 사람`);
  let made = 0;
  let dropped;

  const persons = () => all('.person', list);
  const picked = (el) => all('input:checked', el).map((input) => input.value);
  const pick = (el, values) => all('[type=checkbox],[type=radio]', el).forEach((input) => { input.checked = values.includes(input.value); });

  const addPerson = ({ picks = [], tall = '', foot = '' }) => {
    const person = blank.cloneNode(true);
    made += 1;
    all('[type=radio]', person).forEach((input) => { input.name = `kind-${made}`; });
    pick(person, picks);
    one('[name=tall]', person).value = tall;
    one('[name=foot]', person).value = foot;
    list.append(person);
    return person;
  };

  const read = () => ({
    day: one('[name=day]').value,
    time: picked(one('.time')),
    people: persons().map((person) => ({ picks: picked(person), tall: one('[name=tall]', person).value.trim(), foot: one('[name=foot]', person).value.trim() })),
    ask: picked(one('.ask')),
  });

  const dayText = (day) => {
    const date = new Date(`${day}T00:00`);
    return isNaN(date) ? day : date.toLocaleDateString('ko-KR', { month: 'long', day: 'numeric', weekday: 'long' });
  };
  const words = ({ day, time, people, ask }) => [
    day && `오는 날: ${dayText(day)}`,
    time.length && `탈 시간: ${time.join(', ')}`,
    `빌릴 사람: ${people.length}명`,
    ...people.map(({ picks, tall, foot }, i) => {
      const parts = [...picks, tall && `키 ${tall}`, foot && `신발 ${foot}`].filter(Boolean);
      return parts.length && `${i + 1}. ${parts.join(', ')}`;
    }),
    ask.length && `물어볼 것: ${ask.join(', ')}`,
  ].filter(Boolean).join('\n');

  const update = (keep) => {
    const now = read();
    persons().forEach((person, i) => {
      one('legend', person).textContent = nth[i];
      one('.drop', person).hidden = now.people.length === 1;
      one('.drop', person).setAttribute('aria-label', `${nth[i]} 빼기`);
    });
    add.hidden = now.people.length === nth.length;
    one('.full').hidden = !add.hidden;
    paper.textContent = words(now);
    // 저장을 막은 브라우저에서도 메모는 쓸 수 있습니다.
    if (keep) try { sessionStorage.setItem('call-memo', JSON.stringify(now)); } catch {}
  };

  // 새로 넣은 칸만 내려오듯 나타납니다. 아래쪽 막대에 가려지면 다 보일 만큼 화면을 올립니다.
  const show = (person) => {
    update(true);
    person.scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'instant' : 'smooth' });
    person.animate([{ opacity: 0, transform: calm.matches ? 'none' : 'translateY(-8px)' }, {}], { duration: 200, easing: 'cubic-bezier(.23, 1, .32, 1)' });
    one('input', person).focus({ preventScroll: true });
  };
  memo.addEventListener('input', () => { undo.remove(); update(true); });
  add.addEventListener('click', () => { undo.remove(); show(addPerson({})); });
  // 뺀 자리에 되돌리기를 남겨 둡니다. 다른 칸을 고치면 사라집니다.
  list.addEventListener('click', (e) => {
    const person = e.target.closest('.drop')?.closest('.person');
    if (!person) return;
    const who = one('legend', person).textContent;
    dropped = person;
    one('span', undo).textContent = `${who}을 뺐습니다.`;
    one('button', undo).setAttribute('aria-label', `${who} 되돌리기`);
    person.replaceWith(undo);
    update(true);
    one('button', undo).focus({ preventScroll: true });
  });
  one('button', undo).addEventListener('click', () => { undo.replaceWith(dropped); show(dropped); });
  one('form').addEventListener('submit', (e) => e.preventDefault());
  one('[name=day]').min = new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);
  copyOnPress(one('.copy'), () => `${one('.copy').dataset.head}\n${paper.textContent}`);

  // 전화를 걸고 돌아오거나 다른 페이지를 보고 와도 적던 내용이 남아 있습니다.
  try {
    const saved = JSON.parse(sessionStorage.getItem('call-memo'));
    one('[name=day]').value = saved.day;
    pick(one('.time'), saved.time);
    pick(one('.ask'), saved.ask);
    saved.people.forEach((person) => addPerson(person));
    memo.open = true;
  } catch {
    list.replaceChildren();
    addPerson({});
  }
  update(false);
  holder.replaceWith(memo);
})();
