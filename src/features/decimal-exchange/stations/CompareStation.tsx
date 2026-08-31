import { useState } from "react";
import { ActionButton } from "../../../components/ActionButton";
import { formatDecimal } from "../../../domain/decimalModel";
import type { Comparison, DecimalMission, LearnerResponse } from "../../../domain/types";
import { ReadOnlyBoxes } from "../PlaceValueBoxes";

interface CompareStationProps {
  readonly mission: DecimalMission;
  readonly onSubmit: (response: LearnerResponse) => void;
}

interface RelationOption {
  readonly comparison: Comparison;
  readonly label: string;
}

/** 크기 비교·같은 값 찾기 단계: 두 모형을 나란히 비교하고 근거를 고른다. */
export function CompareStation({ mission, onSubmit }: CompareStationProps) {
  const left = mission.starterModels[0];
  const right = mission.starterModels[1];
  const [comparison, setComparison] = useState<Comparison | null>(null);
  const [evidenceIds, setEvidenceIds] = useState<ReadonlySet<string>>(new Set());

  const options: readonly RelationOption[] = [
    { comparison: "greater", label: `더 큰 값: ${mission.originalDisplays[0] ?? formatDecimal(left.hundredthsValue)}` },
    { comparison: "less", label: `더 큰 값: ${mission.originalDisplays[1] ?? formatDecimal(right.hundredthsValue)}` },
    { comparison: "equal", label: "둘은 같아요" },
  ];
  const relationHeading = mission.id === "decimal-zero-05" ? "1. 같은지 골라요" : "1. 더 큰 값을 골라요";

  const toggleEvidence = (choiceId: string) => {
    setEvidenceIds((previous) => {
      const next = new Set(previous);
      if (next.has(choiceId)) next.delete(choiceId);
      else next.add(choiceId);
      return next;
    });
  };

  const ready = comparison !== null && evidenceIds.size > 0;

  return (
    <div className="station-body">
      <div className="compare-cards">
        {[left, right].map((model, index) => (
          <div key={index} role="group" aria-label={index === 0 ? "왼쪽 값" : "오른쪽 값"} className="model-card">
            <ReadOnlyBoxes model={model} />
            <p className="model-display">{mission.originalDisplays[index] ?? formatDecimal(model.hundredthsValue)}</p>
          </div>
        ))}
      </div>

      <section className="choice-section" aria-labelledby="relation-choice-heading">
        <h2 id="relation-choice-heading" className="choice-section-label">{relationHeading}</h2>
        <div role="group" aria-label="크기 비교" className="relation-options">
          {options.map((option) => (
            <ActionButton
              key={option.comparison}
              variant="secondary"
              aria-pressed={comparison === option.comparison}
              onClick={() => setComparison(option.comparison)}
            >
              {option.label}
              {comparison === option.comparison && (
                <span className="selected-badge" aria-hidden="true">
                  ✓ 선택됨
                </span>
              )}
            </ActionButton>
          ))}
        </div>
      </section>

      <section className="choice-section" aria-labelledby="evidence-choice-heading">
        <h2 id="evidence-choice-heading" className="choice-section-label">2. 근거(이유)를 골라요</h2>
        <div role="group" aria-label="근거 고르기" className="evidence-options">
          {mission.choices.map((choice) => (
            <ActionButton
              key={choice.id}
              variant="secondary"
              className="evidence-option"
              aria-pressed={evidenceIds.has(choice.id)}
              onClick={() => toggleEvidence(choice.id)}
            >
              {choice.display}
              {evidenceIds.has(choice.id) && (
                <span className="selected-badge" aria-hidden="true">
                  ✓ 선택됨
                </span>
              )}
            </ActionButton>
          ))}
        </div>
      </section>

      <ActionButton
        variant="primary"
        pulse
        disabled={!ready}
        onClick={() =>
          comparison !== null && onSubmit({ kind: "compare", comparison, evidenceChoiceIds: [...evidenceIds] })
        }
      >
        값 비교 확인
      </ActionButton>
    </div>
  );
}
