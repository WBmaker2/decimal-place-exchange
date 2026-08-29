import { useState } from "react";
import { ActionButton } from "../../../components/ActionButton";
import type { DecimalMission, LearnerResponse } from "../../../domain/types";
import { ReadOnlyBoxes } from "../PlaceValueBoxes";
import { NotationChoices } from "../NotationChoices";

interface ChoiceStationProps {
  readonly mission: DecimalMission;
  readonly onSubmit: (response: LearnerResponse) => void;
}

/** 조각 관찰·값 예측 단계: 모형을 보고 표기 카드를 고른다. */
export function ChoiceStation({ mission, onSubmit }: ChoiceStationProps) {
  const [choiceId, setChoiceId] = useState<string | null>(null);

  return (
    <div className="station-body">
      <ReadOnlyBoxes model={mission.starterModels[0]} />
      <NotationChoices choices={mission.choices} selectedId={choiceId} onSelect={setChoiceId} />
      <ActionButton
        variant="primary"
        disabled={choiceId === null}
        onClick={() => choiceId !== null && onSubmit({ kind: "choice", choiceId })}
      >
        답 확인하기
      </ActionButton>
    </div>
  );
}
