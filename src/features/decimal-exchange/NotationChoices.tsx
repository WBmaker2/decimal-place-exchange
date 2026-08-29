import { ActionButton } from "../../components/ActionButton";
import type { DecimalChoice } from "../../domain/types";

interface NotationChoicesProps {
  readonly choices: readonly DecimalChoice[];
  readonly selectedId: string | null;
  readonly onSelect: (choiceId: string) => void;
  /** 선택 상태를 외부에서 계산할 때 쓴다(순서·짝 단계). 없으면 selectedId 비교만 사용한다. */
  readonly isSelected?: (choiceId: string) => boolean;
}

/** 소수 표기 카드. 선택 상태는 체크·굵기·테두리·"선택됨" 글자와 aria-pressed로 함께 알린다. */
export function NotationChoices({ choices, selectedId, onSelect, isSelected }: NotationChoicesProps) {
  const selected = (choiceId: string) => (isSelected ? isSelected(choiceId) : selectedId === choiceId);
  return (
    <div role="group" aria-label="값 카드" className="notation-choices">
      {choices.map((choice) => {
        const isChosen = selected(choice.id);
        return (
          <ActionButton
            key={choice.id}
            variant="secondary"
            className={`notation-card${isChosen ? " notation-card--selected" : ""}`}
            aria-pressed={isChosen}
            onClick={() => onSelect(choice.id)}
          >
            <span className="notation-display">{choice.display}</span>
            {isChosen && (
              <span className="selected-badge" aria-hidden="true">
                ✓ 선택됨
              </span>
            )}
          </ActionButton>
        );
      })}
    </div>
  );
}
