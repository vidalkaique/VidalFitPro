import React, { Component, ErrorInfo, ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertTriangle, RefreshCw, Home, Bug, Clock, Monitor } from 'lucide-react';
import { toast } from 'sonner';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
  showRetry?: boolean;
  maxRetries?: number;
}

interface State {
  hasError: boolean;
  error?: Error;
  errorInfo?: ErrorInfo;
  retryCount: number;
  errorId: string;
}

// Enhanced logging service
class ErrorLogger {
  static log(error: Error, errorInfo: ErrorInfo, context?: any) {
    const errorData = {
      message: error.message,
      stack: error.stack,
      componentStack: errorInfo.componentStack,
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      url: window.location.href,
      userId: context?.userId,
      sessionId: this.getSessionId(),
      errorId: this.generateErrorId()
    };

    // Log to console in development
    if (process.env.NODE_ENV === 'development') {
      console.group('🚨 Error Boundary Caught Error');
      console.error('Error:', error);
      console.error('Error Info:', errorInfo);
      console.error('Context:', context);
      console.groupEnd();
    }

    // In production, send to monitoring service
    if (process.env.NODE_ENV === 'production') {
      this.sendToMonitoring(errorData);
    }

    return errorData.errorId;
  }

  private static getSessionId(): string {
    let sessionId = sessionStorage.getItem('sessionId');
    if (!sessionId) {
      sessionId = Date.now().toString(36) + Math.random().toString(36).substr(2);
      sessionStorage.setItem('sessionId', sessionId);
    }
    return sessionId;
  }

  private static generateErrorId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 5).toUpperCase();
  }

  private static async sendToMonitoring(errorData: any) {
    try {
      // Replace with your monitoring service (Sentry, LogRocket, etc.)
      await fetch('/api/errors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(errorData)
      });
    } catch (err) {
      console.error('Failed to send error to monitoring:', err);
    }
  }
}

class ErrorBoundary extends Component<Props, State> {
  private retryTimeoutId?: NodeJS.Timeout;

  constructor(props: Props) {
    super(props);
    this.state = { 
      hasError: false, 
      retryCount: 0,
      errorId: ''
    };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return {
      hasError: true,
      error
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    const errorId = ErrorLogger.log(error, errorInfo, {
      retryCount: this.state.retryCount,
      component: 'ErrorBoundary'
    });
    
    this.setState({
      error,
      errorInfo,
      errorId
    });

    // Call custom error handler if provided
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }

    // Show toast notification
    toast.error('Ocorreu um erro inesperado', {
      description: `ID do erro: ${errorId}`,
      action: {
        label: 'Relatar',
        onClick: () => this.reportError(error, errorInfo, errorId)
      }
    });
  }

  componentWillUnmount() {
    if (this.retryTimeoutId) {
      clearTimeout(this.retryTimeoutId);
    }
  }

  handleRetry = () => {
    const maxRetries = this.props.maxRetries || 3;
    
    if (this.state.retryCount >= maxRetries) {
      toast.error('Limite de tentativas excedido');
      return;
    }

    this.setState(prevState => ({ 
      hasError: false, 
      error: undefined, 
      errorInfo: undefined,
      retryCount: prevState.retryCount + 1
    }));

    toast.success('Tentando novamente...');
  };

  handleAutoRetry = () => {
    this.retryTimeoutId = setTimeout(() => {
      this.handleRetry();
    }, 3000);
    
    toast.info('Tentativa automática em 3 segundos...');
  };

  reportError = (error: Error, errorInfo: ErrorInfo, errorId: string) => {
    const subject = `Erro na aplicação - ${errorId}`;
    const body = `
Descreva o que você estava fazendo quando o erro ocorreu:


---
Informações técnicas:
ID do erro: ${errorId}
Mensagem: ${error.message}
Horário: ${new Date().toLocaleString()}
URL: ${window.location.href}
    `;
    
    const mailtoUrl = `mailto:support@vddvidalfitpro.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.open(mailtoUrl);
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      const { showRetry = true, maxRetries = 3 } = this.props;
      const canRetry = this.state.retryCount < maxRetries;

      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
          <Card className="max-w-lg w-full">
            <CardHeader className="text-center">
              <div className="flex justify-center mb-4">
                <div className="bg-red-100 p-3 rounded-full">
                  <AlertTriangle className="w-8 h-8 text-red-600" />
                </div>
              </div>
              <CardTitle className="text-xl text-gray-900">
                Oops! Algo deu errado
              </CardTitle>
              <CardDescription>
                Ocorreu um erro inesperado na aplicação. Nossa equipe foi notificada.
              </CardDescription>
            </CardHeader>
            
            <CardContent className="space-y-4">
              {/* Error ID */}
              <div className="bg-gray-50 p-3 rounded-lg text-center">
                <p className="text-sm text-gray-600">ID do erro:</p>
                <code className="text-sm font-mono font-bold text-gray-900">
                  {this.state.errorId}
                </code>
              </div>

              {/* Action Buttons */}
              <div className="space-y-3">
                {showRetry && canRetry && (
                  <Button onClick={this.handleRetry} className="w-full">
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Tentar Novamente ({maxRetries - this.state.retryCount} restantes)
                  </Button>
                )}
                
                {!canRetry && showRetry && (
                  <Button onClick={this.handleAutoRetry} variant="outline" className="w-full">
                    <Clock className="w-4 h-4 mr-2" />
                    Tentativa Automática
                  </Button>
                )}
                
                <Button 
                  variant="outline" 
                  onClick={() => window.location.href = '/'}
                  className="w-full"
                >
                  <Home className="w-4 h-4 mr-2" />
                  Voltar ao Início
                </Button>
                
                <Button 
                  variant="ghost" 
                  onClick={() => this.reportError(
                    this.state.error!, 
                    this.state.errorInfo!, 
                    this.state.errorId
                  )}
                  className="w-full"
                >
                  <Bug className="w-4 h-4 mr-2" />
                  Relatar Problema
                </Button>
              </div>

              {/* Additional Info */}
              <div className="text-center pt-4 border-t">
                <div className="flex items-center justify-center space-x-4 text-xs text-gray-500">
                  <div className="flex items-center space-x-1">
                    <Clock className="w-3 h-3" />
                    <span>{new Date().toLocaleString()}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Monitor className="w-3 h-3" />
                    <span>v{import.meta.env.VITE_APP_VERSION || '1.0.0'}</span>
                  </div>
                </div>
              </div>
            </CardContent>
            
            {/* Development Details */}
            {process.env.NODE_ENV === 'development' && this.state.error && (
              <CardContent className="border-t bg-gray-50">
                <details className="text-left">
                  <summary className="cursor-pointer text-sm text-gray-600 hover:text-gray-800 font-medium mb-2">
                    🔧 Detalhes de Desenvolvimento
                  </summary>
                  <div className="space-y-2">
                    <div>
                      <p className="text-xs font-medium text-gray-700">Erro:</p>
                      <pre className="text-xs bg-red-50 p-2 rounded border overflow-auto max-h-32">
                        {this.state.error.message}
                      </pre>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-gray-700">Stack Trace:</p>
                      <pre className="text-xs bg-gray-100 p-2 rounded border overflow-auto max-h-32">
                        {this.state.error.stack}
                      </pre>
                    </div>
                    {this.state.errorInfo?.componentStack && (
                      <div>
                        <p className="text-xs font-medium text-gray-700">Component Stack:</p>
                        <pre className="text-xs bg-blue-50 p-2 rounded border overflow-auto max-h-32">
                          {this.state.errorInfo.componentStack}
                        </pre>
                      </div>
                    )}
                  </div>
                </details>
              </CardContent>
            )}
          </Card>
        </div>
      );
    }

    return this.props.children;
  }
}

// HOC for component-level error boundaries
function withErrorBoundary<P extends object>(
  Component: React.ComponentType<P>,
  errorBoundaryProps?: Omit<Props, 'children'>
) {
  const WrappedComponent: React.FC<P> = (props) => (
    <ErrorBoundary {...errorBoundaryProps}>
      <Component {...props} />
    </ErrorBoundary>
  );
  
  WrappedComponent.displayName = `withErrorBoundary(${Component.displayName || Component.name})`;
  
  return WrappedComponent;
}

export { ErrorBoundary, withErrorBoundary, ErrorLogger };
