# 케셰브 학생 실행 설명서

작성일: 2026-12-23. 기준: 시작 틀 0.2.22. 확인하지 않은 항목은 "미확인"으로 적습니다.

## 1. 필요 프로그램

| 프로그램 | 버전 | 비고 |
|---|---|---|
| Windows PowerShell | 버전 미확인 | 실행 명령에 사용 |
| Node.js | 24.19.0 권장, 22~24 허용 | v24.19.0으로 서버 시작 확인(2026-12-22) |
| Git | 버전 미확인 | 저장소 받기·커밋 |
| PC 브라우저 | 버전 미확인 | 앱 화면 |

외부 npm 패키지를 설치할 필요가 없습니다(`npm install` 불필요).

### Node.js를 설치하지 않고 ZIP으로 쓰는 경우

공식 v24.19.0 Windows ZIP을 풀고, 그 PowerShell 창에서만 PATH를 앞에 추가합니다. `<푼 폴더>`는 실제 경로로 바꿉니다.

```powershell
$env:Path = "<푼 폴더>\node-v24.19.0-win-x64;" + $env:Path
node --version
```

`v24.19.0`이 보여야 합니다. 창을 새로 열면 다시 설정합니다.

## 2. 폴더 구조

```text
keshev/                      Git 최상위(프로젝트 폴더)
├─ README.md                 학생 문서(개요)
├─ .gitignore                .env, 키, 인증서, native.json 제외
└─ on-client/                앱 폴더(실행 위치)
   ├─ package.json
   ├─ .env.example           비밀 없는 설정 견본
   ├─ tools/start-alekov.ps1 실행 도구
   ├─ src/server.mjs         로컬 앱 서버(제공)
   ├─ public/                화면 틀(제공)
   ├─ student/extension.mjs  학생 구현
   ├─ student/engine-adapter.mjs  SDP 어댑터(제공)
   └─ docs/STUDENT_RUNBOOK.md     이 문서
```

## 3. 설치

```powershell
git clone https://github.com/kesv95/keshev.git
cd keshev
git rev-parse --show-toplevel
```

마지막 명령은 `keshev` 폴더를 가리켜야 합니다. 더 위의 폴더가 나오면 상위 Git 저장소를 잡은 것이므로 커밋하지 않습니다.

## 4. 실행

1. PowerShell을 **`keshev\on-client` 폴더**에서 엽니다(파일 탐색기 주소 표시줄에 `powershell` 입력).
2. 실행합니다.

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\tools\start-alekov.ps1
```

`-ExecutionPolicy Bypass`는 이번 실행에만 적용되며 PC 설정을 바꾸지 않습니다.

3. 정상 시작 신호:
   - `계정 연결 준비가 끝났습니다. ...`
   - `케셰브가 켜졌습니다. 브라우저에서 http://127.0.0.1:5189/ 을 여세요.`
   - `서버가 응답한 것만 확인했습니다. AI 연결 상태는 화면에서 따로 확인해 주세요.`
4. 브라우저에서 `http://127.0.0.1:5189/`를 엽니다. `보호 현황`, `업무 앱`, `보안 기록` 화면이 있습니다.

`npm start`도 서버를 켜지만 계정 연결 준비를 하지 않아 AI 연결에서 `NATIVE_HOST_DISABLED`가 납니다. `npm run demo`는 예제 자료이며 실제 연결이 아닙니다. `npm run check`는 `student/extension.mjs`의 문법만 검사합니다.

### 옵션

| 옵션·환경 변수 | 뜻 |
|---|---|
| `-Port 5190` | 다른 포트로 실행 |
| `-Background` | 창 없이 실행 |
| `-Demo` | 예제 모드 |
| `-NoNativeHost` | 계정 연결 준비 없이 실행 |
| `ON_PROJECT_DIRECTORY` | 패키지 조회 대상 폴더(절대 경로) |
| `ON_APPROVED_PUBLIC_PACKAGES` | 외부 조회를 허용한 공개 패키지 목록(JSON 배열) |

서버는 `.env` 파일을 자동으로 읽지 않습니다. `.env.example`은 설정 이름을 보여 주는 견본입니다. 실행 도구는 `ON_AI_`로 시작하는 변수와 토큰·비밀번호처럼 보이는 환경 변수를 서버에 넘기지 않습니다.

## 5. 종료와 재실행

- 종료: 실행한 PowerShell 창에서 `Ctrl+C`. 브라우저에서 주소가 더 열리지 않으면 종료된 것입니다.
- `-Background`로 실행한 경우: 안내된 프로세스 번호의 `node`를 작업 관리자에서 종료합니다.
- 재실행: `on-client` 폴더에서 4장의 명령을 다시 실행하고 브라우저를 새로고침합니다.

## 6. 계정·AI 연결(선택)

운영자가 계정과 권한을 준비한 경우에만 됩니다. 주소나 키를 직접 입력하지 않습니다.

1. `계정 연결 시작` → `계정 확인 페이지 열기` → ALEPH에서 6자리 확인 번호로 승인 → `로그인 확인 완료`
2. `AI 연결 시작` → `승인 페이지 열기` → 승인 → `승인했으며 연결 확인` (응답이 늦으면 `상태 다시 확인`)
3. `현재 API 연결 점검`
4. 사건 설명은 `보안 기록`의 `AI 설명 요청`으로 따로 요청합니다. 연결 점검 성공은 설명 성공이 아닙니다.

## 7. 구성도와 데이터 흐름

```text
[브라우저] public/app.js ── 화면 자료 ──> student/extension.mjs (DOM만 만듦, 직접 요청 없음)
    │  HTTP 127.0.0.1
    ▼
[로컬 앱 서버] src/server.mjs
    ├─ /api/me /api/apps /api/events /api/devices /api/sessions, POST /api/access
    │      └─> src/engine.mjs ─> (SDP 설정이 있을 때) src/engine/sdp-host.mjs ─> 접근 제어·XDR 시스템
    ├─ /api/native-login/*, /api/ai/check, /api/ai/explain
    │      └─> src/connection/, src/ai/service.mjs ─> vendor/clco-http.mjs ─> AI 게이트(CLCO)
    ├─ /api/actions/*
    │      └─> src/actions/service.mjs (별도 조치 설정이 있을 때만)
    ├─ /api/vulnerabilities
    │      └─> src/vulnerabilities/project-scan.mjs ─> osv.mjs ─> https://api.osv.dev/v1/querybatch
    └─ /api/diagnostics  (비밀 값 없는 점검 정보)
```

## 8. 구현한 함수와 제공 코드의 경계

| 함수 | 받는 자료(제공 코드가 전달) | 학생 코드가 하는 일 | 하지 않는 일 |
|---|---|---|---|
| `renderIdentity` | me, devices, sessions | 사용자·기기·세션 표시 | 조회 요청 |
| `renderDecision` | 접속 판정 | 판정·이유·시각, 실패 구분 | 정책 변경 |
| `renderEvents` | 기록 배열 | 정렬, 필터, 상세, 미지원 조치 안내 | 원본 수정, 조치 요청 |
| `renderStatus` | 기기, 세션, 알림, 진단 | 상태 구분, 6개 진단 항목 복사 | 자동 재요청 |
| `renderAiConnection` | 점검 결과 | 상태·오류 원인 안내 | 키 입력·저장 |
| `renderExplanation` | 기록, AI 설명 | 근거 ID 대조, 불일치 거부 | 근거 생성, 조치 실행 |
| `renderAction` | 조치 상태 | ACK와 효과 확인 구분 | 버튼·POST·확인 티켓 |
| `renderVulnerabilities` | 조회 결과 | 버전·OSV 결과·부분 실패 표시 | 직접 외부 조회 |

## 9. 장애 상황, 확인 방법, 복구 방법

| 상황·메시지 | 확인 방법 | 복구 방법 | 화면 처리 |
|---|---|---|---|
| `지금 Node.js 는 vXX 입니다` | `node --version` | 24.19.0 사용(1장) | 실행 도구가 중단 |
| `포트 5189 를 다른 프로그램이 쓰고 있습니다` | 실행 창 메시지 | `-Port 5190` | 실행 도구가 중단 |
| `.ps1` 실행이 차단됨 | PowerShell 오류 문구 | 4장의 `-ExecutionPolicy Bypass` 명령 사용 | 해당 없음 |
| 「연결 없음」, `ENGINE_NOT_CONNECTED` | 도움정보의 engine.code | 기본 실행에서는 정상. SDP 연결은 담당자 안내 시에만 | 실패를 빈 목록으로 표시하지 않음 |
| 접속 요청 실패 | `요청 실패: ...` 문구 | 앱 버튼으로 다시 요청 | 거부(deny)와 구분 |
| 조회 `TIMEOUT` | `시간 초과` 문구 | `다시 불러오기`를 직접 누름 | 자동 재요청 없음 |
| `CONTRACT_MISMATCH` | 확인 불가 문구 | 시작 틀 버전 확인 후 담당자 문의 | 이전 목록을 지움 |
| `NATIVE_HOST_DISABLED` | 켠 방법 확인 | `npm start`가 아닌 실행 도구로 재실행 | AI 연결 오류 표시 |
| `ON_AI_LOGIN_REQUIRED` | AI 연결 칸 | 6장 1번부터 진행 | 인증 안내 |
| `ON_AI_PROVISIONING_PENDING` | AI 연결 칸 | 담당자에게 권한 확인 요청 | 권한 준비 중 안내 |
| `ON_AI_INVALID_OUTPUT` / 근거 불일치 | 설명 칸의 코드 | 기록을 확인하고 필요하면 직접 다시 요청 | 설명을 사용하지 않음 |
| 조치 결과 `unknown` | 조치 상태 칸 | `원천 결과만 재조회`. 다시 실행하지 않음 | 성공·효과 없음으로 판단하지 않음 |
| 패키지 조회 `not_configured` / `not_checked` | 패키지 칸의 상태 | 조회 대상·허용 목록은 담당자가 준비 | 취약점 유무 판단 불가 |

## 10. 확인한 범위

| 확인 방법 | 대상 | 결과 |
|---|---|---|
| 실제 앱 실행 (2026-12-22, 13단계 시작 시점) | 서버 시작, 메뉴 전환, 키보드 이동 | 동작함. 계정·기기·세션·AI는 연결 어댑터가 없어 사용할 수 없었음 |
| 모의 입력 점검 (AI 코딩 도구, 앱 밖 DOM·브라우저) | 학생 함수의 상태별 표시 | 점검한 입력에서 예상대로 표시 |
| ALEPH 공식 AI 코드 판정 (코드 읽기, 실행 아님) | 13~20단계 | 통과 |

## 11. 미확인

- 새 폴더에서 이 설명서만 보고 설치·실행하는 과정
- 14~20단계 학생 화면을 실제 앱에서 조작한 결과
- 실제 SDP·XDR 연결, AI 계정 연결과 사건 설명, 실제 조치 처리, 실제 OSV 조회
- Windows 외 운영체제, 모바일 브라우저

## 12. 비밀 값 관리

키·토큰·비밀번호·인증서·`native.json`은 문서, 코드, 커밋, 화면 캡처에 넣지 않습니다. 실수로 커밋했다면 바로 담당자에게 알리고 교체를 요청합니다.
