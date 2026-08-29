import type { Ref } from "react";
import { ActionButton } from "../../components/ActionButton";
import { STEP_LABELS } from "../../components/ProgressSteps";
import { MISSION_TITLES } from "../../content/missions";
import type { SessionAction, SessionState } from "../../app/sessionReducer";
import { missionOfStation, stationSpec } from "../../app/sessionReducer";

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

  return (
    <section className="screen workbench" aria-labelledby="workbench-heading">
      <h1 id="workbench-heading" ref={headingRef} tabIndex={-1}>
        {STEP_LABELS[spec.step]}
      </h1>
      <p className="mission-title">
        미션 {spec.missionIndex + 1}. {MISSION_TITLES[mission.id]}
      </p>

      <footer className="screen-footer">
        <ActionButton onClick={() => dispatch({ type: "GO_BACK", revision: state.revision })}>
          뒤로 가기
        </ActionButton>
      </footer>
    </section>
  );
}
