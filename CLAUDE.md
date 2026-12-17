# CLAUDE.md

이 저장소에서 일하는 Claude Code(매일 예약 작업 포함)를 위한 안내.

## 0. 매일 예약 작업이라면 여기만 보면 된다

- 매일 09:00 KST 예약 작업(모델 claude-haiku-5-5, 커넥터 없음)은 **`DAILY.md` 순서 그대로** 한다: 조사 → `news/<오늘>.json` 작성 → `news/index.json` 갱신 → `node scripts/check.mjs` → 커밋 → `main` push.
- **`news/` 의 두 파일만 바꾼다.** `index.html`, `sw.js`, `manifest.webmanifest`, `offline.html`, `icons/`, `scripts/`, `.github/` 는 건드리지 않는다. 새 날짜 카드는 이 파일들을 고치지 않아도 사이트와 앱에 자동으로 나온다.
- 검사가 통과하지 않으면 push하지 않는다.
- 예약 작업 설정: https://claude.ai/code/routines/trig_01HE7A5iq2fdJLG62YDPCKTj

## 1. 프로젝트 개요

매일 업데이트되는 금융 카드뉴스 사이트. 목표는 독자가 매일 카드뉴스를 보며 금융문맹에서 벗어나는 것. 요구사항 원문은 `index.md`.

- 빌드 단계 없는 정적 사이트. GitHub Pages: https://konnect2939-tech.github.io/card-news/
- `main` 에 push하면 GitHub Actions(`.github/workflows/deploy.yml`)가 검사 후 배포한다. 생성은 Actions가 아니라 예약 작업이 한다.
- 휴대폰 홈 화면에 설치할 수 있는 PWA다 (아래 5절).
- **쓰지 않는 것 (사용자 결정, 2026-12-17):** Claude API 키, Supabase, 로그인·DB·서버 함수, 결제, 푸시 알림. 추가하지 않는다.
- **방문자 수:** GoatCounter 스크립트 한 줄(`index.html` head). 결과는 https://konnect2939.goatcounter.com 에서만 보고 화면에는 표시하지 않는다 (사용자 결정, 2026-12-17).

## 2. 콘텐츠 규칙

- 하루에 주제 2개: **부동산 1개 + 주식시장 1개**. 주식은 **미국주식** 기준. 네이버뉴스 등 뉴스 사이트에서 그날 우선순위가 가장 높은 이슈를 고른다.
- 주제당 카드는 **3장 고정**. `index.md` 의 6단계를 3장에 압축한다 (사용자 결정, 2026-12-17).
  1. `ISSUE`: 공감대 형성 + 문제점 지적
  2. `WHY`: 문제점 정의 + 발생 원인
  3. `TOGETHER`: 권장 해결방안(없으면 생략) + "함께 극복하자" 마무리
- 카드에는 단계 이름(HEADER, BODY 등)이나 요일 스타일 이름을 표시하지 않는다.
- 카드 이미지(SVG)는 해당 뉴스 내용을 바탕으로 만든다. 카드에 마우스를 올리거나(hover), 키보드로 포커스하거나, 탭하면 뉴스 본문이 카드 위에 나타난다.
- 세부 작성 규칙(글자 수, SVG 규칙)은 `DAILY.md` 와 `scripts/check.mjs` 가 정한다. 카드 규칙을 바꾸면 두 파일을 같이 고친다.

## 3. 요일별 카드 스타일

그날 요일에 맞는 스타일로 카드 디자인을 바꾼다. 브랜드 로고나 고유 에셋은 베끼지 않고, 분위기(색, 타이포, 레이아웃)만 참고한다.

| 요일 | 스타일 |
|---|---|
| 월 | TED 스타일 |
| 화 | 키노트 스타일 |
| 수 | 에어비앤비 스타일 |
| 목 | 무신사 스타일 |
| 금 | 70년대 뉴욕신문 삽화 스타일 |
| 토 | 포켓몬 도트 게임 스타일 |
| 일 | 노션 스타일 |

## 4. 파일 구조

| 파일 | 역할 |
|---|---|
| `news/YYYY-MM-DD.json` | 하루치 카드 (문구, SVG, 출처) |
| `news/index.json` | 날짜 목록 (최신순) |
| `index.html` | 위 두 JSON을 fetch 해서 그리는 화면. 날짜 선택, 이전/다음, 지난 카드뉴스 목록, `#YYYY-MM-DD` 해시로 날짜 열기 |
| `DAILY.md` | 예약 작업의 생성 지침 |
| `scripts/check.mjs` | JSON 검증 (의존성 없음) |
| `scripts/icons.mjs` | 앱 아이콘 PNG 생성 |
| `sw.js`, `manifest.webmanifest`, `offline.html`, `icons/` | PWA (5절) |
| `.github/workflows/deploy.yml` | 검사 → Pages 배포. **새 정적 파일을 추가하면 이 파일의 `cp` 줄에도 넣는다** (빼먹으면 배포본에 없음) |

- 기술: 순수 HTML·CSS·JS + Tailwind CSS(CDN). 프레임워크·빌드 없음.
- 요일 스타일은 데이터가 아니라 `index.html` 의 `THEMES` 배열(getUTCDay 순서, 0=일)이 정한다. 같은 JSON이 날짜의 요일에 맞는 테마로 그려진다.
- SVG는 색을 직접 쓰지 않고 자리표시자 `INK PAPER ACC UP DOWN MUTED` 를 쓴다. 테마의 `colors` 가 실제 색으로 바꾼다. UP=상승(빨강 계열), DOWN=하락(파랑 계열).
- AI가 만든 내용은 신뢰하지 않는다. `scripts/check.mjs` 의 `validate()` 가 SVG의 script/href/on* 등을 거부하고, `index.html` 은 텍스트를 이스케이프하고 SVG를 `safeSvg()` 로 한 번 더 정리한 뒤 넣는다. 둘 중 하나를 고치면 다른 쪽도 맞춘다.
- 데이터는 매일 바뀌므로 fetch 는 `cache: 'no-cache'` 를 유지한다 (빼면 예전 카드가 섞여 보임).

## 5. PWA (앱 설치·오프라인)

- `manifest.webmanifest`: 앱 이름 "오늘의 금융 카드뉴스"(짧은 이름 "카드뉴스"), 전체화면 실행, 테마색 `#111111`, 아이콘.
- 아이콘: `node scripts/icons.mjs` 로 `icons/icon-180|192|512.png` 생성. 디자인을 바꾸면 다시 실행해서 커밋.
- `sw.js` 캐시 전략:
  - 설치 시 미리 저장: 페이지, `offline.html`, 아이콘, 최근 3일치 카드뉴스.
  - 페이지와 `.json` 은 **네트워크 우선**(항상 최신), 오프라인이면 저장본.
  - CDN 글꼴·스타일·아이콘은 저장본을 먼저 보여주고 뒤에서 갱신.
  - 처음 보는 페이지를 오프라인으로 열면 `offline.html`.
  - POST나 다른 사이트 요청은 건드리지 않는다.
  - 미리 받는 파일 목록이나 전략을 바꾸면 `VERSION` 을 올린다. 카드뉴스 추가만으로는 올릴 필요 없다.
- 홈 화면 추가 안내: 모바일 첫 방문에 한 번(`localStorage` 의 `a2hs`). Android는 설치 버튼, iOS Safari는 공유 메뉴 안내, 카톡 등 인앱 브라우저는 생략.
- 노치·홈 바: `viewport-fit=cover` + body의 `env(safe-area-inset-*)` 여백.
- manifest, sw.js 에 키·토큰 등 민감 정보를 넣지 않는다.

## 6. 화면 품질 기준 (사용자가 반복해서 지적한 것, 반드시 지킬 것)

- **모바일 우선.** 폰에서 읽기 쉽고, 버튼·링크 등 터치 영역은 44px 이상.
- **글이 잘리거나 넘치면 안 된다.** 카드 안에 스크롤바를 만들지 않는다. 본문이 길면 카드가 세로로 늘어난다(`article` 안에 4:5 최소 높이 칸, 앞면, 본문을 `[grid-area:1/1]` 로 겹침). 같은 줄 카드는 높이가 같다.
- **카드 폭은 내용에 밀려 늘어나면 안 된다.** 그리드 열은 `minmax(0,1fr)`, 카드와 자식은 `min-w-0`. 이걸 빼면 긴 본문/SVG가 열을 넓혀 글이 오른쪽에서 잘린다 (2026-12-17 실제 발생).
- **그림은 카드 가운데.** SVG 내용의 좌우 여백 차이 40 이내, 캔버스(0 0 400 300) 밖으로 나가지 않는다. 왼쪽에 붙여 그린 것은 `<g transform="translate(..)">` 로 가운데로 옮긴다.
- **읽기 쉬운 본문.** 17px, 줄간격 1.75, `whitespace-pre-line` 으로 데이터의 줄바꿈을 살린다. body 는 1~2문장마다 빈 줄, 나열은 줄마다 `• `. 한국어는 `word-break: keep-all`.
- 카드 hover 로 본문 열기는 마우스 기기(`@media (hover: hover)`)에서만. 터치 기기는 탭으로 열고 닫는다 (hover가 남아 안 닫히는 문제 때문).
- 날짜는 "2026년 12월 17일 목요일" 형식.

## 7. 명령과 검증

```bash
node scripts/check.mjs          # news JSON 검증. 커밋 전 필수
python -m http.server 8765      # 로컬 미리보기 (fetch·서비스워커 때문에 file:// 로는 안 열림)
node scripts/icons.mjs          # 아이콘 다시 만들기
```

`index.html` 이나 PWA 파일을 바꿨으면 push 전에 반드시 아래를 한다 (예약 작업의 news만 바꾼 경우는 1번만):

1. `node scripts/check.mjs` 통과.
2. `python -m http.server 8765` 로 띄우고 브라우저 콘솔에서 `layoutCheck()` 가 `[]` 인지 본다. 이 함수는 페이지·카드 가로 넘침, 본문 잘림, 그림의 캔버스 이탈·좌우 치우침을 찾는다.
3. 한 화면 폭만 보면 안 된다. 같은 페이지에서 폭 375/768/1024/1280/1536px iframe 을 만들어 각각 `iframe.contentWindow.layoutCheck()` 를 실행하고, 요일 테마는 `render({...news, date:'<다른 요일 날짜>'})` 로 바꿔 최소 3개(밝은 테마, 어두운 테마, 도트 테마)를 확인한다. (브라우저 창 크기 조절은 이 환경에서 반영되지 않았다.)
4. 카드 하나에 `.open` 클래스를 붙여 펼친 본문을 스크린샷으로 직접 본다.
5. `sw.js` 를 바꿨으면 서버를 끈 상태에서 저장된 날짜가 열리는지, 처음 보는 페이지에 `offline.html` 이 뜨는지 본다. 테스트용 서버는 별도 포트로 띄우고 그 PID로만 끈다.
