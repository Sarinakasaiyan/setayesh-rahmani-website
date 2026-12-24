import { useEffect, useRef } from "react";

/** Decorative only: bounded density, 30fps, and no work while hidden. */
export function NeuralCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !host || !ctx) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointer = { x: -1000, y: -1000 };
    let width = 0,
      height = 0,
      frame = 0,
      last = 0,
      phase = 0;
    let visible = false;
    let ink = "";
    let nodes: { x: number; y: number; seed: number }[] = [];
    let sphereNodes: { x: number; y: number; z: number }[] = [];
    let sphereEdges: [number, number][] = [];
    let scrollProgress = 0;

    const paint = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = ink;
      ctx.strokeStyle = ink;
      const points = nodes.map((node) => {
        const x = node.x + Math.sin(phase + node.seed) * 9;
        const y = node.y + Math.cos(phase * 0.7 + node.seed) * 9;
        const dx = pointer.x - x,
          dy = pointer.y - y;
        const distance = Math.hypot(dx, dy);
        const attraction = motion.matches ? 0 : Math.max(0, 1 - distance / 180) * 0.055;
        return { x: x + dx * attraction, y: y + dy * attraction, near: distance < 180 };
      });
      for (let i = 0; i < points.length; i++) {
        const a = points[i];
        if (!a) continue;
        for (let j = i + 1; j < points.length; j++) {
          const b = points[j];
          if (!b) continue;
          const distance = Math.hypot(a.x - b.x, a.y - b.y);
          if (distance > 155) continue;
          ctx.globalAlpha = (1 - distance / 155) * (a.near || b.near ? 0.48 : 0.26);
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
        ctx.globalAlpha = a.near ? 0.8 : 0.42;
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.near ? 2.8 : 1.8, 0, Math.PI * 2);
        ctx.fill();
      }

      const radius = Math.min(210, width * 0.22, height * 0.4) * (1 - scrollProgress * 0.14);
      const centerX = width * (width < 700 ? 0.5 : 0.28) + width * scrollProgress * 0.1;
      const centerY = height * (0.46 + scrollProgress * 0.15);
      const pointerTilt = pointer.x >= 0 ? (pointer.x / Math.max(width, 1) - 0.5) * 0.2 : 0;
      const rotationY = phase * 0.4 + scrollProgress * 2.2 + pointerTilt;
      const rotationX = 0.42 + scrollProgress * 0.55;
      const cosineY = Math.cos(rotationY);
      const sineY = Math.sin(rotationY);
      const cosineX = Math.cos(rotationX);
      const sineX = Math.sin(rotationX);
      const project = (point: { x: number; y: number; z: number }) => {
        const rotatedX = point.x * cosineY - point.z * sineY;
        const rotatedZ = point.x * sineY + point.z * cosineY;
        const rotatedY = point.y * cosineX - rotatedZ * sineX;
        const depth = point.y * sineX + rotatedZ * cosineX;
        const perspective = 3.2 / (3.2 - depth * 0.78);
        return {
          x: centerX + rotatedX * radius * perspective,
          y: centerY + rotatedY * radius * perspective,
          depth,
          perspective,
        };
      };
      const projected = sphereNodes.map(project);

      for (const [firstIndex, secondIndex] of sphereEdges) {
        const first = projected[firstIndex];
        const second = projected[secondIndex];
        if (!first || !second) continue;
        const averageDepth = (first.depth + second.depth) / 2;
        ctx.globalAlpha = 0.06 + ((averageDepth + 1) / 2) * 0.22;
        ctx.lineWidth = 0.7 + ((averageDepth + 1) / 2) * 0.35;
        ctx.beginPath();
        ctx.moveTo(first.x, first.y);
        ctx.lineTo(second.x, second.y);
        ctx.stroke();
      }

      for (const point of projected) {
        const depthLight = (point.depth + 1) / 2;
        ctx.globalAlpha = 0.18 + depthLight * 0.58;
        ctx.beginPath();
        ctx.arc(point.x, point.y, 1.1 + depthLight * 1.1, 0, Math.PI * 2);
        ctx.fill();
      }

      for (const tilt of [0.48, -0.72]) {
        ctx.globalAlpha = 0.2;
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let step = 0; step <= 96; step++) {
          const angle = (step / 96) * Math.PI * 2 + phase * 0.15;
          const point = project({
            x: Math.cos(angle) * 1.16,
            y: Math.sin(angle) * Math.cos(tilt) * 1.16,
            z: Math.sin(angle) * Math.sin(tilt) * 1.16,
          });
          if (step === 0) ctx.moveTo(point.x, point.y);
          else ctx.lineTo(point.x, point.y);
        }
        ctx.closePath();
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };
    const tick = (time: number) => {
      if (time - last >= 33) {
        phase += Math.min(time - last, 70) * 0.00022;
        last = time;
        paint();
      }
      frame = requestAnimationFrame(tick);
    };
    const sync = () => {
      updateScroll();
      cancelAnimationFrame(frame);
      frame = 0;
      paint();
      if (visible && !document.hidden && !motion.matches) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };
    const resize = () => {
      width = host.clientWidth;
      height = host.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(76, Math.max(26, Math.floor((width * height) / 8500)));
      nodes = Array.from({ length: count }, (_, i) => ({
        x: ((i * 0.61803398875) % 1) * width,
        y: ((i * 0.41421356237 + 0.17) % 1) * height,
        seed: i * 2.399,
      }));
      const sphereCount = 82;
      sphereNodes = Array.from({ length: sphereCount }, (_, i) => {
        const y = 1 - (2 * (i + 0.5)) / sphereCount;
        const ringRadius = Math.sqrt(1 - y * y);
        const angle = i * Math.PI * (3 - Math.sqrt(5));
        return { x: Math.cos(angle) * ringRadius, y, z: Math.sin(angle) * ringRadius };
      });
      sphereEdges = [];
      for (let first = 0; first < sphereNodes.length; first++) {
        const a = sphereNodes[first];
        if (!a) continue;
        for (let second = first + 1; second < sphereNodes.length; second++) {
          const b = sphereNodes[second];
          if (!b) continue;
          const distance = Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
          if (distance < 0.47) sphereEdges.push([first, second]);
        }
      }
      paint();
    };
    const updateScroll = () => {
      const rect = host.getBoundingClientRect();
      scrollProgress = motion.matches
        ? 0
        : Math.min(1, Math.max(0, -rect.top / Math.max(rect.height, 1)));
      host.style.setProperty("--hero-scroll-progress", String(scrollProgress));
      host.style.setProperty("--hero-scroll-y", `${-scrollProgress * 20}px`);
      host.style.setProperty("--hero-scroll-tilt", `${scrollProgress * 7}deg`);
      host.style.setProperty("--hero-scroll-scale", String(1 - scrollProgress * 0.04));
      host.style.setProperty("--hero-orbit-rotation", `${scrollProgress * 48}deg`);
      host.style.setProperty("--hero-orbit-reverse", `${-scrollProgress * 32}deg`);
    };
    const theme = () => {
      ink = getComputedStyle(canvas).getPropertyValue("--neural-ink").trim();
      paint();
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType === "touch" || motion.matches) return;
      const rect = host.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
    };
    const leave = () => {
      pointer.x = -1000;
      pointer.y = -1000;
    };
    const sizing = new ResizeObserver(resize);
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? false;
      sync();
    });
    const themes = new MutationObserver(theme);
    theme();
    resize();
    updateScroll();
    sizing.observe(host);
    intersection.observe(host);
    themes.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    host.addEventListener("pointermove", move, { passive: true });
    host.addEventListener("pointerleave", leave);
    window.addEventListener("scroll", updateScroll, { passive: true });
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", sync);
    return () => {
      cancelAnimationFrame(frame);
      sizing.disconnect();
      intersection.disconnect();
      themes.disconnect();
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
      window.removeEventListener("scroll", updateScroll);
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", sync);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="neural-canvas" />;
}
