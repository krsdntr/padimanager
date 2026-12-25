import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: null };
  props: Props;

  constructor(props: Props) {
    super(props);
    this.props = props;
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('PadiManager ErrorBoundary:', error, errorInfo);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-stone-50 p-6">
          <div className="w-full max-w-md rounded-3xl border border-stone-200 bg-white p-6 text-center shadow-lg">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-600">
              <AlertTriangle size={28} />
            </div>
            <h1 className="mb-2 text-xl font-bold text-stone-900">
              Terjadi Gangguan Aplikasi
            </h1>
            <p className="mb-6 text-sm leading-relaxed text-stone-500">
              Maaf, aplikasi mengalami kesalahan yang tidak terduga. Data pertanian Anda tetap tersimpan aman di perangkat ini.
            </p>
            <button
              onClick={this.handleReload}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-emerald-700"
            >
              <RotateCcw size={16} />
              Muat Ulang Aplikasi
            </button>
            {this.state.error && (
              <details className="mt-5 rounded-xl bg-stone-50 p-3 text-left text-xs text-stone-500">
                <summary className="cursor-pointer font-semibold text-stone-600">
                  Detail Teknis
                </summary>
                <pre className="mt-2 overflow-x-auto whitespace-pre-wrap break-words font-mono text-[11px] text-red-600">
                  {this.state.error.message}
                  {this.state.error.stack ? `\n\n${this.state.error.stack}` : ''}
                </pre>
              </details>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
