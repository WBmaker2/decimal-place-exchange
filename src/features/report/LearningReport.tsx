import type { Ref } from "react";
import { MISSION_TITLES } from "../../content/missions";
import type { SessionState } from "../../app/sessionReducer";
import { FLOW_STATIONS } from "../../app/sessionReducer";

interface LearningReportProps {
  readonly state: SessionState;
  readonly headingRef: Ref<HTMLHeadingElement>;
}

function outcomeText(attempts: number, status: string): string {
  if (status === "accepted") return attempts >= 2 ? "다시 도전에서 맞혔어요." : "처음에 맞혔어요.";
  return "판단 보류 — 아직 확실하지 않아요.";
}

/** 결과 기록: 점수·순위 대신 최초 판단과 수정 결과를 미션별로 보여 준다. */
export function LearningReport({ state, headingRef }: LearningReportProps) {
  return (
    <section className="screen report" aria-labelledby="report-heading">
      <h1 id="report-heading" ref={headingRef} tabIndex={-1}>
        교환 기록
      </h1>
      <p className="notice">
        이 활동은 기록을 저장하지 않아요. 새로고침하면 이 화면도 사라져요.
      </p>
      <ol className="report-list">
        {FLOW_STATIONS.map((spec, index) => {
          const result = state.results[index];
          const missionId = spec.missionIndex >= 0 ? Object.keys(MISSION_TITLES)[spec.missionIndex] : "";
          return (
            <li key={index}>
              <strong>{MISSION_TITLES[missionId as keyof typeof MISSION_TITLES] ?? ""}</strong>
              <span>{result ? outcomeText(result.attempts.length, result.status) : "아직 진행하지 않았어요."}</span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
