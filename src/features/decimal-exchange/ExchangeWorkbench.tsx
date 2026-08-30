import type { Ref } from "react";
import { ActionButton } from "../../components/ActionButton";
import { STEP_LABELS } from "../../components/ProgressSteps";
import { MISSION_TITLES } from "../../content/missions";
import type { LearnerResponse } from "../../domain/types";
import {
  FLOW_STATIONS,
  missionOfStation,
  stationSpec,
  type SessionAction,
  type SessionState,
} from "../../app/sessionReducer";
import { FeedbackPanel } from "./FeedbackPanel";
import { stationPrompt } from "./stationCopy";
import { ChoiceStation } from "./stations/ChoiceStation";
import { ExchangeStation } from "./stations/ExchangeStation";
import { ComposeStation } from "./stations/ComposeStation";
import { CompareStation } from "./stations/CompareStation";
import { OrderPairStation } from "./stations/OrderPairStation";

interface ExchangeWorkbenchProps {
  readonly state: SessionState;
  readonly dispatch: (action: SessionAction) => void;
  readonly headingRef: Ref<HTMLHeadingElement>;
}

/** 단계별 학습 화면. 조각 상자·교환·판정 피드백을 한 화면에 담는다. */
export function ExchangeWorkbench({ state, dispatch, headingRef }: ExchangeWorkbenchProps) {
  const spec = stationSpec(state.flowIndex);
  if (!spec) return null;
  const mission = missionOfStation(spec);
  const result = state.results[state.flowIndex];
  const lastEvaluation = result?.attempts[result.attempts.length - 1]?.evaluation;
  const terminal = result?.status === "accepted" || result?.status === "deferred";
  const isLastStation = state.flowIndex === FLOW_STATIONS.length - 1;

  const submit = (response: LearnerResponse) =>
    dispatch({ type: "SUBMIT_RESPONSE", flowIndex: state.flowIndex, missionId: mission.id, response, revision: state.revision });
  const onRetry = () => dispatch({ type: "REQUEST_RETRY", flowIndex: state.flowIndex, revision: state.revision });
  const onContinue = () => dispatch({ type: "CONTINUE", flowIndex: state.flowIndex, revision: state.revision });

  const stationBody = () => {
    switch (spec.step) {
      case "OBSERVE":
      case "PREDICT":
        return <ChoiceStation mission={mission} onSubmit={submit} />;
      case "EXCHANGE":
        return <ExchangeStation onSubmit={submit} />;
      case "WRITE":
        return <ComposeStation mission={mission} onSubmit={submit} />;
      case "COMPARE":
        return <CompareStation mission={mission} onSubmit={submit} />;
      case "EQUIVALENCE":
        return mission.id === "decimal-mixed-06" ? (
          <OrderPairStation mission={mission} onSubmit={submit} />
        ) : (
          <CompareStation mission={mission} onSubmit={submit} />
        );
      default:
        return null;
    }
  };

  return (
    <section className="screen workbench" aria-labelledby="workbench-heading">
      <div className="workbench-heading-row">
        <div>
          <p className="eyebrow">미션 {spec.missionIndex + 1} / 6</p>
          <h1 id="workbench-heading" ref={headingRef} tabIndex={-1}>
            {STEP_LABELS[spec.step]}
          </h1>
          <p className="mission-title">{MISSION_TITLES[mission.id]}</p>
        </div>
        <span className="station-status">{state.awaitingFeedback || terminal ? "확인할 차례" : "지금 해 볼 차례"}</span>
      </div>

      {!terminal && !state.awaitingFeedback && (
        <>
          <p className="station-prompt"><span className="prompt-label">지금 할 일</span>{stationPrompt(mission.id, spec.step)}</p>
          {stationBody()}
        </>
      )}

      {(state.awaitingFeedback || terminal) && lastEvaluation && (
        <FeedbackPanel
          evaluation={lastEvaluation}
          mission={mission}
          attemptsUsed={result?.attempts.length ?? 0}
          mode={state.awaitingFeedback ? "feedback" : "review"}
          isLastStation={isLastStation}
          onRetry={onRetry}
          onContinue={onContinue}
        />
      )}

      <footer className="screen-footer">
        <ActionButton onClick={() => dispatch({ type: "GO_BACK", revision: state.revision })}>
          뒤로 가기
        </ActionButton>
      </footer>
    </section>
  );
}
