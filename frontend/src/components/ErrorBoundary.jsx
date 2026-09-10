import React from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';
import smvecLogo from '../assets/smvec-logo.svg';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('[SMVEC LMS] Application Error caught by ErrorBoundary:', error, errorInfo);
    this.setState({ errorInfo });
  }

  handleReload = () => {
    window.location.reload();
  };

  handleGoHome = () => {
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="d-flex align-items-center justify-content-center py-5 px-3" style={{ minHeight: '80vh', backgroundColor: '#f8fafc' }}>
          <div className="smvec-card p-4 p-md-5 text-center bg-white shadow-md border" style={{ maxWidth: '560px', width: '100%' }}>
            <div className="bg-white p-2 rounded d-inline-flex align-items-center mb-3 shadow-sm border">
              <img src={smvecLogo} alt="SMVEC Logo" style={{ height: '50px', width: 'auto' }} />
            </div>
            
            <div className="d-flex align-items-center justify-content-center gap-2 mb-2 text-warning">
              <AlertTriangle size={24} className="text-danger" />
              <h4 className="fw-bold text-slate-900 mb-0">Unable to display this view</h4>
            </div>

            <p className="text-muted small mb-4">
              A rendering error occurred in this module. The application caught the exception to prevent a complete crash.
            </p>

            <div className="d-flex flex-wrap gap-2 justify-content-center mb-4">
              <button onClick={this.handleReload} className="btn btn-smvec-primary btn-sm px-3 d-inline-flex align-items-center gap-1.5 fw-bold">
                <RefreshCw size={15} /> Reload Application
              </button>
              <button onClick={this.handleGoHome} className="btn btn-smvec-outline btn-sm px-3 d-inline-flex align-items-center gap-1.5 fw-bold">
                <Home size={15} /> Go to Home Catalog
              </button>
            </div>

            {this.state.error && (
              <details className="text-start mt-3 p-3 bg-light rounded border text-secondary small" style={{ maxHeight: '180px', overflowY: 'auto' }}>
                <summary className="fw-bold text-slate-700 cursor-pointer mb-1">Technical Error Details</summary>
                <code className="d-block text-danger mt-2" style={{ fontSize: '0.8rem', whiteSpace: 'pre-wrap' }}>
                  {this.state.error.toString()}
                </code>
              </details>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
