import { Component, type ErrorInfo, type ReactNode } from "react";
import { ActionButton } from "../components/ActionButton";

interface ErrorBoundaryState {
  readonly hasError: boolean;
}

/** 기술 정보는 화면에 노출하지 않고 어린이용 안내와 다시 시작만 제공한다(계획 §11). */
export class ErrorBoundary extends Component<{ readonly children: ReactNode }, ErrorBoundaryState> {
  override state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  override componentDidCatch(_error: unknown, _info: ErrorInfo): void {
    // 화면에는 아무것도 노출하지 않는다.
  }

  override render(): ReactNode {
    if (this.state.hasError) {
      return (
        <section className="screen" aria-labelledby="error-heading">
          <h1 id="error-heading">활동을 다시 불러오지 못했어요.</h1>
          <p>처음부터 다시 시작할 수 있어요.</p>
          <ActionButton variant="primary" onClick={() => window.location.reload()}>
            처음부터 다시 하기
          </ActionButton>
        </section>
      );
    }
    return this.props.children;
  }
}
