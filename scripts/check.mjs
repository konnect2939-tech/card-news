// news/*.json 과 news/index.json 을 검증한다. 문제가 있으면 exit 1.
//   node scripts/check.mjs
// 카드뉴스는 AI가 만든 데이터이므로 커밋 전에 반드시 이 검사를 통과해야 한다.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const NEWS_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "news");
const TAGS = ["REAL ESTATE", "US STOCK"];
const STEPS = ["HEADER", "BODY 01", "BODY 02", "BODY 03", "BODY 04", "OUTRO"];
const BANNED_SVG = /<\s*(script|foreignObject|image|use|a|iframe|style)\b|\son\w+\s*=|href|javascript:|url\s*\(/i;

export function validate(news, date) {
  const errs = [];
  const str = (v, max) => typeof v === "string" && v.trim().length > 0 && v.length <= max;
  if (!news || typeof news !== "object") return ["JSON 객체가 아님"];
  if (news.date !== date) errs.push(`date가 ${date}가 아님: ${news.date}`);
  if (!Array.isArray(news.topics) || news.topics.length !== 2) return [...errs, "topics는 정확히 2개여야 함"];
  news.topics.forEach((t, i) => {
    const at = `topics[${i}]`;
    if (t.tag !== TAGS[i]) errs.push(`${at}.tag는 ${TAGS[i]}여야 함`);
    if (!str(t.title, 60)) errs.push(`${at}.title 길이 오류`);
    const steps = (t.cards ?? []).map(c => c.step).join("|");
    const full = STEPS.join("|");
    const noBody4 = STEPS.filter(s => s !== "BODY 04").join("|");
    if (steps !== full && steps !== noBody4) errs.push(`${at}.cards 순서 오류: ${steps}`);
    (t.cards ?? []).forEach((c, j) => {
      const ct = `${at}.cards[${j}]`;
      if (!str(c.headline, 40) || c.headline.split("\n").length > 3) errs.push(`${ct}.headline 길이 오류`);
      if (!str(c.body, 400)) errs.push(`${ct}.body 길이 오류`);
      if (!str(c.svg, 8000)) errs.push(`${ct}.svg 길이 오류`);
      else if (BANNED_SVG.test(c.svg)) errs.push(`${ct}.svg에 허용되지 않은 요소/속성`);
    });
  });
  if (!Array.isArray(news.sources) || news.sources.length < 2) errs.push("sources는 2개 이상");
  else news.sources.forEach((s, i) => {
    if (!str(s.name, 200) || !/^https:\/\/[^\s"<>]+$/.test(s.url ?? "")) errs.push(`sources[${i}] 형식 오류`);
  });
  return errs;
}

function checkAll() {
  const files = fs.readdirSync(NEWS_DIR).filter(f => /^\d{4}-\d{2}-\d{2}\.json$/.test(f));
  let bad = 0;
  for (const f of files) {
    let errs;
    try { errs = validate(JSON.parse(fs.readFileSync(path.join(NEWS_DIR, f), "utf8")), f.slice(0, 10)); }
    catch (e) { errs = [`JSON 파싱 실패: ${e.message}`]; }
    if (errs.length) { bad++; console.error(`✗ ${f}\n  - ${errs.join("\n  - ")}`); } else console.log(`✓ ${f}`);
  }
  const index = JSON.parse(fs.readFileSync(path.join(NEWS_DIR, "index.json"), "utf8"));
  const dates = index.map(e => e.date);
  for (const e of index) {
    if (!files.includes(`${e.date}.json`)) { bad++; console.error(`✗ index.json에 있는데 파일 없음: ${e.date}`); }
    if (!Array.isArray(e.titles) || e.titles.length !== 2) { bad++; console.error(`✗ index.json ${e.date}: titles는 2개`); }
  }
  for (const f of files) if (!dates.includes(f.slice(0, 10))) { bad++; console.error(`✗ index.json에 빠진 날짜: ${f}`); }
  if (dates.join() !== [...dates].sort().reverse().join()) { bad++; console.error("✗ index.json은 최신순이어야 함"); }
  process.exit(bad ? 1 : 0);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) checkAll();
