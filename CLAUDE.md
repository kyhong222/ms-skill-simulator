# MS Skill Simulator

메이플랜드 스킬 트리 시뮬레이터 — 모험가 12개 4차 직업 + 시그너스 5개 + 아란 + 배틀메이지의 스킬 포인트 배분을 계획하는 웹앱 (React 19 + TypeScript + Vite + Tailwind CSS)

코드 주석·커밋 메시지·UI는 모두 한국어다. 새 코드도 같은 톤을 유지할 것.

## 참고 문서
- 프로젝트 구조와 아키텍처 상세: [architecture.md](./architecture.md)
- 기능 추가/수정 시 반드시 architecture.md를 함께 참고할 것

## 기능 추가 시 진행 순서

브랜치는 시작할 때 먼저 만든다 (아래 [작업 흐름](#작업-흐름)).

1. architecture.md를 참고하여 영향받는 파일/타입 파악
2. 구현 방법 2-3가지 제안 (장단점 포함)
3. 사용자 승인 후 구현 시작
4. 기존 코드 컨벤션 준수, 타입 먼저 정의
5. 한 파일씩 수정/생성하며 설명
6. 완료 후 architecture.md, CLAUDE.md에 변경사항 반영

## 빠른 시작

```bash
npm install          # 의존성 설치
npm run dev          # 개발 서버 (localhost:5173, base: /)
npm run build        # 프로덕션 빌드 (tsc -b && vite build → dist/)
npm run lint         # ESLint 검사
npm run preview      # 빌드 결과 미리보기
bash scripts/setup-env.sh  # (WSL) Supabase CLI로 .env.local 생성 — 로그인·문의 기능 로컬 확인용
```

배포는 Vercel Git 연동으로 자동 진행 (main 푸시 → 빌드 → 배포). 수동 배포 스크립트 없음.

⚠ **개발 서버(`npm run dev`)는 Claude가 띄우지 않는다.** 세션이 끝나거나 바뀌면 그 백그라운드
작업과의 연결이 끊겨 포트를 잡은 고아 프로세스가 남을 수 있다. `.env.local`이 있으면 운영 Supabase에
붙기도 한다. 브라우저로 확인이 필요하면 **사용자가 직접 띄우도록 안내할 것.**
부득이 띄웠다면 같은 턴 안에서 정리한다. 남은 것은 `ss -ltnp | grep 5173`으로 찾아 종료한다.

**테스트 프레임워크가 없다.** 변경 후에는 최소한 아래를 돌린다.

```bash
npx tsc -b           # 타입 검사
npm run lint         # ESLint
npm run build        # 프로덕션 빌드까지 확인
```

### 실행 환경

위 명령어가 그대로 듣지 않는 머신이 있다(툴체인 위치, 경로 표기, WSL 경유 여부 등).
**레포 루트에 `LOCAL.md`가 있으면 먼저 읽을 것** — 그 PC에서만 통하는 호출 방법이 적혀 있다.
`LOCAL.md`는 머신마다 다르므로 gitignore 대상이고, 여기(CLAUDE.md)에는 전 환경 공통 사항만 둔다.

## 작업 흐름

기본 브랜치는 `main`. 작업은 항상 브랜치를 따로 파서 하고 PR로 머지한다.

1. **시작** — 작업을 새로 시작할 때만 `main`으로 돌아간다. `git pull`로 최신을 받은 뒤,
   그 시점을 기준으로 새 브랜치를 만든다. (오래된 로컬 `main` 위에서 브랜치를 파지 않는다.)
2. **작업** — 구현 → 검수(`npx tsc -b`, `npm run lint`, `npm run build`) → 커밋.
3. **마무리** — PR을 올리는 것으로 해당 작업을 끝낸다. **PR 생성 후 `main`으로 되돌아가지 않는다** —
   로컬은 작업 브랜치에 그대로 둔다. (검수가 끝나기도 전에 브랜치를 떠나 작업이 붕 뜨는 일을 막기 위함.)
   `main` 복귀는 다음 작업을 시작하는 1번 단계에서 일어난다.

```bash
git checkout main && git pull    # 시작할 때만
git checkout -b <type>/<slug>
# ... 작업 · 검수 · 커밋 ...
git push -u origin <type>/<slug> && gh pr create
# 끝. 로컬은 작업 브랜치에 그대로 둔다.
```

### 어느 브랜치에서 작업해야 하는지 판단하는 법

로컬이 `main`이 아닌 브랜치에 있고 거기서 계속해도 되는지 애매하면, 로컬 상태만 보지 말고
**(1) remote의 PR 머지 여부와 (2) 지금 할 작업이 그 브랜치의 작업 내용과 이어지는지**를 종합해
판단한 뒤 올바른 브랜치로 이동한다.

```bash
gh pr status                             # 현재 브랜치의 PR 상태
gh pr list --state all --head <branch>   # 머지/열림 여부 확인
```

- PR이 **머지됨** → 끝난 작업. 이어서 커밋하지 말고 `main`으로 돌아가 pull한 뒤 새 브랜치를 판다.
- PR이 **열려 있음 / 없음**이고 지금 할 작업이 **그 브랜치의 연장선** → 그 브랜치에서 계속한다.
- PR이 **열려 있음 / 없음**이지만 지금 할 작업이 **무관한 주제** → 그 브랜치는 건드리지 말고
  `main`에서 pull한 뒤 새 브랜치를 판다. (열린 PR에 관계없는 커밋을 얹지 않는다.)

### 커밋 메시지

`type(scope): 한국어 요약` 형태(예: `feat(header):`, `fix(skill):`, `chore(cloud):`, `docs(claude):`).

## 기술 스택

- **React 19** + **TypeScript 5.8** + **Vite 6.3**
- **Tailwind CSS 3.4** (`darkMode: "class"`)
- **Supabase** (디스코드 로그인·계정 동기화·문의, 아이템 시뮬레이터와 공용 프로젝트)
- **react-router-dom 7.13** (BrowserRouter, basename 없음 — 루트 배포)
- **html2canvas 1.4** (스킬 트리 캡처)
- **Vercel** (Git 연동 자동 배포, `vercel.json`에 SPA rewrite)
- 배포 URL: `https://skill.mapleland.st/` (구 주소 `mapleland.st/skill` → 308 리다이렉트)

## 프로젝트 구조

```
scripts/                             # 스킬북 JSON 생성 도구 (수동 실행, 빌드와 무관)
├── data/battlemage-mapleland.txt    # 배틀메이지 생성 입력 (메이플랜드 인게임 수치, SSOT)
├── data/battlemage-t12137.txt       # KMST 원문 보존본 (참고용, 생성에 미사용)
├── lib/gif2png.mjs                  # GIF→PNG 변환 (무의존)
├── gen-cygnus.mjs                   # 시그너스 생성 (maplestory.io GMS v72)
├── gen-aran.mjs                     # 아란 생성 (maplestory.io 수치 GMS v83 + 한글 텍스트 v77)
└── gen-battlemage.mjs               # 배틀메이지 생성 (원본 텍스트 + 인벤 아이콘)
src/
├── components/
│   ├── Cloud/                       # CloudProvider, useCloud, 이관/충돌 확인창, AuthButton, 내 문의, 문의 관리(운영자)
│   ├── Feedback/FeedbackDialog.tsx  # 문의하기 모달 폼 (Supabase 저장)
│   ├── Header/                      # Header(상단 고정), ColorModeButton, useDismiss
│   ├── JobSelector/JobSelector.tsx  # 직업 선택 UI
│   └── SkillTree/
│       ├── useSkillTree.ts          # 핵심: 스킬 상태, 포인트 계산, 데이터 로딩 (SSOT)
│       ├── SkillTree.tsx            # 스킬 트리 본문 렌더링
│       ├── SkillCodeDialog.tsx      # 스킬코드 입력 모달
│       ├── SkillBranch.tsx          # 단일 차수 스킬 UI (렌더링 전용, 모바일 접기)
│       ├── SkillRow.tsx             # 스킬 1개 행 (반응형 레이아웃)
│       ├── useSkillBranch.ts        # 스킬 브랜치 비즈니스 로직 훅
│       ├── SkillToolTip.tsx         # 스킬 툴팁 (레벨별 속성 치환)
│       └── SkillToolTipPostfix.tsx  # 15개 특수 스킬 속성값 후처리
├── constants/
│   ├── colorMode.ts                # 화면 모드 저장 키/순환 순서
│   ├── feedback.ts                 # 문의 유형(dbType 매핑)/길이/첨부 제한
│   └── skillPoints.ts              # 게임 상수 (전직 레벨, SP 계산 관련)
├── data/
│   ├── cloud/                      # Supabase 클라이언트, 쿠키 세션, 동기화 엔진, 문의 접근
│   ├── skillTreeStorage.ts         # 스킬 트리 localStorage 접근 (게스트/계정 분리)
│   ├── jobs.ts                     # 직업 목록/그룹/하위직업 매핑
│   └── skillbooks/*.json           # 60개 스킬북 데이터 (Base64 아이콘 내장)
├── pages/
│   ├── SkillSimulatorPage.tsx      # / 라우트: 직업 선택
│   └── SkillTreePage.tsx           # /:jobId 라우트: 스킬 트리 + 캡처
├── types/
│   ├── job.ts                      # IJob
│   ├── jobSkillBook.ts             # IJobSkillBook, IJobSkill, ILevelProperties
│   ├── skillPoints.ts              # IBranchSkillPoints (차수별 SP 분리 직업용)
│   ├── skillTree.ts                # ISkillLevel, ISkillLogEntry
│   ├── header.ts                   # IHeaderAction
│   └── cloud.ts                    # 인증/동기화 타입
├── utils/captureElement.ts         # html2canvas 공통 호출 (항상 라이트로 캡처)
├── App.tsx                         # Routes 정의
├── App.css                         # fadeIn 애니메이션
├── index.css                       # Tailwind 지시자 + 기본 스타일
└── main.tsx                        # 엔트리 (BrowserRouter, basename 없음)
```

## 코드 컨벤션

### 네이밍
- 컴포넌트: PascalCase 함수형 컴포넌트 (`SkillTree`, `SkillBranch`)
- 인터페이스: `I` 접두사 (`IJob`, `IJobSkillBook`, `IJobSkill`)
- 파일명: 컴포넌트는 PascalCase (`SkillTree.tsx`), 데이터는 camelCase (`jobs.ts`)
- 한글 사용: UI 텍스트, 주석, 변수명 일부에 한글 사용

### 파일 구조
- 컴포넌트: `components/{기능명}/{컴포넌트명}.tsx` (기능별 폴더)
- 페이지: `pages/{페이지명}.tsx`
- 타입: `types/{도메인}.ts`
- 데이터: `data/{파일명}.ts` 또는 `data/{폴더명}/*.json`

### Import 패턴
- 타입 임포트: `import type { IJob } from "..."` (type-only import)
- 상대 경로 사용 (`../../data/jobs` 형태, `@/` 별칭은 tsconfig에 설정되어 있으나 미사용)
- 스킬북 데이터: `import()` 동적 임포트로 필요한 것만 로딩

### 상태 관리
- React `useState` + `localStorage` 영속화
- 전역 상태 관리 라이브러리 없음
- `useSkillTree`가 스킬 레벨 상태의 단일 소스 (SSOT) — `SkillTreePage`에서 호출해 헤더와 본문이 공유
- 로그인·동기화 상태만 Context (`useCloud`)
- 하위 컴포넌트로 props 전달 (prop drilling 패턴)

### 스타일링
- Tailwind CSS 유틸리티 클래스 직접 사용
- 캡처 제외 요소: `exclude-from-capture` 클래스
- **반응형은 Tailwind `md`(768px) 브레이크포인트 기준** — 모바일 우선(기본 클래스 = 모바일, `md:` = 데스크톱)
  - JS 브레이크포인트 감지 없음. 접기 상태만 React state이고 나머지는 전부 CSS로 분기

## 핵심 개념

### 직업 ID 체계
- 1차: 100, 200, 300, 400, 500
- 2차: 110/120/130, 210/220/230, 310/320, 410/420, 510/520
- 3차: 111/121/131, 211/221/231, 311/321, 411/421, 511/521
- 4차: 112/122/132, 212/222/232, 312/322, 412/422, 512/522
- 시그너스: 1100~1511 (4차 없음, 3차가 최종)
- 영웅: 아란 2100/2110/2111/2112 (4차까지, 전사 열 아래 배치. SP는 모험가와 같은 공유형)
- 레지스탕스: 배틀메이지 3200/3210/3211/3212 (4차까지)
- 선택 가능한 직업: 19개 — 모험가 4차 12개 + 시그너스 3차 5개 + 아란 1개 + 배틀메이지 1개 (`selectableJobs`)
- `subJobs[최종ID]` → `[1차, 2차, 3차, 4차]` ID 배열 (시그너스는 3개)

### 스킬 포인트 계산 (`useSkillTree.ts:calculateSkillPoints`)
- 게임 상수는 `constants/skillPoints.ts`에 정의
- 일반 모드: `(currentLevel - jobLevel) * SP_PER_LEVEL + 보너스SP`
  - jobLevel: 마법사 계열 `MAGE_JOB_LEVEL`(8), 나머지 `DEFAULT_JOB_LEVEL`(10)
  - 보너스: Lv≥jobLevel +1(레지스탕스는 +5), Lv≥30 +1, Lv≥70 +1, Lv≥120 +3
  - 1차 전직 보너스는 `getBranch1stBonusSp(jobId)`가 결정 — 레지스탕스(32xx)만 `RESISTANCE_BRANCH_1ST_BONUS_SP`(5)
- 4차만 모드: `(currentLevel - FOURTH_ONLY_BASE_LEVEL) * SP_PER_LEVEL`

### 차수별 활성화 조건 (`useSkillBranch.ts:calcPointsForBranch`)
- 공식: `(branchLevel - jobLevel) * SP_PER_LEVEL + 이전 차수 전직 보너스 SP 누적`
- 1차: 0, 2차: `(30-jobLevel)*3+1차보너스`, 3차: `(70-jobLevel)*3+1차보너스+1`, 4차: `(120-jobLevel)*3+1차보너스+2`
- 레지스탕스는 이 규칙을 쓰지 않음 (아래 차수별 SP 분리 참고)

### 차수별 SP 분리 — 레지스탕스(배틀메이지) 전용 (`hasSeparateBranchSp`)
- 레벨 구간마다 얻은 SP가 그 차수에만 귀속됨. 다른 차수로 넘겨 쓸 수 없고, 이전 차수를 다 찍지 않아도 다음 차수를 찍을 수 있음
- `constants/skillPoints.ts:getSeparateBranchSp(jobId, level, jobLevel, branchIndex)`
  - 1차: 5 + (Lv10~30 구간)×3 / 2차: 1 + (30~70)×3 / 3차: 1 + (70~120)×3 / 4차: 3 + (120~200)×3
  - 전직 보너스(+1/+1/+3)는 **새 차수**에 귀속. **Lv200 이후로는 SP를 얻지 않음** (`SEPARATE_BRANCH_SP_MAX_LEVEL`)
  - 4차만 모드는 4차 포인트만 존재 (나머지 차수 0)
- `useSkillTree`가 차수별 `{ total, remaining }`(`IBranchSkillPoints`)을 계산해 `SkillBranch`에 `branchSp` prop으로 전달
  - `branchSp`가 있으면 `useSkillBranch`는 차수 잔여 포인트로 증가 상한을 정하고, 활성화는 `total > 0`(전직 레벨 도달)만 봄. 감소는 항상 허용
  - 브랜치 헤더는 `총 투자/필요 투자` 대신 `잔여 포인트/총 포인트` 표기 (잔여 음수면 빨간색)
- 상단 바(총/사용/남은)는 전 차수 합계 그대로
- 스킬코드 적용: 차수별 예산 안에서 적용, 한 차수가 부족해도 다른 차수 스킬은 계속 적용
- 스킬 로그: 누적 SP 추정 대신 스킬이 속한 차수로 분류 (`SkillLogDialog`의 `skillBranchIndex`)

### 스킬 툴팁 속성 치환 (`SkillToolTip.tsx:makeSkillDetail`)
- `description.detail`의 `#key` 플레이스홀더를 `levelProperties`의 값으로 치환
- `lt`/`rb`: Point 문자열에서 X 파싱, `mastery`: `value*5+10` (비홀더스 버프·비홀더 제외 — 비홀더는 추가숙련도라 `beholderPostfix`에서 `value*5`만 적용)
- `SkillToolTipPostfix`에서 15개 특수 스킬 추가 후처리

### 모바일 UI (< 768px)
- **직업 선택** (`JobSelector.tsx`): 그룹 블록 2열 그리드 (`grid grid-cols-2 md:flex`),
  시그너스·영웅·레지스탕스는 각각 `md:hidden` 제목이 붙은 별도 섹션 + 2열 그리드 (`extraSections` 배열 하나로 렌더링). 데스크톱은 가로 스크롤 없이 화면 폭에 맞춘 5열
- **패치 노트**: 모바일 기본 접힘 (`isPatchOpen`, 목록에 `hidden md:block`). 내용은 `PATCH_NOTES` 상수 배열
- 스킬 브랜치를 세로로 스택 (`SkillTree.tsx`: 모바일 `flex-col`, `md` 2열, `xl` 4열)
- 브랜치 헤더 전체가 접기/펼치기 토글 (`SkillBranch.tsx`의 `isCollapsed`, 기본값 펼침)
  - 데스크톱은 헤더에 `md:pointer-events-none`, 목록 래퍼에 `md:grid-rows-[1fr]`로 항상 펼침 상태 유지
  - 접기 애니메이션은 스킬 설명 펼침과 동일한 `grid-rows-[0fr]`↔`grid-rows-[1fr]` 트랜지션
- 스킬 1행 = `[아이콘][스킬명][레벨/마스터(M)][▲][▼][M 또는 0]` (`SkillRow.tsx`)
  - 세 번째 버튼은 `isMaxLevel`에 따라 하나만 노출 (마스터면 `0`, 아니면 `M`)
  - 데스크톱은 `md:flex`로 `0`/`M` 4개 모두 유지
- 스킬 설명: 데스크톱은 hover 툴팁(포탈에 `hidden md:block`), 모바일은 아이콘/스킬명 터치 시
  행 아래로 펼침 (`SkillRow`의 `detail` prop에 `SkillTooltip`을 `detailOnly`로 전달)
  - `detailOnly`: 스킬명/아이콘/마스터레벨/설명/필요스킬을 빼고 `[현재 레벨] + 상세 수치`만 렌더링
  - 펼침 상태는 `SkillBranch`의 `expandedSkillId` — 브랜치 내에서 한 번에 하나만 열림
  - 펼침 애니메이션은 `grid-rows-[0fr]`↔`grid-rows-[1fr]` 트랜지션 (높이를 모르는 콘텐츠용).
    내부 래퍼의 `min-h-0 overflow-hidden`이 없으면 0fr로 안 줄어듦. 닫힘 애니메이션 때문에 패널은 항상 마운트됨
  - 아이콘/스킬명에 `md:pointer-events-none`을 걸어 데스크톱은 hover 툴팁 동작을 그대로 유지
- 캡처는 보이는 그대로 — 접힌 브랜치는 이미지에 포함되지 않음 (모바일은 기기 캡처 사용 가정)

### 헤더 (`Header.tsx`)
- `fixed` 56px + 스페이서. 페이지가 `IHeaderAction[]`을 넘기고 문의하기·화면 모드·로그인은 헤더가 직접 렌더링
- 버튼이 약 1230px이라 **`xl`(1280px) 미만은 메뉴로 접는다** (md 규칙의 유일한 예외)
- 스킬 로그·스킬코드·초기화는 로딩 중 비활성화 — 빈 목록을 저장하면 저장된 트리가 지워진다
- 초기화는 `window.confirm` 확인 후 실행

### 다크 모드
- `<html class="dark">` + `dark:` 유틸리티. 시스템→라이트→다크 순환, 키 `skillSimulator_colorMode`
- `index.html` 초기화 스크립트와 `constants/colorMode.ts`의 키가 같아야 한다
- 새 UI를 추가할 땐 `dark:` 클래스를 함께 작성. 커스텀 색 `dark-page/paper/raised`, `primary`
- 캡처는 `captureElement`가 항상 라이트로 만든다

### 디스코드 로그인 · 계정 동기화
- 아이템 시뮬레이터와 같은 Supabase 프로젝트, `*.mapleland.st` 쿠키로 SSO. `APP_ID = "skill-sim"`은 코드 상수 (환경변수로 빼지 말 것)
- 환경변수 `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`. 없으면 로그인 UI가 숨겨지고 localStorage 전용
- **`user_state` 행이 없을 때만** 이관을 묻는다. 거절해도 빈 행을 만들어 다시 묻지 않는다. 이후는 서버가 원본
- 스킬 트리 저장은 반드시 `data/skillTreeStorage.ts`를 거칠 것 — 게스트 키는 로그인해도 건드리지 않고, 계정 캐시는 로그아웃 시 삭제
- `cookieStorage.ts`의 쿠키 형식과 Supabase `storageKey`는 아이템 시뮬레이터와 같아야 한다

### 문의하기 → Supabase
- 헤더 `문의하기` → `FeedbackDialog` → `feedbacks` insert (로그인 필수, 이미지 3장)
- `내 문의`는 모두에게, `문의 관리`(답변·상태·대문 공개)는 **운영자에게만** 계정 메뉴에 뜬다 — 아이템 시뮬레이터의 문의 관리와 같은 기능 (`AdminFeedbackDialog`)
  - 운영자 판별은 `admins` 테이블(`checkIsAdmin` → `useCloud().isAdmin`). 메뉴를 감추는 힌트일 뿐이고 실제 권한은 RLS(`is_admin()`)가 건다
- 로그인 버튼은 아이템 시뮬레이터(MUI outlined small)와 같은 모양으로 맞춘다 — primary 50% 테두리, 13px, 라운드 10px
- `feedbacks.type`은 `bug/idea/etc`만 허용 — 유형 추가 시 `constants/feedback.ts`의 `dbType`을 지정할 것

### 데이터 저장 (localStorage)
- 키: `skillTree_{jobId}` (일반) / `skillTree_{jobId}_4th` (4차만) / 로그인 시 `skillTreeAccount_{userId}_{트리키}`
- 값: `{ currentLevel, skillLevels: [{ id, name, level }], skillLog }`

## 자주 수정하는 영역

- **스킬 데이터 JSON** (`src/data/skillbooks/*.json`): 패치 반영 시 수치 변경
  (배틀메이지 32xx.json은 예외 — `scripts/data/battlemage-mapleland.txt`를 고치고 생성 스크립트를 다시 돌릴 것.
  아란 21xx.json은 `scripts/gen-aran.mjs`로 만든다 — 직접 고치면 재생성 시 덮어써지므로 수정분은 스크립트에 반영할 것)

### 아란 데이터 (영웅)
- `node scripts/gen-aran.mjs` — 레벨별 수치는 GMS v83(실패 시 수치가 동일한 v80), 스킬명·설명·마스터레벨·아이콘은 v77. 받지 못하거나 검증이 하나라도 어긋나면 파일을 쓰지 않는다
  - v83이 인게임과 더 가깝지만 텍스트가 영문이고 일부 4차 스킬 masterLevel이 10이라 수치만 쓴다
  - v77 설명 속 숫자가 v83 수치와 다르면 `DESC_FIX`로 고친다 (현재 콤보 템페스트 타수만)
- API에 레벨별 문장(detail)이 없어 `AUTHORED`에 전부 직접 작성. 형식은 출시 직전 KMS 툴팁 정리글을 따랐고 숫자는 API 값(출처는 스크립트 상단 주석)
- 풀 스윙·오버 스윙은 수치가 "(hidden) … - 더블/트리플 스윙" 숨김 스킬에 있다 → 숨김 스킬은 빼고 `ds*`/`ts*` 키로 합친다
- 메이플랜드가 v83에서 조정한 수치는 `LEVEL_FIX`로 덮어쓴다 (현재 2개)
  - 하이 디펜스: 감소율 5 + 0.5×레벨 %, 마스터 20%
  - 콤보 크리티컬: 중첩당 데미지 `ceil(레벨/3)`%, 확률 `max(1, floor(레벨/4))`%, 마스터 7%/5%. **12·16·17·20레벨만 인게임 확인, 나머지는 추정** — 확인되면 교체할 것
- 하이 디펜스·콤보 배리어의 `x`(945→800 등)는 `SkillToolTipPostfix`가 아킬레스와 같은 `(1000-x)/10`으로 변환
- **SkillToolTipPostfix.tsx**: 새 특수 스킬 추가 또는 후처리 로직 수정
- **JobSelector.tsx**: 패치 노트/변경 이력 (파일 상단 `PATCH_NOTES` 배열에 문자열 추가)
- **useSkillBranch.ts**: 스킬 레벨 증감 로직, 활성화 검증
- **SkillBranch.tsx**: 브랜치 헤더/접기, 스킬 목록 렌더링
- **SkillRow.tsx**: 스킬 1행 UI, 버튼 동작
- **useSkillTree.ts**: 포인트 계산 공식 변경 시
- **constants/skillPoints.ts**: 게임 상수값 변경 시

### 배틀메이지 데이터 (레지스탕스)
- maplestory.io에 해당 버전(빅뱅 이전, 마력 기반)이 없어 다른 경로로 만들었다
- 수치·스킬명·설명·마스터레벨·선행스킬의 **단일 출처는 `scripts/data/battlemage-mapleland.txt`**.
  수치를 고칠 일이 있으면 JSON이 아니라 이 텍스트를 고치고 스크립트를 다시 돌릴 것
- 메이플랜드는 원작 KMST 스펙을 조정해 배틀메이지를 추가했다. `battlemage-mapleland.txt`는
  KMST 원문(`battlemage-t12137.txt`, 참고용 보존본)에 인게임 수치를 덮어쓴 것이고,
  스킬마다 `# 출처: 메이플랜드 인게임` / `# 출처: KMST T1.2.137 (…미확보)` 주석으로 어느 값인지 표시한다
  - 인게임 반영 스킬은 대부분 수치만 교체(설명·문구·선행스킬·재사용대기시간은 KMST 원문).
    블루 오라·슈퍼바디·컨버전은 설명·레벨 문구까지 인게임 문구로 교체
  - 인게임 미확보(KMST 값 유지): 스탠스·어드밴스드 다크/옐로우 오라·싸이클론·다크 제네시스·쉘터
- 레벨 줄이 `,`로 끝나면 공백으로, `\`로 끝나면 `\n`으로 다음 줄과 이어진다.
  툴팁 상세 수치 div는 `whitespace-pre-line`이라 `\n`이 실제 줄바꿈으로 보임 (현재 슈퍼바디만 사용)
- 스킬 ID·아이콘만 인벤에서 가져옴 → `node scripts/gen-battlemage.mjs` (아이콘은 `tmp/icons`에 캐시)
- 생성 시 detail 템플릿으로 원문 문장을 재조립해 글자 단위 대조. 어긋나면 파일을 쓰지 않고 종료
- 출처는 원본 텍스트 파일 상단 주석에만 기록. UI 표기는 넣지 않기로 함(게임 수치 데이터라 불필요하다는 판단)

## 주의사항 / 함정

- 스킬 아이콘은 **Base64로 JSON에 내장** — 파일 크기가 큼
- 레벨 속성 키 작명 제약 2가지: `SkillToolTip`의 `#key` 치환에 단어 경계가 없어 **키가 서로의 접두사면 안 됨**
  (`#dark`가 `#darkTime`을 갉아먹음). `mastery` 키는 툴팁이 자동으로 `값*5+10`을 적용함
- `ILevelProperties`는 `hs` 외 동적 키 — 인덱스 시그니처 `[key: string]: string`으로 정의
- Vite `base: '/'` + BrowserRouter basename 없음 — 도메인 변경(`skill.mapleland.st`) 시 둘 다 루트로 맞춰야 함 (불일치 시 자산 404 → 흰 화면)
- `isShiftPressed` 상태와 `e.shiftKey` 두 가지 방식 혼재 (useState는 버튼 색상용, 이벤트는 실제 로직용)
- `App.tsx`에 고정 최소 너비를 넣지 말 것 — 768~1500px(개발자 도구 도킹, 태블릿, 폰 가로 모드)에서 오른쪽이 잘린다. 스킬 브랜치는 모바일 세로 / `md` 2열 / `xl` 4열이고 `#root` 최대 폭 1564px(콘텐츠 1500 + 패딩)로 캡처 폭을 유지한다
- `index.css`의 `button {}` 기본 스타일(배경/패딩/라운드)이 전역 적용됨 — 버튼 형태를 커스텀할 땐 `bg-transparent border-0 p-0 rounded-none` 등으로 명시적 초기화 필요 (`SkillBranch` 헤더 참고)
- `isBranchActivated()`: `usedSkillPoints - totalInvestedPoints` 계산 — 현재 브랜치 투자분 제외
- 툴팁: `ReactDOM.createPortal`로 `document.body`에 렌더링 (fixed 포지셔닝)
- `scripts/prepare-deploy.js`는 구 GitHub Pages 서브패스 배포용 잔재 — 현재 배포 경로에서 사용하지 않음

## 남은 개선 가능 영역

### 정리 필요
1. `public/vite.svg` 미사용 에셋
2. `@/*` tsconfig 경로 별칭 미활용 (모든 import가 상대 경로)

### 구조 개선
3. **Prop drilling** (8개+ props): Context 또는 커스텀 훅으로 개선 가능
4. **패치 이력 하드코딩**: `JobSelector.tsx`의 `PATCH_NOTES` 배열에 문자열 직접 입력 (별도 데이터 파일 분리 여지)

## 테스트

- 테스트 없음 (유닛, 통합, E2E 모두 미설정)
- 테스트 프레임워크 미설치
- 검증은 `npx tsc -b`, `npm run lint`, `npm run build` (빠른 시작 참고)
