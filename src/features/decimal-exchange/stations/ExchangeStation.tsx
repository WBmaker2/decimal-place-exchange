import { useState } from "react";
import { ActionButton } from "../../../components/ActionButton";
import type { LearnerResponse } from "../../../domain/types";
import { PieceVisual, PlaceBox, PieceButton } from "../PlaceValueBoxes";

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

  const selectedCount = selected.size;

  return (
    <div className="station-body">
      <div className="exchange-input">
        <div className="exchange-input-heading">
          <div>
            <p className="eyebrow">교환 창구에 조각 모으기</p>
            <p className="selection-counter" aria-live="polite">고른 조각: {selected.size}개 / 10개</p>
          </div>
          <span className="selection-goal">10개가 목표</span>
        </div>
        <PlaceBox kind="tenths">
          {PIECE_IDS.map((pieceId) => (
            <PieceButton
              key={pieceId}
              kind="tenths"
              selected={selected.has(pieceId)}
              onToggle={() => toggle(pieceId)}
            />
          ))}
        </PlaceBox>
      </div>
      <div className="exchange-diagram" role="group" aria-label="교환 전과 교환 후 모형">
        <div className="exchange-snapshot exchange-snapshot--before">
          <p className="snapshot-label">교환 전</p>
          <div className="snapshot-box">
            <span className="snapshot-box-label">0.1 자리</span>
            <div className="snapshot-pieces">
              {Array.from({ length: selectedCount }, (_, index) => <PieceVisual key={index} kind="tenths" />)}
              {selectedCount === 0 && <span className="place-box-empty">아직 고른 조각이 없어요</span>}
            </div>
          </div>
          <strong className="snapshot-value">0.1 × {selectedCount} = {(selectedCount * 10) / 100}</strong>
        </div>
        <div className="exchange-arrow" aria-hidden="true">→</div>
        <div className="exchange-snapshot exchange-snapshot--after">
          <p className="snapshot-label">교환 후</p>
          <div className="snapshot-box">
            <span className="snapshot-box-label">1 자리</span>
            <div className="snapshot-pieces">
              {complete ? <PieceVisual kind="ones" /> : <span className="place-box-empty">열 개가 모이면 1 조각</span>}
            </div>
          </div>
          <strong className="snapshot-value">{complete ? "1 × 1 = 1" : "아직 교환 전이에요"}</strong>
        </div>
      </div>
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
