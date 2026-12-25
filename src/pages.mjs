// 페이지 본문입니다. 글을 고칠 때는 이 파일을 고치고 `node build.mjs`를 실행합니다.
// h는 build.mjs의 helpers가 만듭니다: cfg(설정), tel(전화 링크), to(페이지), photo(사진), script(기능), openNow(영업시간 안내)
// <template> 안의 내용은 바로 뒤의 스크립트가 꺼내 놓습니다. 자바스크립트가 없으면 나타나지 않으므로 꼭 필요한 안내는 넣지 않습니다.

const steps = [
  ['매장에서 빌리기', '장비와 옷을 고릅니다.'],
  ['RS존으로 이동', '짐은 매장에 맡기고 픽업 차를 탑니다.'],
  ['스키장 이용', '마음껏 타고 옵니다.'],
  ['픽업 전화', 'RS존에서 매장으로 전화합니다.'],
  ['반납', '장비를 돌려주고 짐을 찾습니다.'],
];

const head = (h, title, lead) => `
<header class="page-head">
  ${h.photo('night-sky', { alt: '', sizes: '100vw', eager: true })}
  <div class="wrap">
    <h1>${title}</h1>
    <p>${lead}</p>
  </div>
</header>`;

const lamps = ({ open, close }) => {
  const lit = (close - open + 24) % 24;
  return Array.from({ length: 24 }, (_, i) => (i < lit ? `<i style="--i:${i}"></i>` : '<i class="off"></i>')).join('');
};

const pick = (type, name, value, label = value, on = false) => `<label class="pick"><input type="${type}" name="${name}" value="${value}"${on ? ' checked' : ''}><span>${label}</span></label>`;

// 누르면 글이 "복사했습니다"로 바뀌는 단추입니다. 두 글을 겹쳐 두어 단추 크기가 변하지 않습니다.
const copyButton = (label, more = '') => `<button class="btn copy" type="button"${more}><span>${label}</span><span aria-hidden="true">복사했습니다</span></button>`;
const copyStatus = '<span class="said" role="status"></span>';

const memo = (h) => `<template><details class="memo">
        <summary class="btn btn-solid"><span class="open">전화 메모 만들기</span><span class="shut">전화 메모 접기</span></summary>
        <form autocomplete="off">
          <div>
            <label class="day">오는 날<input type="date" name="day"></label>
            <fieldset class="time"><legend>탈 시간</legend><div class="picks">${['오전', '오후', '야간', '심야'].map((t) => pick('checkbox', 'time', t)).join('')}</div></fieldset>
            <div class="people"></div>
            <template><fieldset class="person">
              <legend></legend><button class="text-btn drop" type="button">빼기</button>
              ${pick('radio', 'kind', '스키')}${pick('radio', 'kind', '스노보드')}
              ${pick('checkbox', 'more', '어린이')}${pick('checkbox', 'more', '옷도 빌림', '옷도 빌리기')}
              <label class="size">키<input name="tall" inputmode="numeric" maxlength="6">cm</label>
              <label class="size">신발<input name="foot" inputmode="numeric" maxlength="6">mm</label>
            </fieldset><p class="undo"><span></span> <button class="text-btn" type="button">되돌리기</button></p></template>
            <button class="btn add" type="button">한 명 더 추가</button>
            <p class="full note" hidden>열 명까지 적을 수 있습니다. 더 많으면 인원만 전화로 알려 주세요.</p>
            <fieldset class="ask"><legend>함께 물어볼 것</legend><div class="picks">${['요금', '결제와 할인', '리프트 패키지', '헬멧·고글·보호대', '강습비', '마지막 픽업 시각', '주차할 곳'].map((a, i) => pick('checkbox', 'ask', a, a, !i)).join('')}</div></fieldset>
          </div>
          <section class="paper" aria-label="전화 메모">
            <p class="paper-text"></p>
            <p class="more"><a class="btn btn-call" href="${h.tel}">전화하기</a>${copyButton('메모 복사', ` data-head="${h.cfg.name} ${h.cfg.phone}"`)}${copyStatus}</p>
            <p class="note">이 메모는 매장으로 보내지지 않습니다. 보면서 전화해 주세요.</p>
          </section>
        </form>
      </details></template>${h.script('copy', 'memo')}`;

const gallery = [
  ['hero-wide', '밤의 매장', '밤에 간판과 창에 불이 켜진 매장 정면'],
  ['boards', '스노보드 거치대', '거치대에 층층이 걸린 스노보드'],
  ['gear', '보드와 짧은 스키, 부츠', '바닥에 세워 둔 스노보드와 짧은 스키, 부츠 상자'],
  ['wear-room', '스키복과 보드복', '전구 조명 아래 스키복과 보드복이 걸린 매장 안'],
  ['wear-aisle', '의류 통로', '색색의 스키복과 보드복이 걸린 매장 통로'],
  ['hats', '모자와 장갑', '벽에 걸린 털모자와 비니, 장갑, 양말'],
  ['helmets', '헬멧', '벽에 줄지어 걸린 흰색과 검은색 헬멧'],
];

export const pages = [
  {
    slug: '',
    nav: '첫 화면',
    title: '지산리조트 렌탈샵 뽀드득 | 스키·보드 렌탈 및 강습',
    description: '지산리조트 뽀드득렌탈샵입니다. 스키·스노보드 장비와 스키복·보드복을 빌리고 강습을 받을 수 있습니다. 매장과 RS존 사이 무료 픽업, 오전 8시부터 다음 날 새벽 3시까지 영업. 031-637-1141',
    body: (h) => `
<section class="hero">
  ${h.heroPhoto('밤에 간판과 창에 불이 켜진 뽀드득렌탈샵 매장 앞')}
  <div class="wrap">
    <div class="hero-text">
      <h1><span class="hero-name">${h.cfg.fullName}</span> <span class="hero-line">새벽 3시까지<br> 불 켜져 있습니다</span></h1>
      <div class="lamps" aria-hidden="true">${lamps(h.cfg.hours)}</div>
      <p class="lamp-hours"><span>오전 8시부터</span> <span>새벽 3시까지</span></p>
      ${h.openNow('새벽 3시에 닫습니다.', '오전 8시에 엽니다.')}
    </div>
    <dl class="facts">
      <div><dt>시즌</dt><dd>${h.cfg.season}</dd></div>
      <div><dt>무료 픽업</dt><dd>매장과 RS존(렌탈샵 전용 주차장) 사이</dd></div>
      <div><dt>주소</dt><dd>${h.cfg.address.full}</dd></div>
    </dl>
  </div>
</section>

<section class="band">
  <div class="wrap">
    <div class="intro">
      <h2>장비도 옷도 한 매장에서</h2>
      <p class="lead">뽀드득렌탈샵은 지산리조트 근처 지산로 150에 있는 <span class="keep">스키·스노보드</span> 렌탈샵입니다. 처음 타는 분부터 숙련자까지 실력과 체형에 맞는 장비를 고르도록 도와드립니다.</p>
    </div>
    <div class="pair">
      <div>
        ${h.photo('boards', { alt: '거치대에 층층이 걸린 스노보드와 바인딩', sizes: '(min-width:900px) 660px, 100vw' })}
        <h3>스키와 스노보드</h3>
        <p>어린이와 가족, 단체 손님도 이용할 수 있습니다.</p>
      </div>
      <div>
        ${h.photo('wear-room', { alt: '전구 조명 아래 스키복과 보드복이 가득 걸린 매장 안', sizes: '(min-width:900px) 440px, 100vw' })}
        <h3>스키복과 보드복</h3>
        <p>옷이 없어도 매장에서 골라 빌릴 수 있습니다.</p>
      </div>
    </div>
    <p class="more"><a class="btn" href="${h.to('price')}">요금 문의 방법 보기</a></p>
  </div>
</section>

<section class="band white">
  <div class="wrap">
    <div class="intro">
      <h2>빌려서 타고 돌아오기까지</h2>
      <p class="lead">매장과 RS존 사이는 무료 픽업 차로 오갑니다. RS존은 렌탈샵 전용 주차장입니다.</p>
    </div>
    <ol class="steps">
      ${steps.map(([t, d], i) => `<li style="--i:${i}"><span class="n" aria-hidden="true">${i + 1}</span><h3>${t}</h3><p>${d}</p></li>`).join('\n      ')}
    </ol>
    <p class="more"><a class="btn" href="${h.to('pickup')}">픽업 이용 방법 보기</a></p>
  </div>
</section>

<section class="band">
  <div class="wrap halves">
    <div>
      <h2>처음이라면 강습부터</h2>
      <p>스키와 스노보드 강습을 모두 합니다. 입문 과정은 장비 신는 법과 안전교육에서 시작해 영상 촬영과 피드백으로 마칩니다.</p>
      <p class="more"><a class="btn" href="${h.to('lesson')}">강습 과정 보기</a></p>
    </div>
    <div>
      <h2>지산로 150으로 오세요</h2>
      <p>${h.cfg.address.full}입니다. 버스로 오면 <span class="keep">지산리조트입구.경희마트</span> 정류장에서 1분쯤 걷습니다.</p>
      <p class="more"><a class="btn" href="${h.to('location')}">오시는 길 보기</a></p>
    </div>
  </div>
</section>`,
  },

  {
    slug: 'price',
    nav: '요금',
    title: '지산리조트 렌탈샵 요금 문의 | 뽀드득렌탈샵',
    description: '뽀드득렌탈샵의 스키·스노보드 장비, 스키복·보드복, 리프트 패키지 요금은 031-637-1141로 문의해 주세요. 전화할 때 알려 주시면 좋은 내용과 빌릴 수 있는 품목을 정리했습니다.',
    body: (h) => `
${head(h, '렌탈 요금 문의', '요금은 장비 종류와 이용 시간에 따라 다릅니다. 26/27시즌 요금은 전화로 안내합니다.')}
<section class="band white">
  <div class="wrap">
    <h2 class="phone-title">요금 문의 전화</h2>
    <p><a class="phone" href="${h.tel}">${h.cfg.phone}</a></p>
    <p>영업시간은 ${h.cfg.hours.text}입니다.</p>
    ${h.openNow('바로 전화하셔도 됩니다.', '오전 8시부터 전화해 주세요.')}
  </div>
</section>
<section class="band">
  <div class="wrap split">
    <h2>전화할 때 알려 주세요</h2>
    <div>
      <ul class="checks">
        <li>오는 날짜와 탈 시간</li>
        <li>인원, 어린이가 있는지</li>
        <li>스키인지 스노보드인지</li>
        <li>옷도 빌리는지</li>
        <li>키와 신발 사이즈</li>
      </ul>
      <p>미리 적어 두고 전화하면 한 번에 물어볼 수 있습니다.</p>
      ${memo(h)}
    </div>
  </div>
</section>
<section class="band white">
  <div class="wrap split">
    <h2>빌릴 수 있는 것</h2>
    <div>
      <div class="pair even">
        <div>
          ${h.photo('gear', { alt: '매장 바닥에 세워 둔 스노보드 두 장과 짧은 스키, 쌓인 부츠 상자', sizes: '(min-width:900px) 370px, 100vw' })}
          <h3>스키와 스노보드 장비</h3>
          <p>실력과 체형에 맞는 장비를 고르도록 도와드립니다.</p>
        </div>
        <div>
          ${h.photo('wear-aisle', { alt: '색색의 스키복과 보드복이 양쪽에 걸린 매장 통로', sizes: '(min-width:900px) 370px, 100vw' })}
          <h3>스키복과 보드복</h3>
          <p>장비와 함께 빌릴 수 있습니다.</p>
        </div>
      </div>
    </div>
  </div>
</section>
<section class="band">
  <div class="wrap split">
    <h2>전화로 확인해 주세요</h2>
    <dl class="rows">
      <div><dt>헬멧, 고글, 보호대</dt><dd>이번 시즌 대여 여부와 요금</dd></div>
      <div><dt>숏스키, 인라인스키, 해머보드</dt><dd>이번 시즌 대여 여부와 요금</dd></div>
      <div><dt>리프트 패키지</dt><dd>패키지 구성과 요금</dd></div>
      <div><dt>결제와 할인</dt><dd>결제 방법, 예약금, 할인 대상</dd></div>
      <div><dt>강습비</dt><dd>인원과 시간에 따른 요금. <span class="keep"><a href="${h.to('lesson')}">강습 과정</a>은</span> 따로 정리했습니다.</dd></div>
    </dl>
  </div>
</section>`,
  },

  {
    slug: 'lesson',
    nav: '강습',
    title: '지산리조트 스키·스노보드 강습 | 뽀드득렌탈샵',
    description: '뽀드득렌탈샵에서 스키와 스노보드 강습을 받을 수 있습니다. 입문과 중급 과정에서 배우는 순서를 확인하고, 강습비와 예약은 031-637-1141로 문의해 주세요.',
    body: (h) => `
${head(h, '지산리조트 <span class="keep">스키·스노보드</span> 강습', '어린이부터 성인까지, 기초부터 상급까지 수준에 맞춰 가르칩니다.')}
<div class="sports">
  <fieldset class="wrap"><legend>어떤 종목을 배우나요?</legend><div class="picks">${pick('radio', 'sport', 'both', '둘 다 보기', true)}${pick('radio', 'sport', 'board', '스노보드만')}${pick('radio', 'sport', 'ski', '스키만')}</div></fieldset>
</div>
<section class="band white">
  <div class="wrap split">
    <h2>입문 과정</h2>
    <div>
      <p>장비 이름과 신는 법부터 배웁니다.<span class="both"> 4번과 5번만 종목에 따라 다릅니다.</span></p>
      <table>
        <thead><tr><th scope="col">순서</th><th scope="col">스노보드</th><th scope="col">스키</th></tr></thead>
        <tbody>
          <tr><th scope="row">1</th><td>장비 이름과 신는 법</td><td>장비 이름과 신는 법</td></tr>
          <tr><th scope="row">2</th><td>안전교육</td><td>안전교육</td></tr>
          <tr><th scope="row">3</th><td>넘어지는 법과 일어나는 법</td><td>넘어지는 법과 일어나는 법</td></tr>
          <tr><th scope="row">4</th><td>기본자세(BBP)</td><td>플루그 화렌</td></tr>
          <tr><th scope="row">5</th><td>사이드슬립</td><td>플루그 보겐</td></tr>
          <tr><th scope="row">6</th><td>영상 촬영과 피드백</td><td>영상 촬영과 피드백</td></tr>
        </tbody>
      </table>
      <dl class="terms">
        <div class="board"><dt>BBP</dt><dd>보드 위에 서는 기본자세입니다.</dd></div>
        <div class="board"><dt>사이드슬립</dt><dd>보드를 가로로 두고 미끄러져 내려오는 기술입니다.</dd></div>
        <div class="ski"><dt>플루그 화렌</dt><dd>스키 뒤쪽을 벌려 A자로 만들고 내려오는 기술입니다.</dd></div>
        <div class="ski"><dt>플루그 보겐</dt><dd>A자를 유지하면서 방향을 바꾸는 기술입니다.</dd></div>
      </dl>
    </div>
  </div>
</section>
<section class="band">
  <div class="wrap split">
    <h2>중급 과정</h2>
    <div>
      <p>턴을 다듬고, 마지막에 <span class="board">트릭</span><span class="both">과 </span><span class="ski">숏턴</span>을 배웁니다.</p>
      <table>
        <thead><tr><th scope="col">순서</th><th scope="col">스노보드</th><th scope="col">스키</th></tr></thead>
        <tbody>
          <tr><th scope="row">1</th><td>비기너 턴</td><td>슈템 턴 후반</td></tr>
          <tr><th scope="row">2</th><td>너비스 턴</td><td>슈템 턴 전반</td></tr>
          <tr><th scope="row">3</th><td>J턴</td><td>패러렐 턴</td></tr>
          <tr><th scope="row">4</th><td>카빙 턴</td><td>패러렐 카빙</td></tr>
          <tr><th scope="row">5</th><td>카빙 턴 자세 교정과 피드백</td><td>패러렐 카빙 자세 교정과 피드백</td></tr>
          <tr><th scope="row">6</th><td>트릭</td><td>숏턴</td></tr>
        </tbody>
      </table>
    </div>
  </div>
</section>
<section class="band white">
  <div class="wrap split">
    <h2>강습비와 예약</h2>
    <div>
      <p>강습비와 예약금, 강습 시간은 전화로 안내합니다. 날짜와 시간, 인원과 나이, 타 본 경험을 알려 주세요.</p>
      <p class="more"><a class="btn btn-call" href="${h.tel}">전화 ${h.cfg.phone}</a></p>
    </div>
  </div>
</section>`,
  },

  {
    slug: 'pickup',
    nav: '픽업',
    title: '지산리조트 렌탈샵 무료 픽업 안내 | 뽀드득렌탈샵',
    description: '뽀드득렌탈샵과 RS존(렌탈샵 전용 주차장) 사이 무료 픽업을 이용하는 순서와 짐 보관을 안내합니다. 픽업 요청 031-637-1141',
    body: (h) => `
${head(h, '무료 픽업 이용 방법', '매장과 RS존 사이를 무료로 태워 드립니다. RS존은 렌탈샵 전용 주차장입니다.')}
<section class="band night">
  <div class="wrap">
    <h2>발자국만 따라오세요</h2>
    <ol class="trail">
      <li style="--i:0"><span class="print" aria-hidden="true"></span><div><h3>매장에서 빌리기</h3><p>장비와 옷을 고릅니다. 개인 짐은 매장에 맡길 수 있습니다.</p></div></li>
      <li style="--i:1"><span class="print" aria-hidden="true"></span><div><h3>RS존으로 이동</h3><p>무료 픽업 차를 타고 RS존까지 갑니다.</p></div></li>
      <li style="--i:2"><span class="print" aria-hidden="true"></span><div><h3>스키장 이용</h3><p>마음껏 타고 옵니다.</p></div></li>
      <li style="--i:3"><span class="print" aria-hidden="true"></span><div><h3>RS존에서 전화</h3><p>RS존으로 와서 <span class="keep"><a href="${h.tel}">${h.cfg.phone}</a>로</span> 픽업을 요청합니다.</p></div></li>
      <li style="--i:4"><span class="print" aria-hidden="true"></span><div><h3>매장에서 반납</h3><p>장비를 돌려주고 맡긴 짐을 찾습니다.</p></div></li>
    </ol>
  </div>
</section>
<section class="band">
  <div class="wrap split">
    <h2>미리 확인해 주세요</h2>
    <div>
      <p>픽업 운영 시간과 기다리는 시간, 이용 조건은 전화로 안내합니다. 밤늦게 탈 계획이면 마지막 픽업 시각을 꼭 물어보세요.</p>
      <p class="more"><a class="btn btn-call" href="${h.tel}">전화 ${h.cfg.phone}</a> <a class="btn" href="${h.to('location')}">매장까지 오시는 길</a></p>
    </div>
  </div>
</section>`,
  },

  {
    slug: 'location',
    nav: '오시는 길',
    title: '지산리조트 뽀드득렌탈샵 위치 및 오시는 길',
    description: '지산리조트 뽀드득렌탈샵은 경기도 이천시 마장면 지산로 150에 있습니다. 지도 링크와 이천종합터미널에서 버스로 오는 방법을 안내합니다. 문의 031-637-1141',
    body: (h) => `
${head(h, '뽀드득렌탈샵 오시는 길', `${h.cfg.address.full}에 있습니다.`)}
<section class="band white">
  <div class="wrap place">
    <div>
      <h2>지산로 150</h2>
      <p class="more"><a class="btn btn-solid" href="${h.cfg.links.naverMap}">네이버 지도에서 보기</a> <a class="btn" href="${h.cfg.links.googleMap}">구글 지도에서 보기</a></p>
      <dl class="rows">
        <div><dt>도로명 주소</dt><dd>${h.cfg.address.full} <span class="keep">(우편번호 ${h.cfg.address.postalCode})</span><template><div class="tools" data-name="${h.cfg.fullName}" data-address="${h.cfg.address.full}">${copyButton('주소 복사')}<button class="btn" type="button">일행에게 보내기</button>${copyStatus}</div></template>${h.script('copy', 'address')}</dd></div>
        <div><dt>옛 주소</dt><dd>${h.cfg.address.old}</dd></div>
        <div><dt>전화</dt><dd><a class="tap" href="${h.tel}">${h.cfg.phone}</a></dd></div>
        <div><dt>영업시간</dt><dd>${h.cfg.hours.text}</dd></div>
      </dl>
    </div>
    <figure>
      ${h.photo('hero-wide', { alt: '길 건너에서 본 뽀드득렌탈샵. 지붕 아래 흰색 뽀드득 간판과 노란 창이 켜져 있다', sizes: '(min-width:900px) 600px, 100vw' })}
      <figcaption>밤에는 흰색 ‘뽀드득’ 간판에 불이 켜집니다.</figcaption>
    </figure>
  </div>
</section>
<section class="band">
  <div class="wrap split">
    <h2>버스로 오는 길</h2>
    <div>
      <ol class="route">
        <li>동서울터미널이나 강남 고속버스터미널에서 이천종합터미널로 갑니다.</li>
        <li>이천종합터미널에서 12번 버스를 탑니다.</li>
        <li><span class="keep">지산리조트입구.경희마트</span> 정류장에서 내려 1분쯤 걷습니다.</li>
      </ol>
      <p class="note">버스 노선과 시간표는 바뀔 수 있습니다. 출발하기 전에 버스 앱에서 확인해 주세요.</p>
    </div>
  </div>
</section>
<section class="band white">
  <div class="wrap split">
    <h2>차로 오는 길</h2>
    <div>
      <p>내비게이션에 ‘지산로 150’을 입력하세요. 주차할 곳은 전화로 안내합니다.</p>
      <p>스키장까지는 매장에서 RS존으로 가는 <span class="keep"><a href="${h.to('pickup')}">무료 픽업</a>을</span> 이용할 수 있습니다.</p>
    </div>
  </div>
</section>`,
  },

  {
    slug: 'guide',
    nav: '이용안내',
    title: '지산리조트 렌탈샵 이용안내 | 뽀드득렌탈샵',
    description: '뽀드득렌탈샵을 처음 이용하는 분을 위한 안내입니다. 영업시간, 예약 방법, 어린이 이용, 짐 보관, 주차 등 자주 묻는 질문에 답합니다.',
    body: (h) => `
${head(h, '뽀드득렌탈샵 이용안내', `예약은 전화로 받습니다. 영업시간은 ${h.cfg.hours.text}입니다.`)}
<section class="band white">
  <div class="wrap split">
    <h2>대여에서 반납까지</h2>
    <div>
      <ol class="route">
        <li><span class="keep"><a href="${h.tel}">${h.cfg.phone}</a>로</span> 전화해 예약합니다.</li>
        <li>매장에서 장비와 옷을 고르고 짐을 맡깁니다.</li>
        <li>무료 픽업 차로 RS존까지 이동해 스키장을 이용합니다.</li>
        <li>RS존에서 매장으로 전화해 픽업을 요청합니다.</li>
        <li>매장에서 장비를 반납하고 짐을 찾습니다.</li>
      </ol>
      <p class="more"><a class="btn" href="${h.to('pickup')}">픽업 이용 방법 보기</a></p>
    </div>
  </div>
</section>
<section class="band">
  <div class="wrap">
    <h2>자주 묻는 질문</h2>
    <div class="qa">
      <div><h3>야간이나 심야에도 빌리고 반납할 수 있나요?</h3><p>네. ${h.cfg.hours.text} 영업합니다. 마지막 대여와 반납 시각은 전화로 확인해 주세요.</p></div>
      <div><h3>요금은 얼마인가요?</h3><p>장비 종류와 이용 시간에 따라 다릅니다. 26/27시즌 요금은 전화로 안내합니다. <a href="${h.to('price')}">전화할 때 알려 주시면 좋은 내용</a>을 정리해 두었습니다.</p></div>
      <div><h3>스키복과 보드복도 빌릴 수 있나요?</h3><p>네. 스키와 스노보드 장비뿐 아니라 스키복과 보드복도 빌릴 수 있습니다.</p></div>
      <div><h3>처음 타는데 강습도 받을 수 있나요?</h3><p>네. 스키와 스노보드 강습을 모두 합니다. 입문 과정은 장비 신는 법부터 시작합니다. <span class="keep"><a href="${h.to('lesson')}">강습 과정</a>에서</span> 순서를 볼 수 있습니다.</p></div>
      <div><h3>어린이도 이용할 수 있나요?</h3><p>네. 어린이와 가족, 단체 손님도 이용할 수 있습니다. 어린이 부츠와 옷 사이즈는 전화로 확인해 주세요.</p></div>
      <div><h3>짐을 맡길 수 있나요?</h3><p>네. 스키장에 다녀오는 동안 개인 짐을 매장에 맡길 수 있습니다.</p></div>
      <div><h3>매장에서 스키장까지는 어떻게 가나요?</h3><p>매장에서 RS존까지 무료 픽업 차를 탑니다. RS존은 렌탈샵 전용 주차장입니다.</p></div>
      <div><h3>주차할 수 있나요?</h3><p>주차할 곳은 전화로 안내합니다. 오기 전에 물어봐 주세요.</p></div>
      <div><h3>매장은 어디에 있나요?</h3><p>${h.cfg.address.full}입니다. <span class="keep"><a href="${h.to('location')}">오시는 길</a>에</span> 지도 링크와 버스 편이 있습니다.</p></div>
    </div>
  </div>
</section>
<section class="band white">
  <div class="wrap split">
    <h2>지산리조트 정보</h2>
    <div>
      <p>아래 링크는 지산리조트 공식 홈페이지로 연결됩니다.</p>
      <ul class="links">
        <li><a href="${h.cfg.links.slopeInfo}">슬로프 정보</a></li>
        <li><a href="${h.cfg.links.webcam}">실시간 웹캠</a></li>
        <li><a href="${h.cfg.links.slopeMap}">슬로프 지도</a></li>
      </ul>
    </div>
  </div>
</section>`,
  },

  {
    slug: 'about',
    nav: '매장 소개',
    title: '지산리조트 스키·보드 전문 뽀드득렌탈샵 소개',
    description: '23/24시즌에 문을 연 지산리조트 근처 스키·스노보드 렌탈샵입니다. 매장 안팎과 장비, 스키복·보드복 사진을 볼 수 있습니다.',
    body: (h) => `
${head(h, '뽀드득렌탈샵 소개', '23/24시즌에 문을 연 <span class="keep">스키·스노보드</span> 렌탈샵입니다.')}
<section class="band white">
  <div class="wrap split">
    <h2>눈 밟는 소리, 뽀드득</h2>
    <div>
      <p>‘뽀드득’은 쌓인 눈을 밟을 때 나는 소리입니다. 로고의 신발 바닥에도 이 글자가 들어 있습니다.</p>
      <p>뽀드득렌탈샵은 렌탈샵 경력 10년의 강사들이 모여 만들었습니다. ‘어떻게 하면 손님이 더 안전하고 편하게 이용할 수 있을까’를 고민한 끝에 23/24시즌에 문을 열었습니다.</p>
    </div>
  </div>
</section>
<section class="band">
  <div class="wrap">
    <h2>매장 둘러보기</h2>
    <p class="lead">사진을 누르면 크게 볼 수 있습니다.</p>
    <div class="gallery">
      ${gallery.map(([name, caption, alt], i) => `<figure${i ? '' : ' class="g-wide"'}><a href="${h.largest(name)}" title="크게 보기">${h.photo(name, { alt, sizes: `(min-width:900px) ${i ? 560 : 1136}px, 100vw` })}</a><figcaption>${caption}</figcaption></figure>`).join('\n      ')}
    </div>
    <template><dialog class="viewer" aria-label="매장 사진 크게 보기">
      <div class="reel" tabindex="0" role="group" aria-label="사진"></div>
      <div class="viewer-foot">
        <p aria-live="polite"></p>
        <button class="btn" type="button" data-turn="-1">이전</button><button class="btn" type="button" data-turn="1">다음</button><button class="btn shut-photo" type="button" autofocus>닫기</button>
      </div>
    </dialog></template>${h.script('photos')}
  </div>
</section>
<section class="band white">
  <div class="wrap split">
    <h2>연락처</h2>
    <dl class="rows">
      <div><dt>전화</dt><dd><a class="tap" href="${h.tel}">${h.cfg.phone}</a></dd></div>
      <div><dt>주소</dt><dd>${h.cfg.address.full}</dd></div>
      <div><dt>영업시간</dt><dd>${h.cfg.hours.text}</dd></div>
      <div><dt>인스타그램</dt><dd><a class="tap" href="${h.cfg.links.instagram}">@bbododok_ski</a></dd></div>
    </dl>
  </div>
</section>`,
  },
];

export const notFound = {
  slug: '404',
  title: '찾는 페이지가 없습니다 | 뽀드득렌탈샵',
  description: '주소가 바뀌었거나 잘못 입력된 페이지입니다. 요금, 픽업, 오시는 길은 여기서 찾을 수 있습니다.',
  body: (h) => `
${head(h, '찾는 페이지가 없습니다', '주소가 바뀌었거나 잘못 입력되었습니다. 아래에서 다시 찾아보세요.')}
<section class="band white">
  <div class="wrap">
    <ul class="links">
      <li><a href="${h.to('')}">첫 화면</a></li>
      <li><a href="${h.to('price')}">요금 문의</a></li>
      <li><a href="${h.to('pickup')}">픽업 이용 방법</a></li>
      <li><a href="${h.to('location')}">오시는 길</a></li>
      <li><a href="${h.tel}">전화 ${h.cfg.phone}</a></li>
    </ul>
  </div>
</section>`,
};
