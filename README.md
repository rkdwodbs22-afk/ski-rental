# 매장 안내 홈페이지

지산리조트 근처 스키·스노보드 렌탈 매장의 안내 홈페이지입니다. 서버나 데이터베이스가 필요 없는 정적 사이트입니다. 안내 글은 모두 HTML에 있어 자바스크립트가 꺼져 있어도 읽을 수 있습니다. 자바스크립트는 전화 메모처럼 편하게 쓰는 기능에만 씁니다.

게시 주소: https://rkdwodbs22-afk.github.io/ski-rental/

## 내용 고치기

| 고칠 것 | 파일 |
|---|---|
| 전화번호, 주소, 영업시간, 시즌 문구, 지도 링크, 기준 날짜 | `site.config.json` |
| 페이지 글 | `src/pages.mjs` |
| 디자인과 움직임 | `src/style.css` |
| 편의 기능 | `src/js/` |

`docs/`는 자동으로 만들어지는 폴더입니다. 직접 고치면 다음에 만들 때 지워집니다.

## 편의 기능

| 파일 | 하는 일 | 나오는 곳 |
|---|---|---|
| `now.js` | 지금이 영업시간인지 한국 시각으로 알려 줍니다 | 첫 화면, 요금 |
| `memo.js` | 전화하기 전에 적는 메모입니다. 적은 내용은 그 창에만 남고 어디로도 보내지 않습니다 | 요금 |
| `address.js` | 주소 복사와 일행에게 보내기 | 오시는 길 |
| `photos.js` | 사진 크게 보기 | 매장 소개 |
| `copy.js` | 복사 단추의 동작. 메모와 주소가 함께 씁니다 | |
| `menu.js` | 휴대전화 메뉴를 바깥을 눌러 닫기 | 모든 페이지 |

**시즌이 바뀌면 `site.config.json`의 `showOpenNow` 날짜를 고치세요.** 이 기간에만 "지금은 영업시간입니다"가 나옵니다. 시즌이 일찍 끝나면 `until`을 마지막 영업일로 바꿉니다.

강습 페이지의 종목 고르기는 자바스크립트 없이 `src/style.css`에서 처리합니다. `src/js/`의 주석은 한 줄을 따로 씁니다. 만들 때 그 줄을 지우기 때문입니다.

## 만들기와 미리 보기

Node.js 20 이상이 필요합니다. 따로 설치할 것은 없습니다.

```
node build.mjs
node tools/serve.mjs
```

첫 명령이 `docs/`를 만들고 링크, 제목, 전화번호, noindex를 점검합니다. 둘째 명령을 실행하면 http://127.0.0.1:4173/ski-rental/ 에서 볼 수 있습니다.

## 게시

`main` 브랜치에 올리면 GitHub Pages가 `docs/` 폴더를 게시합니다. 반영에는 몇 분이 걸릴 수 있습니다.

## 지금은 검색에 나오지 않습니다

모든 페이지에 `noindex`가 들어 있습니다. `site.config.json`의 `searchVisible`을 `true`로 바꾸고 다시 만들면 빠집니다. `robots.txt`로 막으면 검색 로봇이 `noindex`를 읽지 못하므로 막지 않습니다.

## 도메인을 연결할 때

1. `site.config.json`에서 `siteUrl`을 새 도메인으로 바꿉니다. 주소는 `/`로 끝나야 합니다.
2. **`searchVisible`을 `true`로 바꿉니다. 빠뜨리면 검색에 나오지 않습니다.**
3. `node build.mjs`를 실행하고 `main`에 올립니다. 도메인 이름이 적힌 `docs/CNAME`이 함께 만들어집니다.
4. 저장소의 Settings > Pages에서 도메인을 확인하고, [GitHub 안내](https://docs.github.com/ko/pages/configuring-a-custom-domain-for-your-github-pages-site)에 따라 DNS를 바꿉니다. 인증서가 나오면 Enforce HTTPS를 켭니다.
5. 지금 홈페이지의 옛 주소를 새 페이지로 연결합니다.

   | 옛 주소 | 새 페이지 |
   |---|---|
   | `/12` | `/price/` |
   | `/13` | `/lesson/` |
   | `/33` | `/pickup/` |
   | `/25` | `/location/` |
   | `/29` | `/guide/` |
   | `/company`, `/34` | `/about/` |
   | `/18`, `/20`, `/21` | `/` |

6. 네이버 서치어드바이저와 구글 서치 콘솔에 `sitemap.xml`을 등록합니다.

## 글꼴과 사진

글꼴은 SIL Open Font License 1.1에 따라 씁니다. 조건은 `src/fonts/OFL.txt`에 있습니다. 새 글자를 쓰면 `-more` 글꼴 파일이 함께 내려받아지므로 화면은 깨지지 않습니다.

사진과 로고는 매장의 것입니다. 다른 곳에 쓰지 마세요.
