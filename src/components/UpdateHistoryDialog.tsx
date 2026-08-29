import { ModalDialog } from "./ModalDialog";
import { UPDATE_HISTORY } from "../update/updateHistory";

interface UpdateHistoryDialogProps {
  readonly open: boolean;
  readonly onClose: () => void;
}

export function UpdateHistoryDialog({ open, onClose }: UpdateHistoryDialogProps) {
  return (
    <ModalDialog open={open} onClose={onClose} title="업데이트 내역">
      <ul className="update-list">
        {UPDATE_HISTORY.map((entry) => (
          <li key={`${entry.date}-${entry.title}`}>
            <p className="update-date">
              <strong>{entry.date}</strong> — {entry.title}
            </p>
            <ul>
              {entry.details.map((detail) => (
                <li key={detail}>{detail}</li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </ModalDialog>
  );
}
