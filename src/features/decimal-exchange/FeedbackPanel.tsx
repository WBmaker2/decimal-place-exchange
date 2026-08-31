import { useEffect, useRef } from "react";
import type { DecimalEvaluation, DecimalMission } from "../../domain/types";
import { ActionButton } from "../../components/ActionButton";
import { evidenceText } from "./evidenceCopy";

interface FeedbackPanelProps {
  readonly evaluation: DecimalEvaluation;
  readonly mission: DecimalMission;
  readonly attemptsUsed: number;
  /** feedback: 방금 제출한 답의 판정, review: 완료한 단계를 다시 본다. */
  readonly mode: "feedback" | "review";
  readonly isLastStation: boolean;
  readonly onRetry?: () => void;
  readonly onContinue: () => void;
}

/** 판정 결과는 점수가 아니라 최초 판정·근거·수정 기회로 보여 준다(계획 §2.1). */
export function FeedbackPanel({
  evaluation,
  mission,
  attemptsUsed,
  mode,
  isLastStation,
  onRetry,
  onContinue,
}: FeedbackPanelProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const accepted = evaluation.accepted;
  const canRetry = mode === "feedback" && !accepted && attemptsUsed === 1;
  const heading = accepted
    ? "맞았어요!"
    : mode === "review"
      ? "기록해 둔 단계예요"
      : attemptsUsed >= 2
        ? "두 번 살펴봤지만 확신이 어려워요."
        : "아직이에요. 조각과 값을 다시 맞춰 볼까요?";

  const preservationLine =
    accepted && evaluation.beforeValue === evaluation.afterValue && evaluation.evidenceKeys.includes("값-보존")
      ? `교환 전 ${evaluation.beforeValue} = 교환 후 ${evaluation.afterValue}`
      : null;

  useEffect(() => {
    const heading = headingRef.current;
    if (!heading) return;
    const reducedByApp = document.querySelector(".app-root")?.classList.contains("reduce-motion") ?? false;
    const reducedByDevice = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    heading.focus();
    heading.scrollIntoView?.({ block: "start", behavior: reducedByApp || reducedByDevice ? "auto" : "smooth" });
  }, [evaluation, mode]);

  return (
    <div
      role="status"
      className={`feedback ${accepted ? "feedback--ok" : "feedback--retry"}`}
      aria-label="판정 결과"
    >
      <h2 ref={headingRef} tabIndex={-1} className="feedback-heading">{heading}</h2>
      {preservationLine && <p className="feedback-preservation">{preservationLine}</p>}
      {!accepted && mode === "feedback" && (
        <p className="feedback-guard"><strong>힌트</strong> {mission.misconceptionGuard}</p>
      )}
      <ul className="feedback-evidence">
        {evaluation.evidenceKeys.map((key) => (
          <li key={key}>{evidenceText(key, mission)}</li>
        ))}
      </ul>
      <div className="feedback-actions">
        {canRetry && onRetry && (
          <ActionButton variant="secondary" onClick={onRetry}>
            다시 해보기
          </ActionButton>
        )}
        {canRetry && (
          <ActionButton variant="secondary" onClick={onContinue}>
            넘어가고 기록에 남기기
          </ActionButton>
        )}
        {!canRetry && (
          <ActionButton variant="primary" onClick={onContinue}>
            {accepted && isLastStation ? "기록 보기" : "다음 단계로"}
          </ActionButton>
        )}
      </div>
    </div>
  );
}
