// 소수 자리 교환소의 도메인 타입 계약.
// 모든 값은 부동소수점 대신 0~999의 integer hundredths(0.01 단위 정수)로 다룬다.

export type MissionId =
  | "decimal-tenths-01"
  | "decimal-one-02"
  | "decimal-hundredths-03"
  | "decimal-compare-04"
  | "decimal-zero-05"
  | "decimal-mixed-06";

export type Comparison = "less" | "equal" | "greater";

export interface DecimalModel {
  readonly ones: number;
  readonly tenths: number;
  readonly hundredths: number;
  readonly hundredthsValue: number;
}

export interface ExchangeAction {
  readonly from: "hundredths" | "tenths";
  readonly to: "tenths" | "ones";
  readonly count: 10;
}

export interface ExchangeActionOption {
  readonly id: string;
  readonly action: ExchangeAction;
}

export interface DecimalChoice {
  readonly id: string;
  readonly display: string;
  readonly hundredthsValue: number;
}

export interface DecimalMission {
  readonly id: MissionId;
  readonly starterModels: readonly DecimalModel[];
  /** 모형과 짝을 이루는 원래 표기. 뒤의 0도 학습 근거이므로 보존한다. */
  readonly originalDisplays: readonly string[];
  readonly choices: readonly DecimalChoice[];
  readonly expectedValues: readonly number[];
  readonly acceptedActionIds: readonly string[];
  readonly sourceNote: string;
  readonly reviewStatus: "pending" | "approved";
  readonly misconceptionGuard: string;
}

export interface DecimalEvaluation {
  readonly accepted: boolean;
  readonly comparison?: Comparison;
  readonly beforeValue: number;
  readonly afterValue: number;
  readonly evidenceKeys: readonly string[];
}

export type SessionStep =
  | "INTRO"
  | "OBSERVE"
  | "PREDICT"
  | "EXCHANGE"
  | "WRITE"
  | "COMPARE"
  | "EQUIVALENCE"
  | "REPORT";

/** 학생이 한 단계에서 제출하는 응답. 단계 종류에 따라 형태가 달라진다. */
export type LearnerResponse =
  | { readonly kind: "choice"; readonly choiceId: string }
  | {
      readonly kind: "exchange";
      readonly selected: { readonly ones: number; readonly tenths: number; readonly hundredths: number };
    }
  | {
      readonly kind: "compose";
      readonly placed: { readonly ones: number; readonly tenths: number; readonly hundredths: number };
      readonly choiceId: string;
    }
  | {
      readonly kind: "compare";
      readonly comparison: Comparison;
      readonly evidenceChoiceIds: readonly string[];
    }
  | {
      readonly kind: "order-pair";
      readonly equalChoiceIds: readonly string[];
      readonly orderedChoiceIds: readonly string[];
    };

export interface MissionAttempt {
  readonly response: LearnerResponse;
  readonly evaluation: DecimalEvaluation;
}

/** 한 단계(stations 한 칸)의 결과. 시도는 최대 2회(최초 + 수정 1회)다. */
export interface StationResult {
  readonly missionId: MissionId;
  readonly attempts: readonly MissionAttempt[];
  /** accepted: 성공, deferred: 두 번 시도 후 판단 보류, in-progress: 아직 진행 중 */
  readonly status: "in-progress" | "accepted" | "deferred";
}
