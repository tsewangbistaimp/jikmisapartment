import * as React from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

interface Props {
  children: React.ReactNode;
}

interface State {
  error: Error | null;
}

/** Catches any render-time crash anywhere on the site (a bad realtime
 *  subscription, an unexpected API response shape, a bug in a page) and
 *  shows a recoverable screen instead of React's default behavior of
 *  unmounting the whole tree into a blank white page with no way to
 *  recover short of already knowing to hit refresh. */
export class ErrorBoundary extends React.Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    // eslint-disable-next-line no-console
    console.error("Jikmis Apartment site crashed:", error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <div className="flex min-h-screen items-center justify-center bg-page px-4 text-center">
        <div className="max-w-md">
          <span className="icon-circle mx-auto size-18 [&>svg]:size-8"><AlertTriangle /></span>
          <h1 className="type-card mt-5 text-ink-900">Something went wrong</h1>
          <p className="type-body mt-2 text-slate-500">
            This page hit an unexpected error — often a one-off. Reloading almost always fixes it.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="mt-6 inline-flex h-13 items-center gap-2 rounded-full bg-gold-500 px-6 text-base font-semibold tracking-[-0.01em] text-white transition hover:bg-gold-600 active:scale-[0.97]"
          >
            <RefreshCw className="h-4 w-4" /> Reload page
          </button>
        </div>
      </div>
    );
  }
}
