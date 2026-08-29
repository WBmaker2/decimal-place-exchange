import type { ReactNode } from "react";
import type { PlaceParts } from "../../domain/decimalModel";

export type PieceKind = "ones" | "tenths" | "hundredths";

export const PLACE_BOX_ARIA: Record<PieceKind, string> = {
  ones: "일의 자리 상자",
  tenths: "십분의 일 자리 상자",
  hundredths: "백분의 일 자리 상자",
};

const PLACE_BOX_LABELS: Record<PieceKind, string> = {
  ones: "일의 자리(1)",
  tenths: "십분의 일 자리(0.1)",
  hundredths: "백분의 일 자리(0.01)",
};

const PIECE_TEXTS: Record<PieceKind, string> = {
  ones: "1",
  tenths: "0.1",
  hundredths: "0.01",
};

const PIECE_ARIA: Record<PieceKind, string> = {
  ones: "1 조각",
  tenths: "0.1 조각",
  hundredths: "0.01 조각",
};

/** 자리 조각의 모양. 크기·무늬·글자 라벨을 함께 쓰고 색만으로 구분하지 않는다(계획 §10). */
function PieceVisual({ kind }: { readonly kind: PieceKind }) {
  return <span aria-hidden="true" className={`piece piece--${kind}`}>{PIECE_TEXTS[kind]}</span>;
}

interface PieceButtonProps {
  readonly kind: PieceKind;
  readonly pieceId: string;
  readonly selected?: boolean;
  readonly onToggle?: () => void;
}

export function PieceButton({ kind, pieceId, selected = false, onToggle }: PieceButtonProps) {
  return (
    <button
      type="button"
      className={`piece-holder${selected ? " piece-holder--selected" : ""}`}
      aria-pressed={selected}
      aria-label={PIECE_ARIA[kind]}
      onClick={onToggle}
    >
      <PieceVisual kind={kind} />
    </button>
  );
}

export function PlaceBox({ kind, children }: { readonly kind: PieceKind; readonly children: ReactNode }) {
  return (
    <div role="group" aria-label={PLACE_BOX_ARIA[kind]} className={`place-box place-box--${kind}`}>
      <p className="place-box-label">{PLACE_BOX_LABELS[kind]}</p>
      <div className="place-box-pieces">{children}</div>
    </div>
  );
}

/** 읽기 전용 자리 상자 묶음. 관찰·예측·비교 화면에서 모형을 보여 준다. */
export function ReadOnlyBoxes({ model }: { readonly model: PlaceParts }) {
  const counts: Record<PieceKind, number> = {
    ones: model.ones,
    tenths: model.tenths,
    hundredths: model.hundredths,
  };
  return (
    <div className="place-boxes">
      {(["ones", "tenths", "hundredths"] as const).map((kind) => (
        <PlaceBox key={kind} kind={kind}>
          {Array.from({ length: counts[kind] }, (_, index) => (
            <PieceVisual key={`${kind}-${index}`} kind={kind} />
          ))}
          {counts[kind] === 0 && <span className="place-box-empty">조각 0개</span>}
        </PlaceBox>
      ))}
    </div>
  );
}
