import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
  /** Optional label shown in the fallback, e.g. "Company overview page". */
  label?: string;
}

interface State {
  error: Error | null;
}

/**
 * Top-level (and per-section) React error boundary.
 *
 * Without it, any render-time exception anywhere in the app blanks the whole
 * console. With it, the failure is contained: the user sees what broke, can
 * retry the section, or jump back to a working page — and the error is
 * logged for debugging.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // Keep a breadcrumb for debugging; never leak key material into logs.
    // eslint-disable-next-line no-console
    console.error(`[QIROVA dashboard] Unhandled UI error${this.props.label ? ` in ${this.props.label}` : ''}:`, error, info.componentStack);
  }

  private retry = () => this.setState({ error: null });

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    return (
      <div className="error-boundary">
        <div className="error-boundary-card" role="alert">
          <div className="row mb" style={{ gap: 10 }}>
            <span className="error-boundary-icon" aria-hidden>⚠</span>
            <div>
              <h2 style={{ margin: 0, fontSize: 17 }}>
                {this.props.label ? `Something broke in ${this.props.label}` : 'Something went wrong'}
              </h2>
              <p className="muted small" style={{ margin: '2px 0 0' }}>
                The rest of the console is still working — this section failed to render.
              </p>
            </div>
          </div>
          <pre className="json error-boundary-detail">{error.message || String(error)}</pre>
          <div className="row wrap mt">
            <button className="btn primary" onClick={this.retry}>Try again</button>
            <button className="btn" onClick={() => { window.location.hash = '#/overview'; this.retry(); }}>
              Back to overview
            </button>
            <button className="btn ghost" onClick={() => window.location.reload()}>
              Reload page
            </button>
          </div>
        </div>
      </div>
    );
  }
}