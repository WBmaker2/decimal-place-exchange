import { ActionButton } from "./ActionButton";

export function UpdateHistoryButton({ onClick }: { readonly onClick: () => void }) {
  return (
    <ActionButton variant="secondary" aria-haspopup="dialog" onClick={onClick}>
      업데이트 내역
    </ActionButton>
  );
}
