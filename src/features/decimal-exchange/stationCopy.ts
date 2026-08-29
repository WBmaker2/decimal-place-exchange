import type { MissionId, SessionStep } from "../../domain/types";

/** 단계별 안내 문장(어린이용). */
export function stationPrompt(missionId: MissionId, step: SessionStep): string {
  switch (`${missionId}:${step}`) {
    case "decimal-tenths-01:OBSERVE":
      return "0.1 조각이 일곱 개 있어요. 값은 얼마일까요?";
    case "decimal-one-02:PREDICT":
      return "교환하기 전에, 0.1 조각 열 개의 값은 얼마일까요?";
    case "decimal-one-02:EXCHANGE":
      return "0.1 조각 열 개를 모두 골라 큰 조각으로 바꿔요.";
    case "decimal-hundredths-03:WRITE":
      return "궤짝 속 조각을 알맞은 자리 상자에 넣고, 값을 카드로 고르세요.";
    case "decimal-compare-04:COMPARE":
      return "두 값을 비교하고, 근거가 되는 말을 함께 골라요.";
    case "decimal-zero-05:EQUIVALENCE":
      return "두 표기를 비교하고, 근거가 되는 말을 함께 골라요.";
    case "decimal-mixed-06:EQUIVALENCE":
      return "값이 같은 두 카드를 찾고, 작은 값부터 순서대로 세워요.";
    default:
      return "화면의 안내를 따라해 보세요.";
  }
}
