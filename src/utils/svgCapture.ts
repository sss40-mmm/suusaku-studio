import React from 'react';
import { createRoot } from 'react-dom/client';
import { DiagramSpec } from '../types/test';
import { ExamDiagram } from '../components/diagrams/ExamDiagram';

export interface CapturedDiagramPng {
  data: Uint8Array;
  widthPx: number;
  heightPx: number;
}

/**
 * Renders any SVG-based DiagramSpec offscreen and rasterizes it at 3x resolution (~300dpi)
 * into a crisp white-background PNG Uint8Array for zero-drift embedding in Microsoft Word.
 */
export async function captureDiagramAsPng(
  spec: DiagramSpec,
  label: string | undefined,
  showSolution: boolean
): Promise<CapturedDiagramPng | null> {
  // Frequency tables and inverse tables are exported as native Word tables for razor-sharp text
  if (spec.kind === 'frequency_table' || spec.kind === 'inverse_table') {
    return null;
  }

  const host = document.createElement('div');
  host.style.position = 'fixed';
  host.style.left = '-99999px';
  host.style.top = '0';
  host.style.background = '#FFFFFF';
  host.style.padding = '4px';
  host.style.pointerEvents = 'none';
  document.body.appendChild(host);

  const root = createRoot(host);
  try {
    root.render(
      React.createElement(ExamDiagram, {
        spec,
        label: '',
        showSolution,
        diagramId: 'offscreen-capture',
      })
    );

    // Wait two animation frames for React commit & layout
    await new Promise<void>((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
    );

    const svgEl = host.querySelector('svg');
    if (!svgEl) return null;

    // Ensure explicit namespace & dimensions on cloned SVG
    const clone = svgEl.cloneNode(true) as SVGSVGElement;
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');

    let vbW = 240;
    let vbH = 180;
    const viewBox = clone.getAttribute('viewBox');
    if (viewBox) {
      const parts = viewBox.trim().split(/[\s,]+/).map(Number);
      if (parts.length === 4 && parts[2] > 0 && parts[3] > 0) {
        vbW = parts[2];
        vbH = parts[3];
      }
    } else {
      const attrW = Number(clone.getAttribute('width'));
      const attrH = Number(clone.getAttribute('height'));
      if (attrW > 0 && attrH > 0) {
        vbW = attrW;
        vbH = attrH;
      }
    }

    // Inline computed font-family on SVG text elements so standalone SVG renders identically
    clone.querySelectorAll('text').forEach((t) => {
      if (!t.getAttribute('font-family')) {
        t.setAttribute(
          'font-family',
          '"BIZ UDPGothic", "Yu Gothic", "Meiryo", sans-serif'
        );
      }
    });

    // If a caption label was requested and not drawn externally, keep clean SVG dimensions
    void label;

    clone.setAttribute('width', String(vbW));
    clone.setAttribute('height', String(vbH));

    const svgStr = new XMLSerializer().serializeToString(clone);
    const svgBlob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);

    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = (e) => reject(e);
        image.src = url;
      });

      const dpiScale = 3; // 3x scale (~288–300dpi crisp print output in Word)
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(vbW * dpiScale);
      canvas.height = Math.round(vbH * dpiScale);

      const ctx = canvas.getContext('2d');
      if (!ctx) return null;

      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.scale(dpiScale, dpiScale);
      ctx.drawImage(img, 0, 0, vbW, vbH);

      const pngBlob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((b) => resolve(b), 'image/png')
      );
      if (!pngBlob) return null;

      const arrayBuf = await pngBlob.arrayBuffer();
      return {
        data: new Uint8Array(arrayBuf),
        widthPx: vbW,
        heightPx: vbH,
      };
    } finally {
      URL.revokeObjectURL(url);
    }
  } catch {
    return null;
  } finally {
    root.unmount();
    if (host.parentNode) host.parentNode.removeChild(host);
  }
}
