"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * 3D hero built from the brand-asset artwork (public/art/brand/*, cropped from brand-assets/k1-k3).
 * Each piece is a plane at its own depth; black is dropped via additive blending + a soft edge mask,
 * and the camera parallaxes with the pointer.
 */
type Layer = {
  src: string;
  w: number; // world width
  pos: [number, number, number];
  opacity: number;
  fade?: [number, number]; // radial edge fade inner/outer (uv distance from centre)
  bottomFade?: number; // fade toward the bottom edge
  spin?: number;
  bob?: number;
  cutCorner?: boolean; // hide bottom-right corner (galaxy crop has a temple there)
};

const LAYERS: Layer[] = [
  { src: "/art/brand/galaxy.png", w: 16, pos: [-5.5, 2.2, -10], opacity: 0.5, fade: [0.22, 0.48], spin: -0.012, cutCorner: true },
  { src: "/art/brand/globe.png", w: 9.5, pos: [2.4, 1.0, -1.2], opacity: 1, fade: [0.32, 0.54], bob: 0.12 },
  { src: "/art/brand/temple.png", w: 15, pos: [-1.6, -2.9, 1.4], opacity: 1, fade: [0.4, 0.62], bottomFade: 0.3 },
  { src: "/art/brand/star.png", w: 1.3, pos: [6.6, 3.0, 0.6], opacity: 1, fade: [0.25, 0.5], bob: 0.2 },
  { src: "/art/brand/star.png", w: 0.8, pos: [-7.2, 1.2, -0.5], opacity: 0.8, fade: [0.25, 0.5], bob: 0.25 },
];

const vert = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;
const frag = /* glsl */ `
  uniform sampler2D map; uniform float opacity; uniform vec2 fade; uniform float bottomFade; uniform float cutCorner; uniform float time;
  varying vec2 vUv;
  void main() {
    vec3 c = texture2D(map, vUv).rgb;
    float l = max(c.r, max(c.g, c.b));
    c *= smoothstep(0.1, 0.32, l);
    c = pow(c, vec3(0.85)) * 1.35;                  // crush the JPEG-ish black floor
    float d = length((vUv - 0.5) * vec2(1.0, 1.15));
    float a = 1.0 - smoothstep(fade.x, fade.y, d);
    if (bottomFade > 0.0) a *= smoothstep(0.0, bottomFade, vUv.y);
    if (cutCorner > 0.5) a *= 1.0 - smoothstep(0.15, 0.0, length(vUv - vec2(0.88, 0.1)) - 0.12);
    float twinkle = 0.92 + 0.08 * sin(time * 1.3 + vUv.x * 12.0);
    vec3 o = c * a * opacity * twinkle;
    gl_FragColor = vec4(o, max(o.r, max(o.g, o.b)));
  }
`;

export default function HeroScene() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    const loader = new THREE.TextureLoader();
    const uniformsList: { time: { value: number } }[] = [];

    const meshes = LAYERS.map((L) => {
      const tex = loader.load(L.src, (t) => {
        const img = t.image as HTMLImageElement;
        mesh.scale.set(1, img.height / img.width, 1);
      });
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      const uniforms = {
        map: { value: tex },
        opacity: { value: L.opacity },
        fade: { value: new THREE.Vector2(...(L.fade ?? [0.4, 0.5])) },
        bottomFade: { value: L.bottomFade ?? 0 },
        cutCorner: { value: L.cutCorner ? 1 : 0 },
        time: { value: 0 },
      };
      uniformsList.push(uniforms);
      const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(L.w, L.w),
        new THREE.ShaderMaterial({ uniforms, vertexShader: vert, fragmentShader: frag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }),
      );
      mesh.scale.set(1, 0.6, 1);
      mesh.position.set(...L.pos);
      scene.add(mesh);
      return { mesh, L };
    });

    // soft dust/stars between layers for real depth
    const dust: number[] = [];
    for (let i = 0; i < 900; i++) dust.push((Math.random() - 0.5) * 34, (Math.random() - 0.5) * 18, -12 + Math.random() * 13);
    const c = document.createElement("canvas");
    c.width = c.height = 32;
    const g = c.getContext("2d")!;
    const grd = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    grd.addColorStop(0, "#fff");
    grd.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grd;
    g.fillRect(0, 0, 32, 32);
    const dot = new THREE.CanvasTexture(c);
    const dustPts = new THREE.Points(
      new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(dust, 3)),
      new THREE.PointsMaterial({ size: 0.06, map: dot, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }),
    );
    scene.add(dustPts);

    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    const onMove = (e: PointerEvent) => {
      mouse.tx = e.clientX / window.innerWidth - 0.5;
      mouse.ty = e.clientY / window.innerHeight - 0.5;
    };
    window.addEventListener("pointermove", onMove);

    let baseZ = 10;
    const resize = () => {
      const w = el.clientWidth, h = el.clientHeight;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      baseZ = w / h < 1 ? 17 : w / h < 1.6 ? 12 : 10;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();

    let raf = 0, visible = true;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(el);
    const clock = new THREE.Clock();
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!visible) return;
      const t = reduce ? 0 : clock.getElapsedTime();
      mouse.x += (mouse.tx - mouse.x) * 0.045;
      mouse.y += (mouse.ty - mouse.y) * 0.045;

      // camera orbits slightly around the scene -> layers separate in depth
      const drift = reduce ? 0 : Math.sin(t * 0.15) * 0.4;
      camera.position.set(mouse.x * 2.4 + drift, -mouse.y * 1.3 + 0.2, baseZ);
      camera.lookAt(0, 0, -2);

      for (const { mesh, L } of meshes) {
        if (L.spin) mesh.rotation.z = t * L.spin;
        if (L.bob) mesh.position.y = L.pos[1] + Math.sin(t * 0.6 + L.pos[0]) * L.bob;
      }
      meshes[1].mesh.rotation.z = Math.sin(t * 0.25) * 0.03; // globe sways
      uniformsList.forEach((u) => (u.time.value = t));
      dustPts.rotation.y = t * 0.01;
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      ro.disconnect();
      io.disconnect();
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        const mat = m.material as THREE.ShaderMaterial | undefined;
        mat?.uniforms?.map?.value?.dispose?.();
        mat?.dispose?.();
      });
      dot.dispose();
      renderer.dispose();
      el.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={host} className="hero-scene" aria-hidden="true" />;
}
