import { useState } from "react";
import { ActionButton } from "../../../components/ActionButton";
import type { LearnerResponse } from "../../../domain/types";
import { PlaceBox, PieceButton } from "../PlaceValueBoxes";

interface ExchangeStationProps {
  readonly onSubmit: (response: LearnerResponse) => void;
}

const PIECE_IDS = Array.from({ length: 10 }, (_, index) => `t${index}`);

/** 교환 창구 단계: 조각 열 개를 고르고 열 개 교환하기 버튼으로 바꾼다. */
export function ExchangeStation({ onSubmit }: ExchangeStationProps) {
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());

  const toggle = (pieceId: string) => {
    setSelected((previous) => {
      const next = new Set(previous);
      if (next.has(pieceId)) next.delete(pieceId);
      else next.add(pieceId);
      return next;
    });
  };

  const complete = selected.size === 10;

  return (
    <div className="station-body">
      <p className="selection-counter">고른 조각: {selected.size}개 / 10개</p>
      <PlaceBox kind="tenths">
        {PIECE_IDS.map((pieceId) => (
          <PieceButton
            key={pieceId}
            kind="tenths"
            pieceId={pieceId}
            selected={selected.has(pieceId)}
            onToggle={() => toggle(pieceId)}
          />
        ))}
      </PlaceBox>
      <PlaceBox kind="ones">
        <span className="place-box-empty">여기에 모아요</span>
      </PlaceBox>
      <ActionButton
        variant="primary"
        pulse
        disabled={!complete}
        onClick={() => onSubmit({ kind: "exchange", selected: { ones: 0, tenths: 10, hundredths: 0 } })}
      >
        열 개 교환하기
      </ActionButton>
    </div>
  );
}
