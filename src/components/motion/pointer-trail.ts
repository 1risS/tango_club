/**
 * Soft light ribbon that follows the pointer inside an element, like the sweep of a skirt in a turn.
 * Drawn on a canvas behind the element's content; fades out in under a second. Returns a cleanup function.
 */
export function attachPointerTrail(host: HTMLElement) {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, {
    position: "absolute",
    inset: "0",
    width: "100%",
    height: "100%",
    pointerEvents: "none",
    zIndex: "0",
  });
  if (getComputedStyle(host).position === "static") {
    host.style.position = "relative";
  }
  host.prepend(canvas);
  const context = canvas.getContext("2d");
  if (!context) {
    canvas.remove();
    return () => {};
  }

  const LIFETIME = 900; // ms a point stays visible
  const points: { x: number; y: number; t: number }[] = [];
  let frame = 0;
  let width = 0;
  let height = 0;
  // Smoothed pointer position: the ribbon lags slightly behind, which makes it feel like fabric.
  const target = { x: 0, y: 0 };
  const smooth = { x: 0, y: 0 };
  let active = false;

  const resize = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = host.clientWidth;
    height = host.clientHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
  };
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(host);

  const draw = (now: number) => {
    if (active) {
      smooth.x += (target.x - smooth.x) * 0.28;
      smooth.y += (target.y - smooth.y) * 0.28;
      const last = points[points.length - 1];
      if (!last || Math.hypot(smooth.x - last.x, smooth.y - last.y) > 1.5) {
        points.push({ x: smooth.x, y: smooth.y, t: now });
      }
    }
    while (points.length && now - points[0].t > LIFETIME) {
      points.shift();
    }

    context.clearRect(0, 0, width, height);
    context.lineCap = "round";
    context.lineJoin = "round";

    // A thin thread of light with a blurred halo (shadowBlur), drawn through segment midpoints with
    // quadratic curves so it stays smooth. Wide strokes would show overlapping round caps as "beads".
    for (let index = 2; index < points.length; index += 1) {
      const a = points[index - 2];
      const b = points[index - 1];
      const c = points[index];
      const life = 1 - (now - c.t) / LIFETIME; // 1 = fresh, 0 = gone
      const along = index / points.length; // tail → head
      const alpha = life * along;
      // Gold at the head, warming into wine red toward the tail.
      const green = Math.round(60 + 93 * along);
      const blue = Math.round(50 + 24 * along);

      context.beginPath();
      context.moveTo((a.x + b.x) / 2, (a.y + b.y) / 2);
      context.quadraticCurveTo(b.x, b.y, (b.x + c.x) / 2, (b.y + c.y) / 2);
      context.shadowColor = `rgba(201, ${green}, ${blue}, ${alpha * 0.9})`;
      context.shadowBlur = 6 + 18 * along;
      context.strokeStyle = `rgba(245, 222, 180, ${alpha * 0.7})`;
      context.lineWidth = 0.8 + 2.2 * along * life;
      context.stroke();
    }
    context.shadowBlur = 0;

    if (active || points.length) {
      frame = requestAnimationFrame(draw);
    } else {
      frame = 0;
    }
  };

  const start = () => {
    if (!frame) {
      frame = requestAnimationFrame(draw);
    }
  };

  const onMove = (event: PointerEvent) => {
    const rect = host.getBoundingClientRect();
    target.x = event.clientX - rect.left;
    target.y = event.clientY - rect.top;
    if (!active) {
      smooth.x = target.x;
      smooth.y = target.y;
      active = true;
    }
    start();
  };
  const onLeave = () => {
    active = false;
  };

  host.addEventListener("pointermove", onMove);
  host.addEventListener("pointerleave", onLeave);

  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    host.removeEventListener("pointermove", onMove);
    host.removeEventListener("pointerleave", onLeave);
    canvas.remove();
  };
}
