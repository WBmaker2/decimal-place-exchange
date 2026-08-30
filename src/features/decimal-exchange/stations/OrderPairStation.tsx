import { useState } from "react";
import { ActionButton } from "../../../components/ActionButton";
import type { DecimalMission, LearnerResponse } from "../../../domain/types";
import { NotationChoices } from "../NotationChoices";

interface OrderPairStationProps {
  readonly mission: DecimalMission;
  readonly onSubmit: (response: LearnerResponse) => void;
}

/** 순서와 짝 단계: 먼저 같은 값 짝을 고르고, 다음에 작은 값부터 순서대로 누른다. */
export function OrderPairStation({ mission, onSubmit }: OrderPairStationProps) {
  const [phase, setPhase] = useState<"pair" | "order">("pair");
  const [equalIds, setEqualIds] = useState<ReadonlySet<string>>(new Set());
  const [orderedIds, setOrderedIds] = useState<readonly string[]>([]);

  const togglePair = (choiceId: string) => {
    setEqualIds((previous) => {
      const next = new Set(previous);
      if (next.has(choiceId)) next.delete(choiceId);
      else if (next.size < 2) next.add(choiceId);
      return next;
    });
  };

  const appendOrder = (choiceId: string) => {
    setOrderedIds((previous) => (previous.includes(choiceId) ? previous : [...previous, choiceId]));
  };

  const clickCard = (choiceId: string) => (phase === "pair" ? togglePair(choiceId) : appendOrder(choiceId));

  const ready = equalIds.size === 2 && orderedIds.length === mission.choices.length;

  return (
    <div className="station-body">
      <div role="group" aria-label="지금 할 일" className="phase-options">
        <ActionButton variant="secondary" aria-pressed={phase === "pair"} onClick={() => setPhase("pair")}>
          1) 같은 값 짝 고르기
        </ActionButton>
        <ActionButton variant="secondary" aria-pressed={phase === "order"} onClick={() => setPhase("order")}>
          작은 값부터 순서 정하기
        </ActionButton>
      </div>

      <NotationChoices
        choices={mission.choices}
        selectedId={null}
        onSelect={clickCard}
        isSelected={(choiceId) => (phase === "pair" ? equalIds.has(choiceId) : orderedIds.includes(choiceId))}
      />

      {phase === "pair" ? (
        <p className="phase-hint">값이 같은 두 장을 골라요. ({equalIds.size}/2)</p>
      ) : (
        <div className="order-panel">
          <p className="pair-summary">
            같은 값 짝: {mission.choices.filter((choice) => equalIds.has(choice.id)).map((choice) => choice.display).join(" = ")}
          </p>
          <p className="phase-hint">작은 값부터 차례로 눌러요. ({orderedIds.length}/{mission.choices.length})</p>
          <ol aria-label="누른 순서">
            {orderedIds.map((choiceId) => {
              const choice = mission.choices.find((item) => item.id === choiceId);
              return <li key={choiceId}>{choice?.display}</li>;
            })}
          </ol>
          <ActionButton variant="secondary" onClick={() => setOrderedIds([])}>
            순서 지우기
          </ActionButton>
        </div>
      )}

      <ActionButton
        variant="primary"
        disabled={!ready}
        onClick={() => onSubmit({ kind: "order-pair", equalChoiceIds: [...equalIds], orderedChoiceIds: orderedIds })}
      >
        답 확인하기
      </ActionButton>
    </div>
  );
}
