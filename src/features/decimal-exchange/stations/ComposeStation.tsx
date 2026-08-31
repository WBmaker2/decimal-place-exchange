import { useState } from "react";
import { ActionButton } from "../../../components/ActionButton";
import type { DecimalMission, LearnerResponse } from "../../../domain/types";
import { NotationChoices } from "../NotationChoices";
import { PlaceBox, PieceButton } from "../PlaceValueBoxes";

interface ComposeStationProps {
  readonly mission: DecimalMission;
  readonly onSubmit: (response: LearnerResponse) => void;
}

type Place = "tenths" | "hundredths";

const TRAY_ORDER: readonly string[] = ["t0", "h0", "t1", "h1", "t2", "h2", "h3"];

function kindOf(pieceId: string): Place {
  return pieceId.startsWith("t") ? "tenths" : "hundredths";
}

/** 소수로 쓰기 단계: 조각 상자의 조각을 자리 상자에 넣고 표기 카드를 고른다. */
export function ComposeStation({ mission, onSubmit }: ComposeStationProps) {
  const [placements, setPlacements] = useState<ReadonlyMap<string, Place>>(new Map());
  const [selectedPieceId, setSelectedPieceId] = useState<string | null>(null);
  const [choiceId, setChoiceId] = useState<string | null>(null);

  const unplaced = TRAY_ORDER.filter((pieceId) => !placements.has(pieceId));
  const placeSelected = (place: Place) => {
    if (selectedPieceId === null) return;
    setPlacements((previous) => new Map(previous).set(selectedPieceId, place));
    setSelectedPieceId(null);
  };
  const returnToTray = (pieceId: string) => {
    setPlacements((previous) => {
      const next = new Map(previous);
      next.delete(pieceId);
      return next;
    });
    setSelectedPieceId(null);
  };

  const placedTenths = [...placements.entries()].filter(([, place]) => place === "tenths");
  const placedHundredths = [...placements.entries()].filter(([, place]) => place === "hundredths");
  const ready = unplaced.length === 0 && choiceId !== null;

  return (
    <div className="station-body">
      <div role="group" aria-label="조각 상자" className="piece-tray">
        <p className="piece-tray-label">조각 상자</p>
        {unplaced.map((pieceId) => (
          <PieceButton
            key={pieceId}
            kind={kindOf(pieceId)}
            selected={selectedPieceId === pieceId}
            onToggle={() => setSelectedPieceId((previous) => (previous === pieceId ? null : pieceId))}
          />
        ))}
        {unplaced.length === 0 && <span className="piece-tray-empty">조각 상자를 모두 비웠어요.</span>}
      </div>

      <p className="phase-hint">조각을 먼저 고른 뒤, 놓을 자리를 눌러요.</p>
      <div className="place-targets" role="group" aria-label="조각을 놓을 자리">
        <ActionButton variant="secondary" disabled={selectedPieceId === null} onClick={() => placeSelected("tenths")}>
          십분의 일 자리(0.1)에 놓기
        </ActionButton>
        <ActionButton
          variant="secondary"
          disabled={selectedPieceId === null}
          onClick={() => placeSelected("hundredths")}
        >
          백분의 일 자리(0.01)에 놓기
        </ActionButton>
      </div>

      <div className="place-boxes">
        <PlaceBox kind="tenths">
          {placedTenths.map(([pieceId]) => (
            <PieceButton key={pieceId} kind={kindOf(pieceId)} onToggle={() => returnToTray(pieceId)} />
          ))}
          {placedTenths.length === 0 && <span className="place-box-empty">조각 0개</span>}
        </PlaceBox>
        <PlaceBox kind="hundredths">
          {placedHundredths.map(([pieceId]) => (
            <PieceButton key={pieceId} kind={kindOf(pieceId)} onToggle={() => returnToTray(pieceId)} />
          ))}
          {placedHundredths.length === 0 && <span className="place-box-empty">조각 0개</span>}
        </PlaceBox>
      </div>

      <NotationChoices choices={mission.choices} selectedId={choiceId} onSelect={setChoiceId} />

      <ActionButton
        variant="primary"
        disabled={!ready}
        onClick={() => {
          if (choiceId === null) return;
          const placed = { ones: 0, tenths: placedTenths.length, hundredths: placedHundredths.length };
          onSubmit({ kind: "compose", placed, choiceId });
        }}
      >
        답 확인하기
      </ActionButton>
    </div>
  );
}
