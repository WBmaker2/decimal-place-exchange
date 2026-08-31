import { useState, type Ref } from "react";
import { ActionButton } from "../../components/ActionButton";
import { ModalDialog } from "../../components/ModalDialog";
import { MISSIONS, MISSION_TITLES } from "../../content/missions";
import { FLOW_STATIONS, type SessionAction, type SessionState } from "../../app/sessionReducer";
import type { DecimalEvaluation, StationResult } from "../../domain/types";
import { evidenceText } from "../decimal-exchange/evidenceCopy";
import "./print.css";

interface LearningReportProps {
  readonly state: SessionState;
  readonly headingRef: Ref<HTMLHeadingElement>;
  readonly dispatch?: (action: SessionAction) => void;
}

interface MissionStation {
  readonly flowIndex: number;
  readonly result: StationResult;
}

interface MissionRecord {
  readonly missionId: (typeof MISSIONS)[number]["id"];
  readonly stations: readonly MissionStation[];
}

function collectRecords(state: SessionState): readonly MissionRecord[] {
  return MISSIONS.map((mission, missionIndex) => ({
    missionId: mission.id,
    stations: FLOW_STATIONS.map((spec, flowIndex) => ({ spec, result: state.results[flowIndex] }))
      .filter(
        (entry): entry is { spec: (typeof FLOW_STATIONS)[number]; result: StationResult } =>
          entry.spec.missionIndex === missionIndex && entry.result !== undefined,
      )
      .map((entry) => ({ flowIndex: FLOW_STATIONS.indexOf(entry.spec), result: entry.result })),
  }));
}

function outcomeText(record: MissionRecord): string {
  const first = record.stations[0];
  if (!first) return "아직 진행하지 않았어요.";
  const attempts = first.result.attempts.length;
  if (first.result.status === "accepted") {
    return attempts >= 2 ? "다시 도전에서 맞혔어요." : "바로 맞혔어요!";
  }
  return "다시 풀지 않고 다음으로 넘어갔어요.";
}

function firstJudgementText(record: MissionRecord): string {
  const first = record.stations[0];
  const evaluation = first?.result.attempts[0]?.evaluation;
  if (!evaluation) return "응답이 없어요.";
  return evaluation.accepted ? "처음에 맞혔어요" : "처음에는 틀렸어요";
}

function evidenceKeysOf(record: MissionRecord): readonly string[] {
  const keys: string[] = [];
  for (const station of record.stations) {
    for (const attempt of station.result.attempts) {
      for (const key of attempt.evaluation.evidenceKeys) {
        if (!keys.includes(key)) keys.push(key);
      }
    }
  }
  return keys;
}

function preservationLine(record: MissionRecord): string | null {
  for (const station of record.stations) {
    const evaluation: DecimalEvaluation | undefined = station.result.attempts.at(-1)?.evaluation;
    if (evaluation?.evidenceKeys.includes("값-보존")) {
      return `교환 전 ${evaluation.beforeValue} = 교환 후 ${evaluation.afterValue}`;
    }
  }
  return null;
}

/** 결과 기록: 점수·순위 대신 최초 판단과 수정 결과를 미션별로 보여 준다(계획 §2.1). */
export function LearningReport({ state, headingRef, dispatch }: LearningReportProps) {
  const [restartOpen, setRestartOpen] = useState(false);
  const records = collectRecords(state);

  return (
    <section className="screen report" aria-labelledby="report-heading">
      <h1 id="report-heading" ref={headingRef} tabIndex={-1}>
        교환 기록
      </h1>
      <p className="notice">
        이 활동은 기록을 저장하지 않아요. 새로고침하면 이 화면도 사라져요. 인쇄해서 남길 수 있어요.
      </p>

      <section className="takeaway-card" aria-labelledby="takeaway-heading">
        <p className="eyebrow">오늘의 핵심</p>
        <h2 id="takeaway-heading">오늘 발견한 것</h2>
        <div className="takeaway-grid">
          <article>
            <span className="takeaway-number" aria-hidden="true">01</span>
            <p className="takeaway-copy">0.1 열 개는 1 한 개와 같은 값이에요.</p>
          </article>
          <article>
            <span className="takeaway-number" aria-hidden="true">02</span>
            <p className="takeaway-copy">0.01 열 개는 0.1 한 개와 같은 값이에요.</p>
          </article>
          <article>
            <span className="takeaway-number" aria-hidden="true">03</span>
            <p className="takeaway-copy">0.4와 0.40은 표기는 달라도 값은 같아요.</p>
          </article>
        </div>
        <p className="next-step"><strong>다음에 해 볼 일</strong> 조각을 먼저 세고, 그 자리를 소수로 읽어 보세요.</p>
      </section>

      <ol className="report-list" aria-label="미션별 기록">
        {records.map((record) => {
          const mission = MISSIONS.find((item) => item.id === record.missionId);
          if (!mission) return null;
          const keys = evidenceKeysOf(record);
          const preservation = preservationLine(record);
          return (
            <li key={record.missionId} className="report-row">
              <h3>
                미션 {MISSIONS.indexOf(mission) + 1}. {MISSION_TITLES[record.missionId]}
              </h3>
              <p>
                최초 판단: <strong>{firstJudgementText(record)}</strong>
              </p>
              <p>
                수정 결과: <strong>{outcomeText(record)}</strong>
              </p>
              {preservation && <p className="feedback-preservation">{preservation}</p>}
              {keys.length > 0 && (
                <ul className="feedback-evidence">
                  {keys.map((key) => (
                    <li key={key}>{evidenceText(key, mission)}</li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ol>

      <div className="report-actions no-print">
        <ActionButton variant="primary" onClick={() => window.print()}>
          인쇄하기
        </ActionButton>
        <ActionButton variant="secondary" onClick={() => setRestartOpen(true)}>
          처음부터 다시 하기
        </ActionButton>
      </div>

      <ModalDialog open={restartOpen} onClose={() => setRestartOpen(false)} title="처음부터 다시 할까요?">
        <p>지금까지의 기록을 모두 지우고 처음부터 시작해요.</p>
        <ActionButton
          variant="primary"
          onClick={() => {
            setRestartOpen(false);
            dispatch?.({ type: "RESTART_CONFIRMED" });
          }}
        >
          네, 처음부터 할게요
        </ActionButton>
      </ModalDialog>
    </section>
  );
}
