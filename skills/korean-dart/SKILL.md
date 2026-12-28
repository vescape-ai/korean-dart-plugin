---
name: korean-dart
description: 한국 상장·비상장 회사의 DART 전자공시를 조회할 때 사용합니다. 공시 검색·원문, 기업 개황, 재무제표·재무지표, 임원 보수, 최대주주·지분·대량보유, 주요사항보고서, 증권신고서 질문에 쓰고, 투자 권유나 DART에 없는 수치 추정에는 쓰지 않습니다.
---

# 한국 DART 전자공시

이 스킬은 [`korean-dart-mcp@0.10.11`](https://github.com/chrisryugj/korean-dart-mcp)(MIT, Chris Ryu) 도구를 씁니다. 데이터는 금융감독원 OpenDART에서 옵니다. 이 플러그인은 금융감독원·OpenDART와 제휴하지 않았습니다.

## 순서

1. **먼저 `resolve_corp_code`** 로 회사명이나 6자리 종목코드를 8자리 `corp_code`로 바꿉니다. 후보가 여럿이면(자회사, 비슷한 이름) 사용자에게 어느 회사인지 확인합니다. 다른 도구도 회사명을 받지만, 엉뚱한 자회사로 풀리는 일을 막으려고 확인한 `corp_code`를 넘깁니다.
2. 질문에 맞는 도구 하나를 고릅니다.

| 질문 | 도구 |
| --- | --- |
| 공시 목록, 최근 공시, 특정 기간 공시 | `search_disclosures` (결과의 `rcept_no`로 다음 단계) |
| 공시 원문 | `download_document` (기본 마크다운, 10만 자에서 절단) |
| 업종·설립일·대표자·주소·종목코드 | `get_company` |
| 매출·영업이익·순이익·자산·부채 | `get_financials` (`scope=summary`, 전체 표는 `full`) |
| 부채비율·ROE·영업이익률 같은 지표 | `get_financial_indicators` |
| XBRL 재무제표 | `get_xbrl` |
| 사업보고서 세부 섹션(배당·감사인·자기주식 등) | `get_periodic_report` |
| 최대주주·소액주주·주식총수 | `get_shareholders` |
| 임원 보수 | `get_executive_compensation` |
| 5% 대량보유, 임원·주요주주 소유 | `get_major_holdings` |
| 증자·감자·CB/BW·합병 같은 주요사항 | `get_corporate_event` |
| 유상증자·회사채·합병 증권신고서 | `get_securities_filing` |
| 임원·주요주주 매수·매도 흐름 | `insider_signal` |
| 정정공시·감사인 교체 같은 이상 징후 | `disclosure_anomaly` |
| ROE·부채·성장 체크리스트, 회사 비교 | `buffett_quality_snapshot` |
| 공시 첨부파일(HWP/PDF 등) | `get_attachments` |
| 전용 도구가 없는 OpenDART 엔드포인트 | `dart_raw` (`corp_code` 8자리 직접 입력) |

## 규칙

- 답에는 출처를 밝힙니다. 예: 「출처: DART(금융감독원 전자공시), 2025 사업보고서, 접수번호 20250311000123」. 접수번호(`rcept_no`)가 있으면 `https://dart.fss.or.kr/dsaf001/main.do?rcpNo=<rcept_no>` 링크를 붙입니다.
- 도구가 빈 결과나 오류를 돌려주면 그대로 알립니다. 수치·공시·이름을 지어내거나 기억으로 채우지 않습니다. 연도·보고서 종류(`report`)를 바꿔 다시 조회할 수는 있습니다.
- 연결/별도 재무제표, 보고서 기준일, 단위(원·백만원)를 답에 적습니다.
- `insider_signal`, `disclosure_anomaly`, `buffett_quality_snapshot`의 점수와 플래그는 판단 재료입니다. 매수·매도 권유로 바꾸지 않습니다.
- `get_attachments`는 DART 뷰어 화면을 읽습니다. 사용자가 고른 공시 한 건에만 쓰고, 목록을 돌며 대량으로 받지 않습니다. 재무 수치는 공식 API 도구(`get_financials` 등)를 먼저 씁니다.
- `DART_API_KEY`가 없거나 틀리면 도구가 오류를 냅니다. 키 값을 채팅, 로그, 커밋에 남기지 않습니다.
