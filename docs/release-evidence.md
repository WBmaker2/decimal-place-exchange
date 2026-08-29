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

- [ ] **교과 검수(사람)**: docs/content-review.md 체크리스트 승인 전까지 미션 reviewStatus는 pending으로 유지된다. 이 상태로도 앱은 동작하지만, 승인 기록이 채워지면 `src/content/missions.ts`를 `approved`로 갱신한다.
- [ ] **HVC 관리자 등록과 정적 갤러리 동기화**: 공개 앱 확인(위)이 끝났으므로 HVC 관리자 화면에서 별도로 등록한다. 등록 URL: https://wbmaker2.github.io/decimal-place-exchange/
- [ ] vibehong.shop 확인 링크는 HVC 등록 후 제공된다: https://www.vibehong.shop/

## 재배포 방법

main에 푸시하면 `deploy-pages.yml`이 자동으로 빌드·배포한다. 수동 배포는 Actions의 "Deploy to GitHub Pages"에서 workflow_dispatch로 실행한다.
