"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./page.module.css";

// Original SuperSplat tabletop exports. Update the pin when replacing the scans.
const models = "https://cdn.jsdelivr.net/gh/grsszne/zaneg.net--assets@0f1663b8e47a3ce83c7f615cfafa445064d24078/static/models/birouipsiad";
const radians = Math.PI / 180;

function createScene(pc, canvas, view, onReady) {
  const app = new pc.Application(canvas, {
    graphicsDeviceOptions: { alpha: true, antialias: false },
  });
  const camera = new pc.Entity("Camera", app);
  camera.addComponent("camera", {
    clearColor: new pc.Color(0, 0, 0, 0), fov: 37.7, nearClip: 0.05, farClip: 4,
  });
  app.root.addChild(camera);
  const table = new pc.Entity("Birouïpsiad", app);
  table.setEulerAngles(0, 0, 180);
  app.root.addChild(table);

  // SuperSplat composites its learned colors in gamma space. A second conversion
  // would brighten the semi-transparent edge where the table meets the page.
  const device = app.graphicsDevice;
  pc.ShaderChunks.get(device, pc.SHADERLANGUAGE_GLSL).set("gsplatOutputVS",
    "vec3 prepareOutputFromGamma(vec3 color, float depth) { return color; }");
  device.backBufferFormat = pc.PIXELFORMAT_SRGBA8;
  const frame = new pc.CameraFrame(app, camera.camera);
  Object.assign(frame.rendering, {
    renderFormats: [pc.PIXELFORMAT_RGBA16F, pc.PIXELFORMAT_RGBA32F],
    toneMapping: pc.TONEMAP_LINEAR,
    sharpness: 0.32,
  });
  Object.assign(frame.grading, { enabled: true, contrast: 1.024, saturation: 1.033 });
  frame.update();

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const orbitSeconds = 14;
  let phase = 0;
  function orbit() {
    // Keep the user's chosen angle as the center of a small, slow arc.
    const yaw = view.yaw + 4.5 * radians * Math.sin(phase);
    const pitch = view.pitch + 0.65 * radians * (1 - Math.cos(phase));
    const x = Math.sin(yaw), z = Math.cos(yaw);
    const up = Math.sin(pitch), across = Math.cos(pitch);
    // Fit the projected front and back edges, even when a corner faces us.
    // Base the fit on the manual angle so idle motion never zooms the camera.
    const halfDepth = 0.46 * Math.abs(Math.sin(view.yaw)) + 0.42 * Math.abs(Math.cos(view.yaw));
    const slope = Math.sin(view.pitch) / 0.31;
    const front = (halfDepth - 0.05) * (Math.cos(view.pitch) + slope);
    const back = (halfDepth + 0.05) * (slope - Math.cos(view.pitch)) + 0.05;
    const distance = Math.max(1.32, front, back);
    const target = new pc.Vec3(0.135 + x * 0.05, -0.028, 0.0815 + z * 0.05);
    camera.setPosition(target.x + distance * across * x,
      target.y + distance * up, target.z + distance * across * z);
    camera.lookAt(target);
    app.renderNextFrame = true;
  }

  let requested, current, displayed;
  function show(name) {
    requested = name;
    app.assets.loadFromUrl(`${models}/${name}.sog`, "gsplat", (error, asset) => {
      if (requested !== name) return;
      if (error) {
        displayed = null;
        return onReady(null);
      }
      current = name;
      if (table.gsplat) table.gsplat.asset = asset;
      else table.addComponent("gsplat", { unified: true, asset });
      app.renderNextFrame = true;
    });
  }

  app.autoRender = false;
  app.systems.gsplat.on("frame:request", () => { app.renderNextFrame = true; });
  app.systems.gsplat.on("frame:ready", (_, __, sorted) => {
    if (sorted && current && requested === current && displayed !== current) {
      displayed = current;
      onReady(current);
    }
  });

  // Advance only while visible. Freeze the offset during a drag or model swap.
  let elapsed = 0;
  app.on("update", dt => {
    if (!view.visible || document.hidden || reducedMotion.matches || !displayed ||
        displayed !== requested || performance.now() < view.resumeAt) return;
    elapsed += Math.min(dt, 0.05);
    if (elapsed < 1 / 30) return;
    phase = (phase + elapsed * 2 * Math.PI / orbitSeconds) % (2 * Math.PI);
    elapsed = 0;
    orbit();
  });

  const resize = new ResizeObserver(() => {
    // Supersample the small inline figure, including on standard-density displays.
    app.graphicsDevice.setResolution(canvas.clientWidth * 2, canvas.clientHeight * 2);
    app.renderNextFrame = true;
  });
  resize.observe(canvas);
  orbit();
  app.start();

  return {
    show, orbit,
    destroy() {
      requested = null;
      resize.disconnect();
      frame.destroy();
      app.destroy();
    },
  };
}

export default function BookSplat() {
  const canvas = useRef(null);
  const scene = useRef(null);
  const drag = useRef(null);
  const view = useRef({ yaw: -7 * radians, pitch: 47 * radians, visible: false, resumeAt: 0 });
  const [name, setName] = useState("closed");
  const [ready, setReady] = useState(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      view.current.visible = entry.isIntersecting;
      if (entry.isIntersecting) setActive(true);
    });
    observer.observe(canvas.current);
    return () => observer.disconnect();
  }, []);

  // The matching render stays visible while the first splat loads or if WebGL fails.
  useEffect(() => {
    if (!active) return;
    let disposed = false;
    async function load() {
      const pc = await import(/* webpackIgnore: true */ /* turbopackIgnore: true */ "https://cdn.jsdelivr.net/npm/playcanvas@2.24.3/build/playcanvas.min.mjs");
      if (disposed) return;
      scene.current = createScene(pc, canvas.current, view.current, setReady);
      scene.current.show(name);
    }
    if (scene.current) scene.current.show(name);
    else load().catch(() => setReady(null));
    return () => { disposed = true; };
  }, [active, name]);

  useEffect(() => () => {
    scene.current?.destroy();
    scene.current = null;
  }, []);

  function rotate(dx, dy) {
    const v = view.current;
    v.yaw -= dx;
    v.pitch = Math.max(0.42, Math.min(1.45, v.pitch + dy));
    scene.current?.orbit();
  }

  function start(event) {
    if (!event.isPrimary || event.button !== 0) return;
    view.current.resumeAt = Infinity;
    drag.current = { x: event.clientX, y: event.clientY, moved: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function move(event) {
    const last = drag.current;
    if (!last || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const dx = event.clientX - last.x, dy = event.clientY - last.y;
    if (!last.moved && Math.hypot(dx, dy) < 5) return;
    last.moved = true;
    last.x = event.clientX;
    last.y = event.clientY;
    const scale = 4 / event.currentTarget.clientWidth;
    rotate(dx * scale, dy * scale);
  }

  function pauseOrbit() {
    view.current.resumeAt = performance.now() + 3000;
  }

  function keyDown(event) {
    const step = {
      ArrowLeft: [-0.15, 0], ArrowRight: [0.15, 0],
      ArrowUp: [0, 0.1], ArrowDown: [0, -0.1],
    }[event.key];
    if (!step) return;
    event.preventDefault();
    pauseOrbit();
    rotate(...step);
  }

  return (
    <button type="button" className={styles.splat}
      aria-label="Birouïpsiad, Book One. Open or close the book. Drag or use arrow keys to rotate."
      aria-pressed={name === "open"} aria-busy={Boolean(ready && ready !== name)}
      onPointerDown={start} onPointerMove={move}
      onLostPointerCapture={pauseOrbit} onKeyDown={keyDown}
      onClick={event => {
        if (event.detail && drag.current?.moved) return;
        pauseOrbit();
        setName(name === "closed" ? "open" : "closed");
      }}>
      {!ready && <img src={`/models/birouipsiad/${name}.webp`} width="1520" height="960"
        alt="" draggable={false} />}
      <canvas ref={canvas} aria-hidden="true" style={{ opacity: ready ? 1 : 0 }} />
    </button>
  );
}
