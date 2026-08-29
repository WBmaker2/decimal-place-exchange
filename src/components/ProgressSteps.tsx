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

export function ProgressSteps({ current }: { readonly current: SessionStep }) {
  const steps = Object.entries(STEP_LABELS) as readonly (readonly [SessionStep, string])[];
  return (
    <ol className="progress-steps" aria-label="학습 단계">
      {steps.map(([step, label]) => (
        <li key={step} aria-current={step === current ? "step" : undefined}>
          <span aria-hidden="true">{step === current ? "▶" : "·"}</span> {label}
        </li>
      ))}
    </ol>
  );
}
