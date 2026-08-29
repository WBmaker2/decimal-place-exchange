import type { ButtonHTMLAttributes, ReactNode } from "react";

interface ActionButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  readonly variant?: "primary" | "secondary";
  /** 계획 §10: 필수 다음 행동 두 개(열 개 교환하기, 값 비교 확인)에만 true. */
  readonly pulse?: boolean;
  readonly children: ReactNode;
}

export function ActionButton({ variant = "secondary", pulse = false, children, className, type, ...rest }: ActionButtonProps) {
  const classes = ["action-button", `action-button--${variant}`, pulse ? "gi-pulse" : "", className ?? ""]
    .filter(Boolean)
    .join(" ");
  return (
    <button type={type ?? "button"} className={classes} {...(pulse ? { "data-required": "true" } : {})} {...rest}>
      {children}
    </button>
  );
}
