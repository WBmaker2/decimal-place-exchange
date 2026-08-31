import { useEffect, useReducer, useRef, useState } from "react";
import { AccessibilityToolbar } from "../accessibility/AccessibilityToolbar";
import { ActionButton } from "../components/ActionButton";
import { ModalDialog } from "../components/ModalDialog";
import { ProgressSteps } from "../components/ProgressSteps";
import { UpdateHistoryButton } from "../components/UpdateHistoryButton";
import { UpdateHistoryDialog } from "../components/UpdateHistoryDialog";
import { EntranceScreen } from "../features/decimal-exchange/EntranceScreen";
import { ExchangeWorkbench } from "../features/decimal-exchange/ExchangeWorkbench";
import { LearningReport } from "../features/report/LearningReport";
import { createInitialSessionState, sessionReducer } from "./sessionReducer";
import type { SessionStep } from "../domain/types";

export function App() {
  const [state, dispatch] = useReducer(sessionReducer, undefined, createInitialSessionState);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [restartOpen, setRestartOpen] = useState(false);
  const [largeText, setLargeText] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const previousStepRef = useRef<SessionStep | null>(null);

  // 단계가 바뀌면 새 단계 제목으로 초점과 스크롤을 옮긴다(계획 §3).
  useEffect(() => {
    if (previousStepRef.current === null) {
      previousStepRef.current = state.step;
      return;
    }
    if (previousStepRef.current === state.step) return;
    previousStepRef.current = state.step;
    const heading = headingRef.current;
    if (!heading) return;
    heading.focus();
    if (typeof heading.scrollIntoView === "function") {
      heading.scrollIntoView({ block: "start", behavior: reduceMotion ? "auto" : "smooth" });
    }
  }, [state.step, reduceMotion]);

  const rootClasses = ["app-root", largeText ? "large-text" : "", reduceMotion ? "reduce-motion" : ""]
    .filter(Boolean)
    .join(" ");
  const showHeaderRestart = state.step !== "INTRO" && state.step !== "REPORT";

  return (
    <div className={rootClasses}>
      <a className="skip-link" href="#main-content">본문으로 건너뛰기</a>
      <header className="app-header">
        <div className="brand-lockup">
          <p className="app-brand">소수 자리 교환소</p>
          <span className="brand-caption">열 개씩 바꾸며 숫자가 놓인 자리의 값을 살펴봐요</span>
        </div>
        <div className="app-header-tools">
          <AccessibilityToolbar
            largeText={largeText}
            reduceMotion={reduceMotion}
            onToggleLargeText={() => setLargeText((value) => !value)}
            onToggleReduceMotion={() => setReduceMotion((value) => !value)}
          />
          <UpdateHistoryButton onClick={() => setHistoryOpen(true)} />
          {showHeaderRestart && (
            <ActionButton variant="secondary" onClick={() => setRestartOpen(true)}>
              처음부터 다시 하기
            </ActionButton>
          )}
        </div>
      </header>

      <ProgressSteps current={state.step} missionIndex={state.missionIndex} />

      <main id="main-content" tabIndex={-1}>
        {state.step === "INTRO" && (
          <EntranceScreen onStart={() => dispatch({ type: "START" })} headingRef={headingRef} />
        )}
        {state.step !== "INTRO" && state.step !== "REPORT" && (
          <ExchangeWorkbench key={state.flowIndex} state={state} dispatch={dispatch} headingRef={headingRef} />
        )}
        {state.step === "REPORT" && <LearningReport state={state} headingRef={headingRef} dispatch={dispatch} />}
      </main>

      <UpdateHistoryDialog open={historyOpen} onClose={() => setHistoryOpen(false)} />
      <ModalDialog open={restartOpen} onClose={() => setRestartOpen(false)} title="처음부터 다시 할까요?">
        <p>지금까지의 기록을 모두 지우고 처음부터 시작해요.</p>
        <ActionButton
          variant="primary"
          onClick={() => {
            setRestartOpen(false);
            dispatch({ type: "RESTART_CONFIRMED" });
          }}
        >
          네, 처음부터 할게요
        </ActionButton>
      </ModalDialog>
    </div>
  );
}

export default App;
