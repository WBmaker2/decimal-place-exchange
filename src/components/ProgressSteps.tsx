import type { SessionStep } from "../domain/types";

export const STEP_LABELS: Readonly<Record<SessionStep, string>> = {
  INTRO: "입구",
  OBSERVE: "조각 관찰",
  PREDICT: "값 예측",
  EXCHANGE: "열 개 교환",
  WRITE: "소수로 쓰기",
  COMPARE: "크기 비교",
  EQUIVALENCE: "같은 값 찾기",
  REPORT: "기록",
};

export function ProgressSteps({ current, missionIndex = -1 }: { readonly current: SessionStep; readonly missionIndex?: number }) {
  const steps = Object.entries(STEP_LABELS) as readonly (readonly [SessionStep, string])[];
  const currentMission = missionIndex >= 0 ? `현재 미션 ${missionIndex + 1}` : "현재 미션 없음";
  return (
    <div className="progress-wrap">
      <ol className={`progress-steps${current === "INTRO" ? " progress-steps--intro" : ""}`} aria-label="학습 단계" aria-describedby="progress-current-status">
        {steps.map(([step, label], index) => (
          <li
            key={step}
            aria-current={step === current ? "step" : undefined}
            aria-label={`${index + 1}단계 ${label}${step === current ? `, ${currentMission}` : ""}`}
          >
            <span aria-hidden="true" className="progress-marker">{String(index + 1).padStart(2, "0")}</span>
            <span>{label}</span>
          </li>
        ))}
      </ol>
      {current === "INTRO" && <p className="progress-intro-summary">6개 미션을 차례로 살펴봐요.</p>}
      <span id="progress-current-status" className="visually-hidden">{currentMission}, {STEP_LABELS[current]}</span>
    </div>
  );
}
