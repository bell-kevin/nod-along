import { Component } from 'react';
import type { ReactNode } from 'react';

/** If a screen ever breaks, offers a way back in instead of a blank page. */
export class ErrorScreen extends Component<{ children: ReactNode }, { broken: boolean }> {
  state = { broken: false };

  static getDerivedStateFromError() {
    return { broken: true };
  }

  render() {
    if (!this.state.broken) return this.props.children;
    return (
      <div className="app">
        <main className="screen">
          <div className="middle">
            <h1>Something went wrong</h1>
            <p>Your players, scores and round are saved. Reload to pick up where you were.</p>
          </div>
          <button type="button" className="btn btn-main btn-big" onClick={() => window.location.reload()}>
            Reload
          </button>
        </main>
      </div>
    );
  }
}
