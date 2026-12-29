# 한국 DART 전자공시 (korean-dart-mcp wrap)

[chrisryugj/korean-dart-mcp](https://github.com/chrisryugj/korean-dart-mcp)(MIT, Chris Ryu)의 npm 패키지 [`korean-dart-mcp@0.10.11`](https://www.npmjs.com/package/korean-dart-mcp)를 코드 수정 없이 감싼 공개 Cursor/Agent 플러그인입니다. OpenDART 인증키로 DART 공시 검색·원문, 기업 개황, 재무제표, 임원 보수, 지분·최대주주, 주요사항보고서 등을 조회합니다.

이 플러그인은 금융감독원·OpenDART와 제휴하거나 그들이 보증한 것이 아닙니다. 데이터 출처는 금융감독원 [OpenDART](https://opendart.fss.or.kr)입니다.

원 패키지의 저작권과 라이선스 전문은 [NOTICE](NOTICE)에 있습니다. 이 저장소의 포장(매니페스트, 스킬, 스크립트)은 [LICENSE](LICENSE)의 MIT © Vescape를 따릅니다.

## 무엇이 들어 있나

| 파일 | 역할 |
| --- | --- |
| `plugin.json` | Agent Plugin 매니페스트([schema](https://agent-plugins.org/schemas/1.0.0/plugin.schema.json)) |
| `.cursor-plugin/plugin.json` | Cursor 매니페스트, `DART_API_KEY` 변수 선언 |
| `mcp.json` | `npx -y korean-dart-mcp@0.10.11`을 stdio로 실행, `DART_API_KEY`만 넘김 |
| `skills/korean-dart/SKILL.md` | 언제 어떤 도구를 쓰는지, `resolve_corp_code` 먼저 |

이 저장소에는 업스트림 코드를 복사하지 않습니다. 설치하면 클라이언트가 npm에서 고정 버전을 받아 실행합니다.

## 설치

1. Cursor 대시보드에서 **Plugins**로 이동합니다.
2. 팀 마켓플레이스에서 GitHub URL로 이 저장소를 가져옵니다. `https://github.com/vescape-ai/korean-dart-plugin`
3. **Plugins → Configure**에서 `DART_API_KEY`를 입력합니다.

### Claude Code

```text
/plugin marketplace add vescape-ai/korean-dart-plugin
/plugin install korean-dart@korean-dart-plugin
```

```bash
claude plugin marketplace add vescape-ai/korean-dart-plugin
claude plugin install korean-dart@korean-dart-plugin
```

플러그인을 활성화하면 Claude Code가 `DART_API_KEY` 입력을 요청하며, 값은 `sensitive: true`로 자격 증명 저장소(키체인)에 저장됩니다.

### Codex CLI

```bash
codex plugin marketplace add vescape-ai/korean-dart-plugin
codex plugin add korean-dart@korean-dart-plugin
```

Codex CLI 안에서 `/plugins`로 설치할 수도 있으며, 설치 후 새 세션을 시작합니다.

> **Codex CLI 제한 사항:** 루트 `mcp.json`의 `${DART_API_KEY}`가 Codex에서 치환되지 않아 실제 OpenDART 호출 시 인증키 오류가 납니다. MCP 도구까지 쓰려면 저장소 클론 없이 본인 셸에 `DART_API_KEY`를 설정한 뒤 `~/.codex/config.toml`에 별도 이름으로 등록하세요.
>
> ```toml
> [mcp_servers.korean-dart-local]
> command = "npx"
> args = ["-y", "korean-dart-mcp@0.10.11"]
> env_vars = ["DART_API_KEY"]
> ```

## 인증키

기본값이나 공용 키는 없습니다. 쓰는 쪽(개인 또는 팀 관리자)이 직접 발급한 키를 넣습니다.

1. [OpenDART](https://opendart.fss.or.kr)에 회원가입합니다.
2. **인증키 신청·관리**에서 인증키(40자)를 무료로 발급받습니다.
3. 그 값을 플러그인 변수 `DART_API_KEY`에만 넣습니다. 호출량은 이 키의 일일 한도에 잡힙니다.

이 저장소에는 키, 기본값, `.env` 파일이 없습니다. `mcp.json`은 `${DART_API_KEY}`만 넘깁니다.

## 요구 사항

- **Node.js 20.19 이상**(업스트림 `engines`). `npx`가 PATH에 있어야 합니다.
- **네이티브 의존성이 있습니다.** `better-sqlite3`(회사 코드 색인), `kordoc`이 끌어오는 `onnxruntime-node`·`sharp`, `pdfjs-dist`의 `@napi-rs/canvas`. 보통 linux/macOS/Windows용 미리 빌드된 바이너리를 받지만, 맞는 바이너리가 없는 환경에서는 빌드 도구(python, C++ 컴파일러)가 필요할 수 있습니다.
- **첫 실행이 느립니다.** npm 캐시가 비어 있으면 약 750MB(대부분 `onnxruntime-node`)를 받습니다. 측정해 보니 linux x64에서 약 10초, 캐시가 있으면 1초 안쪽이었습니다. 느린 회선에서는 첫 연결이 시간 초과될 수 있으니 한 번 더 연결해 보세요.
- 업스트림은 회사 코드 색인을 `~/.korean-dart-mcp/`(SQLite)에 캐시합니다.
- `0.10.11`은 최상위 패키지만 고정합니다. 하위 의존성은 업스트림의 `^` 범위 안에서 설치 시점 최신으로 풀립니다.

## 도구 (18개)

`initialize`와 `tools/list`로 확인한 목록입니다(가짜 키, 실제 DART 호출 없음).

| 도구 | 용도 |
| --- | --- |
| `resolve_corp_code` | 회사명·종목코드 → `corp_code` |
| `search_disclosures` | 공시 검색(기본·프리셋·전체 기간) |
| `get_company` | 기업 개황 |
| `get_financials` | 재무정보(주요계정 또는 전체 재무제표) |
| `download_document` | 공시 원문(마크다운·XML·텍스트) |
| `get_xbrl` | XBRL 재무제표 |
| `get_periodic_report` | 사업보고서 세부 섹션 29종 |
| `get_shareholders` | 최대주주·변동·소액주주·주식총수 |
| `get_executive_compensation` | 임원 보수 6개 섹션 |
| `get_major_holdings` | 대량보유(5%)·임원·주요주주 소유 |
| `get_corporate_event` | 주요사항보고서 36종, 타임라인 |
| `insider_signal` | 임원·주요주주 거래 클러스터 |
| `disclosure_anomaly` | 회계·거버넌스 이상 징후 점수 |
| `buffett_quality_snapshot` | 퀄리티 체크리스트·회사 비교 |
| `get_attachments` | 공시 첨부파일 목록·마크다운 추출 |
| `get_securities_filing` | 증권신고서 주요정보 6종 |
| `get_financial_indicators` | 주요 재무지표 |
| `dart_raw` | OpenDART 임의 엔드포인트 패스스루 |

모두 조회 도구입니다. `download_document`, `get_xbrl`(`format=raw`), `get_attachments`는 파일을 내려받아 로컬에 풀 수 있습니다.

## 고정 버전 바꾸기

1. 업스트림 [변경 내역](https://github.com/chrisryugj/korean-dart-mcp)과 `npm view korean-dart-mcp versions`로 새 버전을 확인합니다.
2. `scripts/validate-plugin.mjs`의 `UPSTREAM_VERSION`, `mcp.json`의 `args`, `plugin.json`과 `.cursor-plugin/plugin.json`의 `description`, 이 README, `skills/korean-dart/SKILL.md`, `NOTICE`의 버전을 함께 바꿉니다. 테스트가 이 값들이 서로 맞는지 봅니다.
3. 도구 수가 바뀌었으면 `scripts/mcp-handshake.mjs`의 `EXPECTED_TOOL_COUNT`와 위 도구 표를 고칩니다.
4. 업스트림 LICENSE가 바뀌었으면 `NOTICE`를 다시 맞춥니다.
5. `plugin.json`과 `.cursor-plugin/plugin.json`의 `version`을 올리고 PR을 엽니다.

## 주간 자동 갱신 (초안 PR)

`.github/workflows/upstream-sync.yml`이 매주 월요일 09:32(KST)에, 그리고 수동 실행(`workflow_dispatch`)으로 원본(npm `korean-dart-mcp`)을 확인합니다. 바뀌었으면 `upstream-sync/auto` 브랜치로 **초안 PR 하나**를 열거나 갱신하고, 가짜 키·목 데이터로 돌린 검증 결과를 PR 본문에 붙입니다. 자동으로 병합하지 않습니다.

- 감지: npm 레지스트리 latest와 `mcp.json`에 고정된 버전을 비교합니다. 바뀌면 고정 버전 문자열(`mcp.json`, `NOTICE`, README, SKILL, 매니페스트 설명, `validate-plugin.mjs`)을 새 버전으로 바꾸고, `npm run handshake`(가짜 키로 `tools/list`)까지 검증합니다. 도구 개수가 바뀌면 handshake가 ❌로 알려 줍니다.
- 수동 실행에서 `force`를 켜면 변화가 없어도 검증만 돌립니다(PR은 변경이 있을 때만 생깁니다).
- 기본 토큰(`GITHUB_TOKEN`)으로 만든 PR은 다른 워크플로를 깨우지 않아 검증을 같은 워크플로 안에서 돌립니다. 이 PR에서 CI까지 돌리려면 저장소 시크릿 `UPSTREAM_SYNC_TOKEN`(PAT)을 넣습니다.

## 개발

```bash
npm ci
npm test
npm run validate
npm run handshake
```

`npm test`는 매니페스트 스키마, 버전 일치, NOTICE, 키처럼 보이는 문자열이 없는지 확인합니다. `npm run validate`는 [plugin schema](https://agent-plugins.org/schemas/1.0.0/plugin.schema.json)와 [mcp schema](https://agent-plugins.org/schemas/1.0.0/mcp.schema.json)로 `plugin.json`과 `mcp.json`을 검사합니다. `npm run handshake`는 `mcp.json`의 명령을 가짜 키(`fake-test-key`)로 띄워 `initialize`와 `tools/list`가 18개 도구를 돌려주는지 봅니다. 실제 키는 쓰지 않습니다.
