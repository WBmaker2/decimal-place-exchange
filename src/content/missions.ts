import type { DecimalMission, ExchangeActionOption, MissionId } from "../domain/types";
import { validateContent } from "./validateContent";

export const MISSION_ORDER: readonly MissionId[] = [
  "decimal-tenths-01",
  "decimal-one-02",
  "decimal-hundredths-03",
  "decimal-compare-04",
  "decimal-zero-05",
  "decimal-mixed-06",
];

/** 화면에 보여 줄 미션 제목(어린이용). */
export const MISSION_TITLES: Readonly<Record<MissionId, string>> = {
  "decimal-tenths-01": "0.1 조각 관찰하고 값 쓰기",
  "decimal-one-02": "0.1 열 개를 1로 교환",
  "decimal-hundredths-03": "0.34 만들기",
  "decimal-compare-04": "0.7과 0.65 비교하기",
  "decimal-zero-05": "0.4와 0.40 같은 값 찾기",
  "decimal-mixed-06": "1.2, 1.02, 1.20 순서와 짝",
};

export const EXCHANGE_ACTIONS: readonly ExchangeActionOption[] = [
  { id: "exchange-tenths-to-ones", action: { from: "tenths", to: "ones", count: 10 } },
  { id: "exchange-hundredths-to-tenths", action: { from: "hundredths", to: "tenths", count: 10 } },
];

/**
 * 검수된 고정 미션 6개. 계획 문서(2026-08-28) §4.1 fixture를 따른다.
 * 2026-08-29 프로젝트 소유자 승인으로 reviewStatus를 approved로 갱신했다(docs/content-review.md).
 */
export const MISSIONS: readonly DecimalMission[] = [
  {
    id: "decimal-tenths-01",
    starterModels: [{ ones: 0, tenths: 7, hundredths: 0, hundredthsValue: 70 }],
    originalDisplays: ["0.7"],
    choices: [
      { id: "choice-0-7", display: "0.7", hundredthsValue: 70 },
      { id: "choice-0-70", display: "0.70", hundredthsValue: 70 },
      { id: "choice-0-07", display: "0.07", hundredthsValue: 7 },
      { id: "choice-7", display: "7", hundredthsValue: 700 },
    ],
    expectedValues: [70],
    acceptedActionIds: ["choice-0-7", "choice-0-70"],
    sourceNote: "계획 문서(2026-08-28) §4.1. 0.1 조각 일곱 개를 0.7로 읽는 표준 자리값 모형. 교사 검수 대기.",
    reviewStatus: "approved",
    misconceptionGuard: "0.07은 백분의 일 조각 7개이고, 0.7은 십분의 일 조각 7개예요. 자리 상자와 조각 개수를 다시 확인해 보세요.",
  },
  {
    id: "decimal-one-02",
    starterModels: [
      { ones: 0, tenths: 10, hundredths: 0, hundredthsValue: 100 },
      { ones: 1, tenths: 0, hundredths: 0, hundredthsValue: 100 },
    ],
    originalDisplays: ["0.1 × 10", "1"],
    choices: [
      { id: "choice-1", display: "1", hundredthsValue: 100 },
      { id: "choice-0-1", display: "0.1", hundredthsValue: 10 },
      { id: "choice-0-10", display: "0.10", hundredthsValue: 10 },
      { id: "choice-0-01", display: "0.01", hundredthsValue: 1 },
    ],
    expectedValues: [100, 100],
    acceptedActionIds: ["choice-1", "exchange-tenths-to-ones"],
    sourceNote: "계획 문서 §4.1. 0.1 열 개를 1 한 개로 교환하고 교환 전후 값 100이 보존됨을 확인한다. 교사 검수 대기.",
    reviewStatus: "approved",
    misconceptionGuard: "0.1 조각 열 개와 1 조각 한 개는 같은 값이에요. 0.01 조각으로 바꿔 세어 보세요.",
  },
  {
    id: "decimal-hundredths-03",
    starterModels: [{ ones: 0, tenths: 3, hundredths: 4, hundredthsValue: 34 }],
    originalDisplays: ["0.34"],
    choices: [
      { id: "choice-0-34", display: "0.34", hundredthsValue: 34 },
      { id: "choice-0-43", display: "0.43", hundredthsValue: 43 },
      { id: "choice-3-4", display: "3.4", hundredthsValue: 340 },
      { id: "choice-3-04", display: "3.04", hundredthsValue: 304 },
    ],
    expectedValues: [34],
    acceptedActionIds: ["choice-0-34"],
    sourceNote: "계획 문서 §4.1. 0.1 세 개와 0.01 네 개의 자리 배치와 표기 일치를 확인한다. 교사 검수 대기.",
    reviewStatus: "approved",
    misconceptionGuard: "0.1 조각은 십분의 일 자리에, 0.01 조각은 백분의 일 자리에 놓아요. 조각 개수와 카드를 다시 맞춰 보세요.",
  },
  {
    id: "decimal-compare-04",
    starterModels: [
      { ones: 0, tenths: 7, hundredths: 0, hundredthsValue: 70 },
      { ones: 0, tenths: 6, hundredths: 5, hundredthsValue: 65 },
    ],
    originalDisplays: ["0.7", "0.65"],
    choices: [
      { id: "ev-hundredths-70-65", display: "백분의 하나 조각으로 세면 70개와 65개예요. 70이 더 커요.", hundredthsValue: 70 },
      { id: "ev-tenths-first", display: "0.1 자리를 먼저 보면 7과 6이에요. 0.1이 하나 더 많은 쪽이 커요.", hundredthsValue: 70 },
      { id: "ev-longer-number", display: "0.65는 숫자를 하나 더 쓰니 0.7보다 길고 커요.", hundredthsValue: 65 },
    ],
    expectedValues: [70, 65],
    acceptedActionIds: ["ev-hundredths-70-65", "ev-tenths-first"],
    sourceNote: "계획 문서 §4.1. 0.7과 0.65 비교(70 대 65)에 자리 근거를 고르고, 자릿수 오개념 선택지를 함께 제시한다. 교사 검수 대기.",
    reviewStatus: "approved",
    misconceptionGuard: "0.7은 0.01 조각 70개, 0.65는 65개예요. 어느 쪽 조각이 더 많은지 다시 비교해 보세요.",
  },
  {
    id: "decimal-zero-05",
    starterModels: [
      { ones: 0, tenths: 4, hundredths: 0, hundredthsValue: 40 },
      { ones: 0, tenths: 4, hundredths: 0, hundredthsValue: 40 },
    ],
    originalDisplays: ["0.4", "0.40"],
    choices: [
      { id: "ev-40-40", display: "둘 다 백분의 하나 조각 마흔 개예요.", hundredthsValue: 40 },
      { id: "ev-trailing-zero", display: "0.40의 끝에 붙은 0은 0.01 조각 0개라는 뜻이에요. 값은 그대로예요.", hundredthsValue: 40 },
      { id: "ev-longer-zero", display: "0.40이 숫자를 하나 더 쓰니 0.4보다 커요.", hundredthsValue: 40 },
    ],
    expectedValues: [40, 40],
    acceptedActionIds: ["ev-40-40", "ev-trailing-zero"],
    sourceNote: "계획 문서 §4.1. 0.4와 0.40이 백분의 하나 값 40으로 같음을 다룬다. 교사 검수 대기.",
    reviewStatus: "approved",
    misconceptionGuard: "0.4와 0.40은 모두 0.01 조각 40개예요. 끝의 0이 값의 크기를 바꾸는지 다시 살펴보세요.",
  },
  {
    id: "decimal-mixed-06",
    starterModels: [
      { ones: 1, tenths: 2, hundredths: 0, hundredthsValue: 120 },
      { ones: 1, tenths: 0, hundredths: 2, hundredthsValue: 102 },
      { ones: 1, tenths: 2, hundredths: 0, hundredthsValue: 120 },
    ],
    originalDisplays: ["1.2", "1.02", "1.20"],
    choices: [
      { id: "card-1-2", display: "1.2", hundredthsValue: 120 },
      { id: "card-1-02", display: "1.02", hundredthsValue: 102 },
      { id: "card-1-20", display: "1.20", hundredthsValue: 120 },
    ],
    expectedValues: [120, 102, 120],
    acceptedActionIds: [
      "order:card-1-02/card-1-2/card-1-20",
      "order:card-1-02/card-1-20/card-1-2",
      "equal-pair:card-1-2/card-1-20",
    ],
    sourceNote: "계획 문서 §4.1. 1.02 < 1.2 = 1.20 순서와 같은 값 짝을 자리 근거로 확인한다. 1.2와 1.20은 어떤 것을 먼저 써도 인정한다. 교사 검수 대기.",
    reviewStatus: "approved",
    misconceptionGuard: "같은 값인 카드는 0.01 조각 개수가 같아요. 먼저 같은 개수 두 장을 찾아 보세요.",
  },
];

// 잘못된 콘텐츠는 앱 시작과 빌드 자체를 중단시킨다(계획 §7.2).
const selfCheck = validateContent(MISSIONS, EXCHANGE_ACTIONS);
if (!selfCheck.ok) {
  throw new Error(`검수되지 않은 미션 콘텐츠입니다:\n${selfCheck.errors.join("\n")}`);
}
