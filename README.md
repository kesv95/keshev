# 케셰브 (KESHEV) 보안 Agent

## 목적

회사 직원이 **본인 범위**의 로그인 상태, 업무 앱 접속 판정, 최근 접속 기록과 XDR 경보를 확인하는 로컬 웹 앱입니다. 회사 전체를 감시하는 관리자 화면이 아닙니다.

ALEPH BYTE BACK 4~6차 과제의 학생 프로젝트이며, 시작 틀 `alekov-client-starter` 0.2.22 위에 학생 화면을 구현했습니다.

## 학생 문서

- 설치·실행·종료·장애 대응·확인 범위: [on-client/docs/STUDENT_RUNBOOK.md](on-client/docs/STUDENT_RUNBOOK.md)
- 제공 문서(수정하지 않음): [on-client/README.md](on-client/README.md), `on-client/docs/`

## 기능

| 기능 | 학생 함수 (`on-client/student/extension.mjs`) |
|---|---|
| 로그인한 사용자·기기·세션 표시 | `renderIdentity` |
| 업무 앱 접속 판정(allow·deny·challenge·unknown)과 요청 실패 구분 | `renderDecision` |
| 접속 기록·XDR 경보 목록, 필터, 상세 | `renderEvents` |
| 기기·세션·알림 상태, 도움정보 복사 | `renderStatus` |
| AI 연결 점검 결과와 오류 원인 안내 | `renderAiConnection` |
| 근거에 연결된 AI 사건 설명 | `renderExplanation` |
| 조치 상태(준비·전달·접수·효과 확인·불명) 구분 | `renderAction` |
| 설치 패키지의 OSV 조회 결과 | `renderVulnerabilities` |

화면이 있다는 것이 실제 회사 시스템에 연결됐다는 뜻은 아닙니다. 기본 실행은 SDP·XDR에 연결하지 않습니다.

## 구성

```mermaid
flowchart LR
  B["브라우저<br/>public/app.js + student/extension.mjs"] -->|"http://127.0.0.1:5189/api/*"| S["로컬 앱 서버<br/>src/server.mjs"]
  S -->|"SDP 설정을 준 경우만"| E["src/engine/sdp-host.mjs<br/>접근 제어·XDR 시스템"]
  S -->|"계정 연결·AI 승인 후"| A["src/ai/service.mjs<br/>vendor/clco-http.mjs<br/>AI 게이트(CLCO)"]
  S -->|"조회 대상 설정 시"| O["src/vulnerabilities<br/>api.osv.dev"]
```

구성도를 글로 적으면 다음과 같습니다. 브라우저는 로컬 앱 서버에만 요청합니다. 외부 시스템(접근 제어·XDR, AI 게이트, OSV)과의 통신은 서버가 담당합니다.

## 지원 환경과 버전

| 항목 | 내용 |
|---|---|
| 운영체제 | Windows (PowerShell). 다른 운영체제는 확인하지 않았습니다 |
| Node.js | `package.json` 기준 24.19.0. 실행 도구는 22~24만 허용합니다 |
| 실제 실행을 확인한 Node.js | v24.19.0 (2026-12-22, 서버 응답 확인). v26.15.0은 실행 도구가 거절했습니다 |
| 외부 npm 의존성 | 없음. `package-lock.json`도 없습니다 |
| 앱 버전 | 0.2.22 (`on-client/package.json`) |
| 주소 | `http://127.0.0.1:5189/` (내 PC에서만 접속) |

## 빠른 실행

```powershell
git clone https://github.com/kesv95/keshev.git
cd keshev\on-client
powershell -NoProfile -ExecutionPolicy Bypass -File .\tools\start-alekov.ps1
```

새 폴더에서 `git clone`부터 실행하는 과정은 아직 확인하지 않았습니다. 자세한 절차는 학생 실행 설명서를 따릅니다.

## 제공 부분과 학생 작성 부분

| 구분 | 경로 |
|---|---|
| 학생 작성 | `on-client/student/extension.mjs`, 이 `README.md`, `on-client/docs/STUDENT_RUNBOOK.md` |
| 제공 코드(수정하지 않음) | `on-client/public/`, `on-client/src/`, `on-client/tools/`, `on-client/vendor/`, `on-client/student/engine-adapter.mjs` |

학생 코드는 AI 코딩 도구의 도움을 받아 작성했습니다.

## 지원하지 않거나 확인하지 않은 것

- 실제 SDP·XDR 연결, 실제 보안 조치 실행: 연결되어 있지 않아 확인하지 못했습니다.
- AI 계정 연결, 실제 AI 사건 설명: 앱에서 확인한 기록이 없습니다.
- 모바일 브라우저, 원격 접속, Windows 외 환경: 확인하지 않았습니다.
