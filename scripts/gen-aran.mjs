// 아란 스킬북 생성 스크립트 (maplestory.io GMS API → src/data/skillbooks/{id}.json)
// 사용법: node scripts/gen-aran.mjs
//
// 출처
//  - 레벨별 수치(levelProperties): maplestory.io GMS v83 — 인게임과 가장 가까운 버전 (실패 시 수치가 동일한 v80으로 폴백)
//  - 스킬명·설명·마스터레벨·아이콘·선행스킬: maplestory.io GMS v77
//    v83은 텍스트가 영문이고, 일부 4차 스킬의 masterLevel이 10(레벨 정보는 30까지)이며, 일반 스킬에도 invisible이 붙어 있어 쓰지 않는다
//  - 어느 한쪽이라도 받지 못하면 아무 파일도 쓰지 않고 중단
//  - detail(레벨별 수치 문장) 형식: 출시 직전 KMS 아란 툴팁 정리글 (cafe.daum.net/speskaini/8F6H/12)
//    글의 스킬명은 출시 전 이름(더블 어택, 폴암 콤보, 훨윈드, 어그레션, 이지스 실드 등)이라 설명·키 구조로 대응시켰고,
//    숫자는 글이 아니라 API 값을 쓴다 (테스트 서버 시기라 일부 수치가 다름)
//  - 키 의미 보조 확인: 나무위키 「아란(메이플스토리)/구 스킬」 (스킬명 기준 매칭)
//
// API 데이터 가공
//  - API는 detail을 주지 않으므로 AUTHORED로 전부 직접 작성한다
//  - 풀 스윙·오버 스윙은 자기 수치가 없고 "(hidden) … - 더블/트리플 스윙" 숨김 스킬에 수치가 있다.
//    숨김 스킬은 목록에서 빼고 수치를 ds*/ts* 키로 본 스킬에 합친다 (HIDDEN_MERGE)
//  - 하이 디펜스·콤보 배리어의 x(945→800 등)는 SkillToolTipPostfix가 (1000-x)/10 %로 변환한다
//  - 메이플랜드에서 따로 조정된 수치는 LEVEL_FIX로 덮어쓴다
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT_DIR = join(ROOT, "src/data/skillbooks");
const LEVEL_VERSIONS = [83, 80]; // 레벨별 수치 — 앞에서부터 시도
const TEXT_VERSIONS = [77]; // 스킬명·설명 등 한글 텍스트
const API = (ver, id) => `https://maplestory.io/api/gms/${ver}/job/${id}/skillbook`;
const JOBS = [2100, 2110, 2111, 2112];

// 숨김 스킬 → 합칠 대상 스킬과 키 접두사
// (접두사를 붙인 키는 서로의 접두사가 되지 않아야 한다 — SkillToolTip의 #key 치환에 단어 경계가 없음)
const HIDDEN_MERGE = {
  21110007: { target: 21110002, prefix: "ds" }, // 풀 스윙 - 더블 스윙
  21110008: { target: 21110002, prefix: "ts" }, // 풀 스윙 - 트리플 스윙
  21120009: { target: 21120002, prefix: "ds" }, // 오버 스윙 - 더블 스윙
  21120010: { target: 21120002, prefix: "ts" }, // 오버 스윙 - 트리플 스윙
};

// 스킬ID → detail. 툴팁은 음수 값의 '-'를 떼고 보여주므로 감소 수치는 문장에 "감소"를 쓴다
const AUTHORED = {
  // ── 1차 ──
  21000000: "콤보 카운트 10당 공격력 #y, 물리방어력 #z, 마법방어력 #z만큼 최대 #x회 증가", // 콤보 어빌리티
  21000002: "MP #mpCon 소비하여 데미지 #damage%, #mobCount마리 공격", // 더블 스윙
  21001001: "MP #mpCon 소비하여 짧은 거리 이동", // 컴뱃 스텝
  21001003: "HP #hpCon, MP #mpCon 소비하여 #time초간 폴암의 공격속도 향상", // 폴암 부스터
  // ── 2차 ──
  21100000: "폴암 계열 무기의 숙련도 #mastery%, 명중률 #x 상승", // 폴암 마스터리
  21100001: "MP #mpCon 소비하여 데미지 #damage%, #mobCount마리 공격", // 트리플 스윙
  21100002: "MP #mpCon 소비, 데미지 #damage%, 최대 #mobCount마리 공격", // 파이널 차지
  21100004: "데미지 #damage%, 최대 #mobCount마리 공격", // 콤보 스매쉬
  21100005: "지속시간 #time초, 데미지의 #x% 만큼 HP 회복", // 콤보 드레인
  21101003: "MP #mpCon 소비, 지속시간 #time초, 바디 어택 데미지 #damage%, #prop% 확률로 #x초간 무력화", // 바디 프레셔
  // ── 3차 ──
  21110000: "크리티컬 데미지 #damage%, 확률 #y%씩 최대 #x회 증가", // 콤보 크리티컬
  21110002: "더블 스윙 MP 소비량 #dsMpCon, 데미지 #dsDamage% #dsAttackCount번 공격, 트리플 스윙 MP 소비량 #tsMpCon, 데미지 #tsDamage%", // 풀 스윙
  // 파이널 토스: 정리글에 "미구현"으로만 있어 API 설명·나무위키(띄운 적 추가 데미지)로 작성 — x 의미는 추정
  21110003: "MP #mpCon 소비, 데미지 #damage%, 최대 #mobCount마리 공격, 띄운 적 공격 시 추가 데미지 #x%",
  21110004: "데미지 #damage%, 최대 #mobCount마리 #attackCount번 공격", // 콤보 펜릴
  21110006: "MP #mpCon 소비, 데미지 #damage%, #prop%의 확률로 최대 #mobCount마리의 적을 #range 밀어냄", // 롤링 스핀
  21111001: "MP #mpCon 소비, 지속시간 #time초, 몬스터의 넉백 데미지를 #x%만 적용", // 스마트 넉백
  21111005: "MP #mpCon 소비, 데미지 #damage%, 지속시간 #time초, #y초간 적의 이동속도 #x 감소", // 스노우 차지
  // ── 4차 ──
  21120001: "폴암 계열 무기의 숙련도 #mastery%, 물리공격력 #x 상승", // 하이 마스터리
  21120002: "더블 스윙 MP 소비량 #dsMpCon, 데미지 #dsDamage% #dsAttackCount번 공격, 트리플 스윙 MP 소비량 #tsMpCon, 데미지 #tsDamage% #tsAttackCount번 공격", // 오버 스윙
  21120004: "적에게 입는 데미지 #x% 감소", // 하이 디펜스 (x는 postfix 변환)
  21120005: "MP #mpCon 소비, 데미지 #damage%, #mobCount마리 공격", // 파이널 블로우
  21120006: "보스 몬스터에게 데미지 #damage%로 #attackCount번 공격, 최대 #mobCount마리, 얼음화 지속시간 #time초", // 콤보 템페스트
  21120007: "지속시간 #time초, #x%의 데미지를 흡수", // 콤보 배리어 (x는 postfix 변환)
  21121000: "MP #mpCon 소비하여 #time초간 모든 스탯 #x% 향상", // 메이플 용사 (모험가 문구)
  21121003: "MP #mpCon 소비, #time초간 #prop%의 확률로 넉백되지 않음", // 프리즈 스탠딩
  21121008: "MP #mpCon 소비, 재사용 대기시간 #cooltime초", // 용사의 의지 (모험가 문구)
};

// 스킬ID → [원문, 교체]. v77 설명 속 숫자가 v83 수치와 어긋나는 것만 고친다
const DESC_FIX = {
  21120006: ["2번 연속으로", "4번 연속으로"], // 콤보 템페스트 (attackCount 2 → 4)
};

// 스킬ID → (레벨) => 덮어쓸 수치. 메이플랜드가 v83 원본에서 조정한 스킬만 적는다
const LEVEL_FIX = {
  // 콤보 크리티컬: 인게임 확인값 (최대 중첩 x는 v83과 같다). 1레벨 데미지만 미확인이라 v83 값 1을 유지
  21110000: (lv) => ({
    damage: String([1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 4, 5, 5, 5, 6, 6, 6, 7, 7][lv - 1]),
    y: String([1, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 3, 4, 4, 4, 4, 4, 5][lv - 1]),
  }),
  21120004: (lv) => ({ x: String(950 - 5 * lv) }), // 하이 디펜스: 데미지 감소 5 + 0.5*레벨 % (마스터 15 → 20%)
};

// desc 정리 (원문 줄바꿈은 리터럴 "\n" 두 글자로 들어 있고 툴팁이 줄바꿈으로 바꿔 보여준다)
//  - "[마스터 레벨 : N]" 줄, "필요 스킬 : …" 줄 제거 (툴팁이 따로 표시)
//  - "[발동 커맨드 : …]" 줄은 아란 조작에 필요하므로 유지
//  - "#c…#" 색상 마크업 기호만 제거
//  - 출시 전 스킬명 "더블 어택"이 남은 원문(풀 스윙)은 "더블 스윙"으로 바로잡는다
const cleanDesc = (desc) =>
  (desc || "")
    .split("\\n")
    .map((line) => line.replace(/#c/g, "").replace(/#/g, "").replace(/더블 어택/g, "더블 스윙").trim())
    .filter((line) => line && !/^\[마스터 레벨/.test(line) && !/^필요\s?스킬\s*:/.test(line))
    .join("\\n");

const levelOf = (hs) => Number(hs.slice(1));
const placeholders = (s) => [...s.matchAll(/#(\w+)/g)].map((m) => m[1]);

// 툴팁(makeSkillDetail)과 같은 순서로 치환해 남는 #가 없는지 확인 (postfix 제외)
function renderDetail(detail, props) {
  let out = detail;
  for (const key of Object.keys(props).filter((k) => k !== "hs")) {
    out = out.replace(new RegExp(`#${key}`, "g"), props[key]);
  }
  return out;
}

async function fetchSkillbook(id, versions) {
  const errors = [];
  for (const ver of versions) {
    try {
      const res = await fetch(API(ver, id));
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const sb = await res.json();
      if (!Array.isArray(sb.skills) || sb.skills.length === 0) throw new Error("skills 없음");
      return { ver, sb };
    } catch (e) {
      errors.push(`v${ver}: ${e.message}`);
    }
  }
  throw new Error(`${id} 스킬북을 받지 못함 (${errors.join(" / ")})`);
}

// v77 스킬북의 레벨별 수치를 v83 것으로 교체 (숨김 스킬 포함)
function applyLevels(textSb, levelSb, errors) {
  const levelById = new Map(levelSb.skills.map((s) => [s.id, s]));
  for (const s of levelSb.skills) {
    if (!textSb.skills.some((t) => t.id === s.id)) errors.push(`${s.id}(${s.description?.name}) 한글 텍스트 없음`);
  }
  const skills = textSb.skills.map((s) => {
    const level = levelById.get(s.id);
    if (!level) {
      errors.push(`${s.id}(${s.description?.name}) 레벨별 수치 없음`);
      return s;
    }
    return { ...s, levelProperties: level.levelProperties };
  });
  return { ...textSb, skills };
}

function buildJob(sb, hiddenById, errors) {
  const skills = [];
  for (const s of sb.skills) {
    if (HIDDEN_MERGE[s.id]) continue;
    if (s.invisible || /^\(hidden\)/.test(s.description?.name ?? "")) {
      errors.push(`${s.id}(${s.description?.name}) 처리 규칙 없는 숨김 스킬`);
      continue;
    }

    // 레벨 순으로 정렬 (API는 h1, h10, h11 … 문자열 순)
    let levelProperties = [...s.levelProperties].sort((a, b) => levelOf(a.hs) - levelOf(b.hs));

    // 숨김 스킬 수치 합치기
    for (const [hid, { target, prefix }] of Object.entries(HIDDEN_MERGE)) {
      if (target !== s.id) continue;
      const hidden = hiddenById[hid];
      if (!hidden) {
        errors.push(`${s.id}: 합칠 숨김 스킬 ${hid} 없음`);
        continue;
      }
      levelProperties = levelProperties.map((p) => {
        const hp = hidden.levelProperties.find((h) => h.hs === p.hs);
        if (!hp) {
          errors.push(`${s.id}: 숨김 스킬 ${hid}에 ${p.hs} 없음`);
          return p;
        }
        const merged = { ...p };
        for (const [k, v] of Object.entries(hp)) {
          if (k !== "hs") merged[prefix + k[0].toUpperCase() + k.slice(1)] = v;
        }
        return merged;
      });
    }

    // 메이플랜드 조정 수치 반영
    const levelFix = LEVEL_FIX[s.id];
    if (levelFix) levelProperties = levelProperties.map((p) => ({ ...p, ...levelFix(levelOf(p.hs)) }));

    const name = s.description.name;
    const detail = AUTHORED[s.id];
    if (detail == null) {
      errors.push(`${s.id}(${name}) AUTHORED 없음`);
      continue;
    }

    // 검증: 1~마스터 레벨이 모두 있고, 모든 레벨에서 detail의 #키가 남김없이 치환되어야 한다
    if (levelProperties.length !== s.masterLevel || levelProperties.some((p, i) => levelOf(p.hs) !== i + 1)) {
      errors.push(`${s.id}(${name}) 레벨 정보가 1~${s.masterLevel}과 다름`);
    }
    const keys = Object.keys(levelProperties[0] ?? {}).filter((k) => k !== "hs");
    for (const a of keys) {
      for (const b of keys) {
        if (a !== b && b.startsWith(a) && detail.includes(`#${b}`)) {
          errors.push(`${s.id}(${name}) 키 ${a}가 ${b}의 접두사 — #${b} 치환이 깨짐`);
        }
      }
    }
    for (const p of levelProperties) {
      const missing = placeholders(detail).filter((k) => !(k in p));
      if (missing.length) errors.push(`${s.id}(${name}) ${p.hs}에 키 없음: ${missing.join(",")}`);
      else if (renderDetail(detail, p).includes("#")) errors.push(`${s.id}(${name}) ${p.hs} 치환 후 # 잔존`);
    }

    let desc = cleanDesc(s.description.desc);
    if (DESC_FIX[s.id]) {
      const [from, to] = DESC_FIX[s.id];
      if (!desc.includes(from)) errors.push(`${s.id}(${name}) DESC_FIX 원문 없음: ${from}`);
      desc = desc.replace(from, to);
    }

    const out = {};
    out.masterLevel = s.masterLevel;
    out.icon = s.icon;
    out.iconDisabled = s.iconDisabled;
    out.iconMouseOver = s.iconMouseOver;
    out.weapons = s.weapons ?? [];
    out.id = s.id;
    out.soundPath = s.soundPath;
    out.description = {
      id: s.description.id,
      desc,
      name,
      bookName: s.description.bookName ?? "",
      detail,
    };
    if (s.requiredSkillLevels && Object.keys(s.requiredSkillLevels).length > 0) {
      out.requiredSkillLevels = s.requiredSkillLevels;
    }
    out.levelProperties = levelProperties;
    skills.push(out);
  }

  return {
    icon: sb.icon,
    job: { id: sb.job.id, name: sb.job.name },
    skills,
    id: sb.id,
    description: {
      id: sb.description.id,
      desc: sb.description.desc ?? "",
      name: sb.description.name ?? "",
      shortDesc: sb.description.shortDesc ?? "",
      bookName: sb.description.bookName ?? "",
    },
  };
}

// 1) 전부 받은 뒤 2) 전부 검증하고 3) 문제가 없을 때만 쓴다 — 일부만 갱신된 상태를 남기지 않기 위함
const errors = [];
const fetched = {};
for (const id of JOBS) {
  const text = await fetchSkillbook(id, TEXT_VERSIONS);
  const level = await fetchSkillbook(id, LEVEL_VERSIONS);
  if (level.ver !== LEVEL_VERSIONS[0]) console.log(`⚠ ${id}: v${LEVEL_VERSIONS[0]} 실패 → v${level.ver}로 폴백`);
  fetched[id] = { ver: level.ver, sb: applyLevels(text.sb, level.sb, errors) };
}

const hiddenById = {};
for (const { sb } of Object.values(fetched)) {
  for (const s of sb.skills) if (HIDDEN_MERGE[s.id]) hiddenById[s.id] = s;
}

const outputs = {};
for (const id of JOBS) outputs[id] = buildJob(fetched[id].sb, hiddenById, errors);

const unused = Object.keys(AUTHORED).filter((sid) => !Object.values(outputs).some((o) => o.skills.some((s) => s.id === Number(sid))));
if (unused.length) errors.push(`API에 없는 AUTHORED 스킬: ${unused.join(",")}`);

if (errors.length) {
  console.error(`✗ 검증 실패 — 파일을 쓰지 않음\n   ${errors.join("\n   ")}`);
  process.exit(1);
}

for (const id of JOBS) {
  writeFileSync(join(OUT_DIR, `${id}.json`), JSON.stringify(outputs[id], null, 2) + "\n", "utf8");
  console.log(`✓ ${id}.json (수치 GMS v${fetched[id].ver}) skills=${outputs[id].skills.length}`);
}
