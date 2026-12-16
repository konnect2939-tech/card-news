# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 프로젝트 개요

매일 업데이트되는 금융 카드뉴스 사이트. 목표는 독자가 매일 카드뉴스를 보며 금융문맹에서 벗어나는 것. 요구사항 원문은 `index.md`.

빌드 단계 없는 정적 사이트(GitHub Pages). 매일 아침 GitHub Actions가 Claude API로 그날 카드뉴스 JSON을 만들어 커밋한다.

## 콘텐츠 규칙

- 하루에 주제 2개: **부동산 1개 + 주식시장 1개**. 주식은 **미국주식** 기준. 네이버뉴스 등 뉴스 사이트에서 그날 우선순위가 가장 높은 이슈를 고른다.
- 카드뉴스 한 세트의 구성 순서(고정):
  1. 헤더: 공감대 형성
  2. 바디1: 문제점 지적
  3. 바디2: 문제점 정의
  4. 바디3: 문제점 발생 원인
  5. 바디4: 권장 해결방안 (마땅한 해결방안이 없으면 이 카드는 **생략**)
  6. 마무리: 공감대를 다시 형성하고 "함께 극복하자 / 함께 이루어내자"는 뉘앙스로 마무리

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
npm ci                 # 의존성 (@anthropic-ai/sdk 하나)
npm run check          # news/*.json 전체 검증, API 호출 없음
npm run generate       # 오늘(KST) 카드뉴스 생성. .env 의 ANTHROPIC_API_KEY 필요. 이미 있으면 건너뜀
node scripts/generate.mjs --force   # 오늘 것 다시 생성
python -m http.server 8765          # 로컬 미리보기 (fetch 때문에 file:// 로는 안 열림)
```

## 구조

- 데이터와 화면이 분리돼 있다. `news/YYYY-MM-DD.json` 이 하루치 카드(문구, SVG, 출처), `news/index.json` 이 날짜 목록(최신순)이다. `index.html` 은 이 둘을 fetch 해서 그린다. 날짜 선택창, 이전/다음 버튼, 지난 카드뉴스 목록이 있고 `#YYYY-MM-DD` 해시로 특정 날짜를 연다.
- 요일 스타일은 데이터가 아니라 `index.html` 의 `THEMES` 배열(getUTCDay 순서, 0=일)이 정한다. 같은 JSON이 날짜의 요일에 맞는 테마로 그려진다.
- SVG는 색을 직접 쓰지 않고 자리표시자 `INK PAPER ACC UP DOWN MUTED` 를 쓴다. 테마의 `colors` 가 이를 실제 색으로 바꾼다. UP=상승(빨강 계열), DOWN=하락(파랑 계열).
- `scripts/generate.mjs`: Claude API(`claude-opus-5-5`)를 두 번 부른다. 1단계는 web_search 로 뉴스 조사 노트, 2단계는 노트만으로 JSON 스키마에 맞춘 카드 작성. `validate()` 가 저장 전 관문이다(카드 순서, 길이, https 출처, SVG 금지 요소). 검증 실패 시 1회 재시도.
- AI가 만든 내용은 신뢰하지 않는다. 생성기에서 SVG의 script/href/on* 등을 거부하고, `index.html` 은 텍스트를 이스케이프하고 SVG를 한 번 더 정리(safeSvg)한 뒤 넣는다. 둘 중 하나를 고칠 때 다른 쪽도 맞출 것.
- `.github/workflows/daily.yml`: 매일 00:00 UTC(KST 09:00) 생성 → 검증 → news/ 커밋 → GitHub Pages 배포. main 에 push 하면 생성 없이 배포만. 저장소 Secret `ANTHROPIC_API_KEY` 필요.
- 카드는 hover뿐 아니라 키보드 focus, 탭(click)으로도 본문이 열려야 한다.
