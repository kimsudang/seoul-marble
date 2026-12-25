// 화면 안 확인 상자. 브라우저 기본 창(confirm) 대신 디자인에 맞춰 그린다. (작업 08 D-9)
import { useEffect, useRef } from "react";
import styles from "./ConfirmDialog.module.css";

type ConfirmDialogProps = {
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
};

export function ConfirmDialog({
  message,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const cancelButtonRef = useRef<HTMLButtonElement>(null);

  // 열리면 [취소]에 초점을 둔다. 실수로 Enter를 눌러도 그만두지 않게.
  useEffect(() => {
    cancelButtonRef.current?.focus();
  }, []);

  return (
    <div className={styles.overlay}>
      <div
        className={styles.dialog}
        role="alertdialog"
        aria-modal="true"
        aria-label={message}
      >
        <p className={styles.message}>{message}</p>
        <div className={styles.buttons}>
          <button type="button" className={styles.primary} onClick={onConfirm}>
            {confirmLabel}
          </button>
          <button
            ref={cancelButtonRef}
            type="button"
            className={styles.secondary}
            onClick={onCancel}
          >
            {cancelLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
