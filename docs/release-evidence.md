# 출시 증거 기록 (release evidence)

배포는 사용자의 별도 출시 승인(2026-08-29 "승인") 후 진행되었다.

## 배포 정보

| 항목 | 값 |
|---|---|
| 저장소 | https://github.com/WBmaker2/decimal-place-exchange (public) |
| 브랜치 | main |
| 배포 방식 | GitHub Actions `deploy-pages.yml` (Pages build_type=workflow) |
| 배포 URL | https://wbmaker2.github.io/decimal-place-exchange/ |
| 배포일 | 2026-08-29 |
| 배포 커밋 | `cc5cb47` fix: remove empty object pattern in boundary test |
| Deploy 워크플로 | run 33226189650 — **success** |

## 로컬 검증 (배포 전)

`npm run verify` 종료 코드 0:

- lint 오류 0건, typecheck 오류 0건
- 단위·컴포넌트·경계 테스트 156개 통과 (13개 파일)
- axe serious/critical 0건 (6개 화면 상태)
- TS·TSX·CSS 500줄 이상 0개
- 프로덕션 빌드 base `/decimal-place-exchange/` 확인
- E2E 9개 시나리오 통과
- `git diff --check` 출력 없음

## 공개 앱 확인 (배포 후, scripts/verify-live.mjs)

375×812 뷰포트에서 라이브 URL로 여섯 미션 실제 완주:

- 제목 "소수 자리 교환소", favicon 참조 정상
- HTML 참조 자산이 모두 `/decimal-place-exchange/` 하위 경로에서 로드
- 콘솔 오류 0건, 페이지 오류 0건, 실패 요청 0건
- 7단계 모두에서 가로 넘침 0px
- 교환 기록 화면에 미션별 행 6개 도달

## 남은 단계

- [x] **교과 검수**: 2026-08-29 프로젝트 소유자(WBmaker2) 승인. 여섯 미션 `reviewStatus`는 `approved`(docs/content-review.md 참조).
- [x] **HVC 관리자 등록과 정적 갤러리 동기화**(2026-08-29): HVC 관리자 작업실에서 앱 등록(태그: 수학·소수·자릿값, 과목 수학, 학년 초등 3~4학년) 후 `수정 사항 동기화` 실행. 동기화 워크플로 run 33227878240 성공 — 정적 스냅샷 110개 앱으로 갱신·커밋(`21a3d28`)·운영 배포·앱 수 일치까지 확인.
- [x] **vibehong.shop 반영 확인**: 홈 화면과 앱 상세 페이지(https://www.vibehong.shop/apps/decimal-place-exchange-04f330d5-4f20-462f-b500-f003d872865c, HTTP 200)에 노출, sitemap 포함.
- [x] **갤러리 썸네일 등록**(2026-08-29): 앱에 `og:image`와 고정 썸네일 자산(`public/thumbnail.webp`, 커밋 `4d82ef2`)을 추가한 뒤, HVC 관리자 작업실에서 썸네일 URL로 등록하고 동기화(run 33228561080 성공). 운영 썸네일 https://www.vibehong.shop/app-thumbnails/04f330d5-4f20-462f-b500-f003d872865c.webp (HTTP 200, image/webp) — 홈·상세 페이지 카드에서 노출 확인.

## 재배포 방법

main에 푸시하면 `deploy-pages.yml`이 자동으로 빌드·배포한다. 수동 배포는 Actions의 "Deploy to GitHub Pages"에서 workflow_dispatch로 실행한다.
