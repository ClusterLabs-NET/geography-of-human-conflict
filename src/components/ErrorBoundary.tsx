import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null
    };
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      const errorMessage = this.state.error?.message || 'An unexpected error occurred.';

      return (
        <div className="flex flex-col items-center justify-center min-h-screen p-6 bg-gray-50 font-sans">
          <div className="w-full max-w-lg p-8 bg-white shadow-xl rounded-3xl">
            <h2 className="mb-4 text-2xl font-bold text-red-600">Something went wrong</h2>
            <div className="p-4 mb-6 overflow-auto text-sm text-gray-700 bg-red-50 rounded-xl max-h-64">
              {errorMessage}
            </div>
            <button
              onClick={() => window.location.reload()}
              className="w-full px-6 py-3 font-medium text-white transition-colors bg-black rounded-xl hover:bg-gray-800"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
