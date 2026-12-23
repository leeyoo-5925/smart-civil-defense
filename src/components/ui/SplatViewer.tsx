import { useEffect, useRef } from 'react';

interface SplatViewerProps {
  url: string;
  cameraPosition?: readonly [number, number, number];
  cameraLookAt?: readonly [number, number, number];
  onReady?: () => void;
  onProgress?: (percent: number) => void;
  onError?: (message: string) => void;
}

/** 3DGS 高斯泼溅模型查看器（Three.js + OrbitControls） */
export default function SplatViewer({
  url,
  cameraPosition = [0, 1.62, 7.4],
  cameraLookAt = [0, 1.45, -8],
  onReady,
  onProgress,
  onError,
}: SplatViewerProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const callbacksRef = useRef({ onReady, onProgress, onError });
  callbacksRef.current = { onReady, onProgress, onError };

  useEffect(() => {
    let cancelled = false;
    let viewer: import('@mkkellogg/gaussian-splats-3d').Viewer | null = null;
    let container: HTMLDivElement | null = null;
    const host = hostRef.current;

    (async () => {
      try {
        const mod = await import('@mkkellogg/gaussian-splats-3d');
        if (cancelled || !host) return;

        // 库的 dispose() 会执行 document.body.removeChild(rootElement)，
        // 因此用自建容器承载 canvas，卸载前再把它交还给 body
        container = document.createElement('div');
        container.style.width = '100%';
        container.style.height = '100%';
        host.appendChild(container);

        viewer = new mod.Viewer({
          rootElement: container,
          selfDrivenMode: true,
          useBuiltInControls: true,
          sharedMemoryForWorkers: false,
          cameraUp: [0, 1, 0],
          initialCameraPosition: [...cameraPosition],
          initialCameraLookAt: [...cameraLookAt],
          logLevel: mod.LogLevel.None,
          maxScreenSpaceSplatSize: 96,
        });

        await viewer.addSplatScene(url, {
          showLoadingUI: false,
          splatAlphaRemovalThreshold: 4,
          onProgress: (percent: number) => callbacksRef.current.onProgress?.(Math.round(percent)),
        });

        if (cancelled || !viewer) return;
        viewer.start();
        callbacksRef.current.onReady?.();
      } catch (error) {
        if (cancelled) return;
        callbacksRef.current.onError?.(error instanceof Error ? error.message : '模型加载失败');
      }
    })();

    return () => {
      cancelled = true;
      if (!container) return;
      if (!viewer) {
        container.remove();
        return;
      }
      container.style.display = 'none';
      document.body.appendChild(container);
      void Promise.resolve(viewer.dispose()).catch(() => undefined);
    };
  }, [url]);

  return <div ref={hostRef} className="re-splat-host" />;
}
