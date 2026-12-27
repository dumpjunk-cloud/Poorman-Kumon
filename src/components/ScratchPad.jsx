import React, { useState, useEffect, useRef } from 'react';

// Simple inline scratch pad. Uses a canvas that draws as the user
// moves the mouse or finger. Supports pen and eraser tools, and preserves
// drawing on resize by keeping an offscreen snapshot.

export default React.forwardRef(function ScratchPad({ tool = 'pen' }, ref) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const drawing = useRef(false);
  const offscreenRef = useRef(null); // prev snapshot for resize-preserve
  const eraserCircleRef = useRef(null); // overlay div for eraser visualization
  const pointerPos = useRef({ x: 0, y: 0 }); // track pointer pos for eraser circle

  // Resize canvas to fill the container and handle high‑dpi screens.
  const resizeCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const container = containerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;

    // Preserve existing drawing: render old offscreen onto new canvas
    const prevCanvas = offscreenRef.current;
    if (prevCanvas) {
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      const ctx = canvas.getContext('2d');
      ctx.scale(dpr, dpr);
      ctx.drawImage(prevCanvas, 0, 0, rect.width, rect.height);
    } else {
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
    }

    // Store a new offscreen snapshot for future resizes
    const offscreen = document.createElement('canvas');
    offscreen.width = canvas.width;
    offscreen.height = canvas.height;
    offscreen.getContext('2d').drawImage(canvas, 0, 0);
    offscreenRef.current = offscreen;
  };

  useEffect(() => {
    resizeCanvas();
    const ro = new ResizeObserver(resizeCanvas);
    if (containerRef.current) ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, []);

  const getCoords = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const updateEraserCircle = (e) => {
    if (!containerRef.current || !eraserCircleRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    pointerPos.current = { x, y };
    const circle = eraserCircleRef.current;
    circle.style.left = `${x - 8}px`; // 16px diameter / 2
    circle.style.top = `${y - 8}px`;
    circle.style.display = 'block';
  };

  const hideEraserCircle = () => {
    if (eraserCircleRef.current) {
      eraserCircleRef.current.style.display = 'none';
    }
  };

  const startDrawing = (e) => {
    e.preventDefault();
    e.stopPropagation();
    drawing.current = true;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const coords = getCoords(e);
    if (!coords) return;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;

    if (tool === 'eraser') {
      // Widen stroke to 16px for eraser
      ctx.lineWidth = 16 * dpr;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.globalCompositeOperation = 'destination-out';
    } else {
      ctx.lineWidth = 3 * dpr;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = '#000';
    }
    ctx.moveTo(coords.x, coords.y);
  };

  const draw = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!drawing.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const coords = getCoords(e);
    if (!coords) return;
    const ctx = canvas.getContext('2d');
    ctx.lineTo(coords.x, coords.y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    drawing.current = false;
  };

  // Single-tap erase: when the user taps (without dragging) on the canvas,
  // erase a small circular area under the tap point.
  const handleTap = (e) => {
    // Only process taps when the eraser tool is active
    if (tool !== 'eraser') return;
    // Ignore if this was part of a drag (drawing.current would be true)
    const canvas = canvasRef.current;
    if (!canvas) return;
    const coords = getCoords(e);
    if (!coords) return;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;

    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    // Erase a 16px diameter circle at the tap point
    ctx.arc(coords.x, coords.y, 8 * dpr, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);
    // Also update the offscreen snapshot
    const offscreen = document.createElement('canvas');
    offscreen.width = canvas.width;
    offscreen.height = canvas.height;
    offscreenRef.current = offscreen;
  };

  // Expose clear() to parent via ref
  React.useImperativeHandle(ref, () => ({ clear: clearCanvas }));

  const isEraser = tool === 'eraser';

  return (
    <div className="inline-canvas-wrapper" ref={containerRef}>
      <canvas
        ref={canvasRef}
        onPointerDown={startDrawing}
        onPointerMove={(e) => { draw(e); if (isEraser) updateEraserCircle(e); }}
        onPointerUp={stopDrawing}
        onPointerLeave={() => { stopDrawing(); hideEraserCircle(); }}
        onClick={handleTap}
        style={{ cursor: isEraser ? 'pointer' : 'crosshair' }}
      />
      {/* 16px outlined follower circle for eraser visibility */}
      <div
        ref={eraserCircleRef}
        className="eraser-circle"
        style={{ display: 'none' }}
      />
    </div>
  );
});
