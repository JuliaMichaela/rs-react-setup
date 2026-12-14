import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

// The one class component in the app: hooks cannot catch errors thrown while rendering.
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, info.componentStack);
  }

  handleReset = () => {
    this.setState({ hasError: false });
  };

  render() {
    if (this.state.hasError) {
      return (
        <section role="alert" className="panel fallback">
          <h2>Что-то пошло не так</h2>
          <p>
            Эта часть приложения не смогла отобразиться. Нажмите «Восстановить», чтобы попробовать
            снова.
          </p>
          <button type="button" onClick={this.handleReset}>
            Восстановить
          </button>
        </section>
      );
    }
    return this.props.children;
  }
}
