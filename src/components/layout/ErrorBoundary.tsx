import React from 'react';

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-[#FAF6EE] px-6 text-center text-[#2B2118]">
          <div className="w-full max-w-[320px] rounded-3xl border border-[#E2D6C5] bg-white p-6 shadow-lg">
            <h1 className="font-display text-2xl font-semibold">Keepsake paused</h1>
            <p className="mt-2 text-xs leading-relaxed text-[#6E5D4F]">
              Something unexpected happened on this screen. Your saved memories are safe on your device.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 w-full rounded-2xl bg-[#C05A3F] py-3 text-xs font-semibold text-white"
            >
              Reload Keepsake
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
