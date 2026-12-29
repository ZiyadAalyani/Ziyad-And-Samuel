import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback: ReactNode;
}

interface State {
  hasError: boolean;
}

export class CanvasErrorBoundary extends Component<Props, State> {
  public state: State = { hasError: false };

  public static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, info: ErrorInfo): void {
    console.warn('3D Auditorium fallback activated:', error.message, info.componentStack);
  }

  public render(): ReactNode {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

let cachedWebGLSupport: boolean | null = null;

/**
 * Probes WebGL availability ONCE per session and immediately releases the probe context
 * so browsers never exhaust their active WebGL context cap during navigation.
 */
export const detectWebGLSupport = (): boolean => {
  if (cachedWebGLSupport !== null) return cachedWebGLSupport;
  if (typeof window === 'undefined' || !window.WebGLRenderingContext) {
    cachedWebGLSupport = false;
    return false;
  }

  try {
    const canvas = document.createElement('canvas');
    const gl = (canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext('webgl', { failIfMajorPerformanceCaveat: false })) as
      | WebGLRenderingContext
      | WebGL2RenderingContext
      | null;

    cachedWebGLSupport = Boolean(gl);
    if (gl) {
      const loseCtx = gl.getExtension('WEBGL_lose_context');
      loseCtx?.loseContext();
    }
  } catch {
    cachedWebGLSupport = false;
  }

  return cachedWebGLSupport;
};
