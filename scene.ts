import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { SVGRenderer } from "three/examples/jsm/renderers/SVGRenderer.js";
export function scene(el, k, i, color, on, close) {
  const s = new T.Scene(),
    cam = new T.PerspectiveCamera(32, 1, 0.1, 80),
    g = new T.Group();
  s.add(g);
  const canvas = document.createElement("canvas"),
    gl = canvas.getContext("webgl2", { antialias: true, alpha: true });
  const r: any = gl
    ? new T.WebGLRenderer({ canvas, context: gl, alpha: true })
    : new SVGRenderer();
  if (!gl)
    r.setClearColor(
      new T.Color(k === 2 ? 0x182940 : k === 1 ? 0xefe3d6 : 0xe6e9e3),
    );
  r.setPixelRatio?.(Math.min(2, devicePixelRatio));
  el.replaceChildren(r.domElement);
  const dark = 0x23252a,
    metal = 0xa9abb1,
    lit = on ? 0xffbc62 : 0x344653;
  function add(geo, c, x, y, z, shine = false) {
    let m = new T.Mesh(
      geo,
      new T.MeshStandardMaterial({
        color: c,
        roughness: 0.48,
        metalness: k === 2 ? 0.22 : 0.04,
        emissive: shine ? c : 0,
        emissiveIntensity: 0.75,
      }),
    );
    g.add(m);
    m.position.set(x, y, z);
    return m;
  }
  const box = (x, y, z, w, h, d, c, b = 0, e = false) =>
    add(
      b
        ? new RoundedBoxGeometry(w, h, d, gl ? 4 : 1, b)
        : new T.BoxGeometry(
            w,
            h,
            d,
            ...(gl ? [] : [w, h, d].map((n) => Math.ceil(n * 4))),
          ),
      c,
      x,
      y,
      z,
      e,
    );
  if (k === 0) {
    let w = [4, 3.2, 4.4][i],
      d = [2, 2.7, 2.6][i];
    box(0, -0.66, 0, w + 0.3, 0.13, d + 0.4, dark);
    box(0, 0, -0.09, w, 1.22, d - 0.2, color);
    box(0, 0, d / 2 - 0.16, w - 0.23, 1.13, 0.05, lit, 0, on);
    for (let j = 0; j <= 8; j++)
      box((j / 8 - 0.5) * (w - 0.2), 0, d / 2 - 0.1, 0.045, 1.23, 0.1, dark);
    for (let a of [-1, 1])
      for (let j = 0; j < 20; j++)
        box(
          (a * w) / 2,
          0,
          (j * (d - 0.22)) / 20 - d / 2,
          0.055,
          1.22,
          0.04,
          color,
        );
    if (i === 1) {
      for (let a of [-1, 1]) {
        box((a * w) / 4, 0.88, 0, w * 0.61, 0.1, d + 0.32, dark).rotation.z =
          -a * 0.34;
        for (let j = 0; j < 16; j++)
          box(
            (a * w * j) / 32,
            0.58,
            0,
            0.11,
            1.16 * (1 - j / 16),
            d - 0.21,
            color,
          );
      }
    } else box(0, 0.65, 0, w + 0.34, 0.13, d + 0.45, dark);
    if (i === 2) {
      box(1.48, 0, 1.57, 1.42, 1.2, 1.5, color);
      box(1.48, 0.65, 1.57, 1.62, 0.13, 1.75, dark);
      box(1.48, 0, 2.33, 1.2, 1.05, 0.05, lit, 0, on);
    }
    for (let a of [-1, 1])
      box(a * (w / 2 - 0.4), -0.82, 0, 0.16, 0.28, d - 0.4, dark);
  } else if (k === 1) {
    let n = i ? 3 : 2,
      w = n * 1.25;
    box(0, -0.65, 0, w + 0.55, 0.22, 1.52, 0x443630, 0.1);
    for (let j = 0; j < n; j++) {
      let x = 1.25 * (j - (n - 1) / 2),
        l = i === 2 && j === 0 ? 0.95 : 0;
      box(x, -0.34, l / 2, 1.25, 0.62, 1.72 + l, color, 0.24);
      box(x, 0.24, -0.56, 1.25, 1.18, 0.59, color, 0.27).rotation.x = -0.14;
    }
    for (let a of [-1, 1])
      box(a * (w / 2 + 0.18), -0.15, 0, 0.49, 0.98, 1.7, color, 0.24);
  } else {
    const ring = (R, t, arc, c) =>
      add(
        new T.TorusGeometry(R, t, gl ? 22 : 7, gl ? 72 : 22, arc),
        c,
        0,
        0.04,
        0,
      );
    ring(1.31, 0.114, Math.PI, color);
    ring(1.18, 0.084, Math.PI, dark);
    for (let a of [-1, 1]) {
      box(a * 1.31, -0.23, 0, 0.15, 0.65, 0.22, metal, 0.05);
      for (let [x, h, b, c] of [
        [1.29, 0.36, 0.78, color],
        [1.49, 0.07, 0.66, i === 1 ? dark : metal],
        [1.54, 0.035, 0.56, color],
        [1.08, 0.12, 0.74, dark],
      ] as any) {
        let m = add(
          new T.CylinderGeometry(b, b, h, gl ? 64 : 20),
          c,
          a * x,
          -0.79,
          0,
        );
        m.rotation.z = Math.PI / 2;
        m.scale.x = i === 2 ? 1 : 1.18;
      }
      let pad = ring(0.56, 0.205, Math.PI * 2, i === 2 ? 0xc2bbb0 : dark);
      pad.position.set(a * 0.93, -0.79, 0);
      pad.rotation.y = Math.PI / 2;
      pad.scale.y = 1.18;
      let led = ring(0.58, 0.018, Math.PI * 2, on ? 0x49bdff : dark);
      led.position.set(a * 1.57, -0.79, 0);
      led.rotation.y = Math.PI / 2;
      led.scale.y = 1.15;
    }
  }
  s.add(
    new T.HemisphereLight(on && k === 1 ? 0xffce98 : 0xffffff, 0xccccdd, 1.65),
  );
  let sun = new T.DirectionalLight(0xfff9ef, 2.1);
  sun.position.set(4, 7, 4);
  s.add(sun);
  let edge = new T.DirectionalLight(0xb2dbff, 2);
  edge.position.set(-4, 1, -3);
  s.add(edge);
  g.rotation.order = "XYZ";
  g.rotation.y = k === 2 ? -0.83 : -0.45;
  g.rotation.x = 0.22;
  function draw() {
    r.render(s, cam);
  }
  let ob = new ResizeObserver(() => {
    let w = el.clientWidth,
      h = el.clientHeight;
    if (!w || !h) return;
    r.setSize(w, h);
    cam.aspect = w / h;
    cam.position.z =
      (k === 2 ? 7.4 : 8.5) *
      Math.max(1, 1.22 / cam.aspect) *
      (close ? 0.76 : 1);
    cam.updateProjectionMatrix();
    draw();
  });
  ob.observe(el);
  let x, y, frame;
  el.onpointerdown = (e) => {
    cancelAnimationFrame(frame);
    el.setPointerCapture(e.pointerId);
    x = e.clientX;
    y = e.clientY;
  };
  el.onpointermove = (e) => {
    if (el.hasPointerCapture(e.pointerId)) {
      g.rotation.y += (e.clientX - x) * 0.013;
      g.rotation.x = T.MathUtils.clamp(
        g.rotation.x + (e.clientY - y) * 0.008,
        -0.65,
        1,
      );
      x = e.clientX;
      y = e.clientY;
      draw();
    }
  };
  el.onkeydown = (e) => {
    if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
      g.rotation.y += e.key === "ArrowLeft" ? -0.3 : 0.3;
      draw();
    }
  };
  return {
    spin() {
      cancelAnimationFrame(frame);
      let t = performance.now(),
        a = g.rotation.y;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        g.rotation.y += 1.57;
        draw();
        return;
      }
      function run(now) {
        let p = Math.min(1, (now - t) / 3500);
        g.rotation.y = a + p * 6.283;
        draw();
        if (p < 1) frame = requestAnimationFrame(run);
      }
      frame = requestAnimationFrame(run);
    },
    destroy() {
      ob.disconnect();
      cancelAnimationFrame(frame);
      g.children.forEach((m: any) => {
        m.geometry.dispose();
        m.material.dispose();
      });
      r.dispose?.();
      r.forceContextLoss?.();
      el.replaceChildren();
    },
  };
}
