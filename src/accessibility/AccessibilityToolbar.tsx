import { ActionButton } from "../components/ActionButton";

interface AccessibilityToolbarProps {
  readonly largeText: boolean;
  readonly reduceMotion: boolean;
  readonly onToggleLargeText: () => void;
  readonly onToggleReduceMotion: () => void;
}

/** 글자 크게·모션 줄이기. 운영체제 설정과 별개로 학생이 직접 고를 수 있다. */
export function AccessibilityToolbar({
  largeText,
  reduceMotion,
  onToggleLargeText,
  onToggleReduceMotion,
}: AccessibilityToolbarProps) {
  return (
    <div role="group" aria-label="화면 설정" className="accessibility-toolbar">
      <ActionButton variant="secondary" aria-pressed={largeText} onClick={onToggleLargeText}>
        글자 크게
      </ActionButton>
      <ActionButton variant="secondary" aria-pressed={reduceMotion} onClick={onToggleReduceMotion}>
        모션 줄이기
      </ActionButton>
    </div>
  );
}
