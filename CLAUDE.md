# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 프로젝트 개요

매일 업데이트되는 금융 카드뉴스 사이트. 목표는 독자가 매일 카드뉴스를 보며 금융문맹에서 벗어나는 것. 요구사항 원문은 `index.md`.

빌드 단계 없는 정적 사이트(GitHub Pages, https://konnect2939-tech.github.io/card-news/). 매일 09:00 KST Claude Code 예약 작업이 `DAILY.md` 지침대로 그날 카드뉴스 JSON을 만들어 `main`에 push하고, GitHub Actions가 배포한다. Claude API 키는 쓰지 않는다. 예약 작업: https://claude.ai/code/routines/trig_01HE7A5iq2fdJLG62YDPCKTj (모델 claude-haiku-5-5, 커넥터 없음).

## 콘텐츠 규칙

- 하루에 주제 2개: **부동산 1개 + 주식시장 1개**. 주식은 **미국주식** 기준. 네이버뉴스 등 뉴스 사이트에서 그날 우선순위가 가장 높은 이슈를 고른다.
- 주제당 카드는 **3장 고정**. `index.md` 의 6단계를 3장에 압축한다 (사용자 결정, 2026-12-17).
  1. `ISSUE`: 공감대 형성 + 문제점 지적
  2. `WHY`: 문제점 정의 + 발생 원인
  3. `TOGETHER`: 권장 해결방안(없으면 생략) + "함께 극복하자" 마무리
- 카드에는 단계 이름(HEADER, BODY 등)이나 요일 스타일 이름을 표시하지 않는다.

## 이미지/UI 동작

- 카드 이미지는 해당 뉴스 내용을 바탕으로 생성한다.
- 카드 이미지에 마우스를 올리면(hover) 카드 위에 뉴스 내용 텍스트가 나타난다.

## 요일별 카드 스타일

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

## 기술 스택

- Frontend: 순수 HTML, CSS, JS + Tailwind CSS (프레임워크 없음)
- Backend: 네이버 뉴스 또는 다른 뉴스 사이트에서 기사 검색/수집

## 명령

```bash
node scripts/check.mjs          # news/*.json·index.json 검증 (의존성 없음). 커밋 전 필수
python -m http.server 8765      # 로컬 미리보기 (fetch 때문에 file:// 로는 안 열림)
```

## 구조

- 데이터와 화면이 분리돼 있다. `news/YYYY-MM-DD.json` 이 하루치 카드(문구, SVG, 출처), `news/index.json` 이 날짜 목록(최신순)이다. `index.html` 은 이 둘을 fetch 해서 그린다. 날짜 선택창, 이전/다음 버튼, 지난 카드뉴스 목록이 있고 `#YYYY-MM-DD` 해시로 특정 날짜를 연다.
- 요일 스타일은 데이터가 아니라 `index.html` 의 `THEMES` 배열(getUTCDay 순서, 0=일)이 정한다. 같은 JSON이 날짜의 요일에 맞는 테마로 그려진다.
- SVG는 색을 직접 쓰지 않고 자리표시자 `INK PAPER ACC UP DOWN MUTED` 를 쓴다. 테마의 `colors` 가 이를 실제 색으로 바꾼다. UP=상승(빨강 계열), DOWN=하락(파랑 계열).
- `DAILY.md`: 예약 작업이 매일 따르는 생성 지침(조사 → 카드 작성 → index 갱신 → 검사 → push). 카드 규칙을 바꾸면 이 파일과 `scripts/check.mjs` 를 같이 고친다.
- AI가 만든 내용은 신뢰하지 않는다. `scripts/check.mjs` 의 `validate()` 가 SVG의 script/href/on* 등을 거부하고, `index.html` 은 텍스트를 이스케이프하고 SVG를 한 번 더 정리(safeSvg)한 뒤 넣는다. 둘 중 하나를 고칠 때 다른 쪽도 맞출 것.
- `.github/workflows/deploy.yml`: `main` push 시 검사 → GitHub Pages 배포. 생성은 하지 않는다.
- 카드는 hover뿐 아니라 키보드 focus, 탭(click)으로도 본문이 열려야 한다.

## 화면 품질 기준 (사용자가 반복해서 지적한 것, 반드시 지킬 것)

- **글이 잘리거나 넘치면 안 된다.** 카드 안에 스크롤바를 만들지 않는다. 본문이 길면 카드가 세로로 늘어난다(`article` 안에 4:5 최소 높이 칸, 앞면, 본문을 `[grid-area:1/1]` 로 겹침). 같은 줄 카드는 높이가 같다.
- **카드 폭은 내용에 밀려 늘어나면 안 된다.** 그리드 열은 `minmax(0,1fr)`, 카드와 자식은 `min-w-0`. 이걸 빼면 긴 본문/SVG가 열을 넓혀 글이 오른쪽에서 잘린다 (2026-12-17 실제 발생).
- **그림은 카드 가운데.** SVG 내용의 좌우 여백 차이 40 이내, 캔버스(0 0 400 300) 밖으로 나가지 않는다. 왼쪽에 붙여 그린 체크리스트 같은 것은 `<g transform="translate(..)">` 로 가운데로 옮긴다.
- **읽기 쉬운 본문.** 17px, 줄간격 1.75, `whitespace-pre-line` 으로 데이터의 줄바꿈을 살린다. body 는 1~2문장마다 빈 줄, 나열은 줄마다 `• `. 한국어는 `word-break: keep-all`.
- 카드에 단계 이름이나 요일 스타일 이름을 표시하지 않는다. 날짜는 "2026년 12월 17일 목요일" 형식.
- 데이터는 매일 바뀌므로 fetch 는 `cache: 'no-cache'` 를 유지한다 (빼면 예전 카드 수가 섞여 보임).

## 화면 검증 (index.html 이나 news JSON 을 바꿨으면 push 전에 반드시)

1. `node scripts/check.mjs` 통과.
2. `python -m http.server 8765` 로 띄우고 브라우저 콘솔에서 `layoutCheck()` 가 `[]` 인지 본다. 이 함수는 페이지·카드 가로 넘침, 본문 잘림, 그림의 캔버스 이탈·좌우 치우침을 찾는다.
3. 한 화면 폭만 보면 안 된다. 같은 페이지에서 폭 375/768/1024/1280/1536px iframe 을 만들어 각각 `iframe.contentWindow.layoutCheck()` 를 실행하고, 요일 테마는 `render({...news, date:'<다른 요일 날짜>'})` 로 바꿔 최소 3개(밝은 테마, 어두운 테마, 도트 테마)를 확인한다. (브라우저 창 크기 조절은 이 환경에서 반영되지 않았다.)
4. 카드 하나에 `.open` 클래스를 붙여 펼친 본문을 스크린샷으로 직접 본다.

