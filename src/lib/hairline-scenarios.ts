import type { BlueprintRegion, ScenarioId } from "../types/brief";

interface IsoPoint {
  u: number;
  v: number;
  nu: number;
  nv: number;
}

interface IsoCam {
  az: number;
  k: number;
  S: number;
  ox: number;
  oy: number;
}

export interface BlueprintFigureOptions {
  scenarioId: ScenarioId;
  activeRegion: BlueprintRegion | null;
  filledFeatures: number;
  onHoverRegion?: (region: BlueprintRegion | null) => void;
  onSelectRegion?: (region: BlueprintRegion) => void;
}

export interface BlueprintFigureController {
  update: (next: Partial<BlueprintFigureOptions>) => void;
  destroy: () => void;
}

const SVG_NS = "http://www.w3.org/2000/svg";
const VIEW_W = 420;
const VIEW_H = 308;

const rad = (deg: number) => (deg * Math.PI) / 180;
const r2 = (n: number) => Math.round(n * 100) / 100;

function createIsoCam(azDeg: number, k: number, S: number): IsoCam {
  return { az: rad(azDeg), k, S, ox: 0, oy: 0 };
}

function projectIso(cam: IsoCam) {
  const c = Math.cos(cam.az);
  const s = Math.sin(cam.az);
  const zf = Math.sqrt(1 - cam.k * cam.k);
  return (x: number, y: number, z: number): [number, number] => {
    const X = x * c - y * s;
    const Y = x * s + y * c;
    return [cam.ox + cam.S * X, cam.oy + cam.S * (Y * cam.k - z * zf)];
  };
}

function unprojectIso(cam: IsoCam, sx: number, sy: number, z: number): [number, number] {
  const c = Math.cos(cam.az);
  const s = Math.sin(cam.az);
  const zf = Math.sqrt(1 - cam.k * cam.k);
  const X = (sx - cam.ox) / cam.S;
  const Y = ((sy - cam.oy) / cam.S + z * zf) / cam.k;
  return [X * c + Y * s, -X * s + Y * c];
}

function fitIso(cam: IsoCam, pts: Array<[number, number, number]>, cx: number, cy: number): void {
  cam.ox = 0;
  cam.oy = 0;
  const P = projectIso(cam);
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const [u, v, z] of pts) {
    const [x, y] = P(u, v, z);
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  cam.ox = cx - (minX + maxX) / 2;
  cam.oy = cy - (minY + maxY) / 2;
}

function isoRRect(u0: number, v0: number, u1: number, v1: number, r: number, n = 4): IsoPoint[] {
  const rr = Math.max(0, Math.min(r, (u1 - u0) / 2, (v1 - v0) / 2));
  const out: IsoPoint[] = [];
  const corners: Array<[number, number, number]> = [
    [u1 - rr, v1 - rr, 0],
    [u0 + rr, v1 - rr, 90],
    [u0 + rr, v0 + rr, 180],
    [u1 - rr, v0 + rr, 270]
  ];
  for (const [cu, cv, a0] of corners) {
    for (let k = 0; k <= n; k++) {
      const a = rad(a0 + (90 * k) / n);
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      out.push({ u: cu + rr * ca, v: cv + rr * sa, nu: ca, nv: sa });
    }
  }
  return out;
}

function isoCircle(cu: number, cv: number, radius: number, segments = 16): IsoPoint[] {
  const out: IsoPoint[] = [];
  for (let i = 0; i < segments; i++) {
    const a = (2 * Math.PI * i) / segments;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    out.push({ u: cu + radius * ca, v: cv + radius * sa, nu: ca, nv: sa });
  }
  return out;
}

function convexHull(input: Array<[number, number]>): Array<[number, number]> {
  const pts = input.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o: [number, number], a: [number, number], b: [number, number]) =>
    (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: Array<[number, number]> = [];
  const up: Array<[number, number]> = [];
  for (const p of pts) {
    while (lo.length > 1 && cross(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop();
    lo.push(p);
  }
  for (let i = pts.length - 1; i >= 0; i--) {
    const p = pts[i];
    while (up.length > 1 && cross(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop();
    up.push(p);
  }
  lo.pop();
  up.pop();
  return lo.concat(up);
}

function closedPath(pts: Array<[number, number]>): string {
  if (pts.length === 0) return "";
  return `M${pts.map((p) => `${r2(p[0])} ${r2(p[1])}`).join("L")}Z`;
}

function openPath(pts: Array<[number, number]>): string {
  if (pts.length < 2) return "";
  return `M${pts.map((p) => `${r2(p[0])} ${r2(p[1])}`).join("L")}`;
}

function frontRun(ring: IsoPoint[], isFront: (q: IsoPoint) => boolean): IsoPoint[] {
  const n = ring.length;
  let start = -1;
  for (let i = 0; i < n; i++) {
    if (isFront(ring[i]) && !isFront(ring[(i + n - 1) % n])) {
      start = i;
      break;
    }
  }
  if (start < 0) return isFront(ring[0]) ? ring.slice() : [];
  const out: IsoPoint[] = [];
  for (let k = 0; k < n && isFront(ring[(start + k) % n]); k++) {
    out.push(ring[(start + k) % n]);
  }
  return out;
}

function slabPath(
  P: (u: number, v: number, z: number) => [number, number],
  isFront: (q: IsoPoint) => boolean,
  ring: IsoPoint[],
  z0: number,
  z1: number
): string {
  const top = ring.map((q) => P(q.u, q.v, z1));
  const bot = ring.map((q) => P(q.u, q.v, z0));
  const rim = frontRun(ring, isFront).map((q) => P(q.u, q.v, z1));
  return closedPath(convexHull(top.concat(bot))) + openPath(rim);
}

function svgEl<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: Record<string, string | number>,
  parent?: Element
): SVGElementTagNameMap[K] {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    node.setAttribute(k, String(v));
  }
  parent?.appendChild(node);
  return node;
}

interface HitBox {
  region: BlueprintRegion;
  u0: number;
  v0: number;
  u1: number;
  v1: number;
}

interface DynamicLayer {
  region: BlueprintRegion;
  lift: number;
  targetLift: number;
  render: (lift: number, isActive: boolean, filledFeatures: number) => void;
}

interface SceneBuilderContext {
  root: SVGGElement;
  cam: IsoCam;
  P: (u: number, v: number, z: number) => [number, number];
  isFront: (q: IsoPoint) => boolean;
  layers: DynamicLayer[];
  hitBoxes: HitBox[];
}

function addLine(
  parent: Element,
  P: SceneBuilderContext["P"],
  pts: Array<[number, number, number]>,
  className = "hb-l"
): SVGPathElement {
  return svgEl(
    "path",
    {
      d: openPath(pts.map(([u, v, z]) => P(u, v, z))),
      class: className
    },
    parent
  );
}

function addGuardrailLayer(ctx: SceneBuilderContext): void {
  const g = svgEl("g", {}, ctx.root);
  const ring = isoRRect(-61, -43, 61, 43, 7, 4);
  const zBase = -1.2;

  const perimeter = svgEl("path", { d: "", class: "hb-l hb-lo hb-dash" }, g);
  const brackets = [0, 1, 2, 3].map(() => svgEl("path", { d: "", class: "hb-l hb-edge" }, g));

  const bracketCoords: Array<Array<[number, number]>> = [
    [[-63.5, -36], [-63.5, -45.5], [-54, -45.5]],
    [[54, -45.5], [63.5, -45.5], [63.5, -36]],
    [[63.5, 36], [63.5, 45.5], [54, 45.5]],
    [[-54, 45.5], [-63.5, 45.5], [-63.5, 36]]
  ];

  ctx.layers.push({
    region: "guardrail",
    lift: 0,
    targetLift: 0,
    render: (lift, isActive) => {
      const z = zBase + lift * 0.75;
      perimeter.setAttribute("d", closedPath(ring.map((q) => ctx.P(q.u, q.v, z))));
      perimeter.classList.toggle("hb-hi", isActive);
      perimeter.classList.toggle("hb-lo", !isActive);

      brackets.forEach((b, idx) => {
        b.setAttribute(
          "d",
          openPath(bracketCoords[idx].map(([u, v]) => ctx.P(u, v, z)))
        );
        b.classList.toggle("hb-hi", isActive);
        b.classList.toggle("hb-edge", !isActive);
      });
    }
  });
}

function addStaticBasePlate(
  ctx: SceneBuilderContext,
  u0: number,
  v0: number,
  u1: number,
  v1: number,
  z0: number,
  z1: number
): SVGGElement {
  const g = svgEl("g", {}, ctx.root);
  const outer = isoRRect(u0, v0, u1, v1, 5.5, 4);
  const inner = isoRRect(u0 + 2.5, v0 + 2.5, u1 - 2.5, v1 - 2.5, 3.8, 4);
  svgEl("path", { d: slabPath(ctx.P, ctx.isFront, outer, z0, z1), class: "hb-p" }, g);
  svgEl(
    "path",
    { d: closedPath(inner.map((q) => ctx.P(q.u, q.v, z1))), class: "hb-l hb-lo" },
    g
  );
  return g;
}

/**
 * 1. 网页应用 (web): 等轴测浏览器视窗 + 3 个 Bento 功能卡片 + 底层本地存储
 */
function buildWebScene(ctx: SceneBuilderContext): void {
  addGuardrailLayer(ctx);
  const baseG = addStaticBasePlate(ctx, -56, -38, 56, 38, -4.0, 0);
  // Subtle localStorage marker lines on the base plate
  addLine(baseG, ctx.P, [[-49, 36.2, 0], [-28, 36.2, 0]], "hb-l hb-lo");

  // Shell: Browser Viewport
  const shellG = svgEl("g", {}, ctx.root);
  const shellRing = isoRRect(-52, -34, 52, 34, 4.2, 4);
  const shellSlab = svgEl("path", { d: "", class: "hb-p" }, shellG);
  const gridLines = [-11, 14].map(() => svgEl("path", { d: "", class: "hb-l hb-lo hb-dash" }, shellG));

  ctx.layers.push({
    region: "shell",
    lift: 0,
    targetLift: 0,
    render: (lift, isActive) => {
      const z0 = 0.6 + lift * 0.45;
      const z1 = 2.4 + lift * 0.45;
      shellSlab.setAttribute("d", slabPath(ctx.P, ctx.isFront, shellRing, z0, z1));
      shellSlab.classList.toggle("hb-hi", isActive);
      [-1.5, 22].forEach((u, idx) => {
        gridLines[idx].setAttribute(
          "d",
          openPath([ctx.P(u, -19, z1), ctx.P(u, 20, z1)])
        );
        gridLines[idx].classList.toggle("hb-hi", isActive);
        gridLines[idx].classList.toggle("hb-lo", !isActive);
      });
    }
  });

  // Identity: Browser Top Bar & Address Pill
  const idG = svgEl("g", {}, ctx.root);
  const idRing = isoRRect(-48, -30.5, 48, -21, 2.4, 3);
  const idSlab = svgEl("path", { d: "", class: "hb-p" }, idG);
  const idDots = [-44, -40.8, -37.6].map(() =>
    svgEl(
      "ellipse",
      { rx: r2(0.85 * ctx.cam.S), ry: r2(0.85 * ctx.cam.S * ctx.cam.k), class: "hb-dot" },
      idG
    )
  );
  const urlBar = svgEl("path", { d: "", class: "hb-l" }, idG);
  const urlText = svgEl("path", { d: "", class: "hb-l hb-edge" }, idG);

  ctx.layers.push({
    region: "identity",
    lift: 0,
    targetLift: 0,
    render: (lift, isActive) => {
      const z0 = 2.6 + lift;
      const z1 = 4.0 + lift;
      idSlab.setAttribute("d", slabPath(ctx.P, ctx.isFront, idRing, z0, z1));
      idSlab.classList.toggle("hb-hi", isActive);
      [-44, -40.8, -37.6].forEach((u, i) => {
        const [cx, cy] = ctx.P(u, -25.75, z1);
        idDots[i].setAttribute("cx", String(r2(cx)));
        idDots[i].setAttribute("cy", String(r2(cy)));
        idDots[i].classList.toggle("hb-hi", isActive);
      });
      urlBar.setAttribute(
        "d",
        closedPath(isoRRect(-32, -28.2, 44, -23.3, 1.4, 3).map((q) => ctx.P(q.u, q.v, z1)))
      );
      urlBar.classList.toggle("hb-hi", isActive);
      urlText.setAttribute("d", openPath([ctx.P(-28, -25.75, z1), ctx.P(8, -25.75, z1)]));
      urlText.classList.toggle("hb-hi", isActive);
    }
  });

  // Context: Left Navigation / User Entry Rail
  const ctxG = svgEl("g", {}, ctx.root);
  const ctxRing = isoRRect(-48, -17.5, -27.5, 18.5, 2.4, 3);
  const ctxSlab = svgEl("path", { d: "", class: "hb-p" }, ctxG);
  const ctxDot = svgEl(
    "ellipse",
    { rx: r2(1.25 * ctx.cam.S), ry: r2(1.25 * ctx.cam.S * ctx.cam.k), class: "hb-dot" },
    ctxG
  );
  const ctxLines = [-12, -4, 3.5, 11].map(() => svgEl("path", { d: "", class: "hb-l" }, ctxG));
  const ctxArrow = svgEl("path", { d: "", class: "hb-l hb-dash" }, ctxG);

  ctx.layers.push({
    region: "context",
    lift: 0,
    targetLift: 0,
    render: (lift, isActive) => {
      const z0 = 2.6 + lift;
      const z1 = 4.0 + lift;
      ctxSlab.setAttribute("d", slabPath(ctx.P, ctx.isFront, ctxRing, z0, z1));
      ctxSlab.classList.toggle("hb-hi", isActive);
      const [dx, dy] = ctx.P(-43, -12, z1);
      ctxDot.setAttribute("cx", String(r2(dx)));
      ctxDot.setAttribute("cy", String(r2(dy)));
      ctxDot.classList.toggle("hb-hi", isActive);
      const rows = [
        [-39.5, -12, -31.5],
        [-44, -4, -31.5],
        [-44, 3.5, -33.5],
        [-44, 11, -35]
      ];
      rows.forEach(([u0, v, u1], i) => {
        ctxLines[i].setAttribute("d", openPath([ctx.P(u0, v, z1), ctx.P(u1, v, z1)]));
        ctxLines[i].classList.toggle("hb-hi", isActive);
      });
      ctxArrow.setAttribute("d", openPath([ctx.P(-27.5, 0.5, z1), ctx.P(-23.5, 0.5, z1)]));
      ctxArrow.classList.toggle("hb-hi", isActive);
    }
  });

  // Features: 3 Bento Cards
  const featDefs: Array<[number, number]> = [
    [-23.5, -2.5],
    [1.5, 22.5],
    [26.5, 48]
  ];
  const featNodes = featDefs.map(([u0, u1]) => {
    const g = svgEl("g", {}, ctx.root);
    return {
      ring: isoRRect(u0, -17.5, u1, 18.5, 2.2, 3),
      u0,
      u1,
      slab: svgEl("path", { d: "", class: "hb-p" }, g),
      dot: svgEl(
        "ellipse",
        { rx: r2(1.05 * ctx.cam.S), ry: r2(1.05 * ctx.cam.S * ctx.cam.k), class: "hb-dot" },
        g
      ),
      lines: [
        svgEl("path", { d: "", class: "hb-l hb-edge" }, g),
        svgEl("path", { d: "", class: "hb-l" }, g),
        svgEl("path", { d: "", class: "hb-l" }, g)
      ]
    };
  });

  ctx.layers.push({
    region: "features",
    lift: 0,
    targetLift: 0,
    render: (lift, isActive, filledFeatures) => {
      featNodes.forEach((f, idx) => {
        const filled = idx < filledFeatures;
        const localLift = filled ? lift : lift * 0.55;
        const z0 = 2.6 + localLift;
        const z1 = (filled ? 4.2 : 3.5) + localLift;
        f.slab.setAttribute("d", slabPath(ctx.P, ctx.isFront, f.ring, z0, z1));
        f.slab.classList.toggle("hb-dash", !filled);
        f.slab.classList.toggle("hb-lo", !filled && !isActive);
        f.slab.classList.toggle("hb-hi", isActive && filled);
        f.slab.classList.toggle("hb-edge", isActive && !filled);

        const [cx, cy] = ctx.P(f.u0 + 4.2, -12, z1);
        f.dot.setAttribute("cx", String(r2(cx)));
        f.dot.setAttribute("cy", String(r2(cy)));
        f.dot.classList.toggle("hb-hi", isActive && filled);
        f.dot.classList.toggle("hb-lo", !filled);

        const innerSpecs: Array<[number, number, number]> = [
          [f.u0 + 4, -5.5, f.u1 - 4],
          [f.u0 + 4, 2, f.u1 - 5.5],
          [f.u0 + 4, 9.5, f.u1 - 8]
        ];
        innerSpecs.forEach(([lu0, lv, lu1], li) => {
          f.lines[li].setAttribute("d", openPath([ctx.P(lu0, lv, z1), ctx.P(lu1, lv, z1)]));
          f.lines[li].classList.toggle("hb-dash", !filled);
          f.lines[li].classList.toggle("hb-hi", isActive && filled && li === 0);
          f.lines[li].classList.toggle("hb-lo", !filled);
        });
      });
    }
  });

  // Acceptance: Bottom Verification Strip
  const accG = svgEl("g", {}, ctx.root);
  const accRing = isoRRect(-48, 22, 48, 30, 2.2, 3);
  const accSlab = svgEl("path", { d: "", class: "hb-p" }, accG);
  const accCircle = svgEl("path", { d: "", class: "hb-l hb-edge" }, accG);
  const accCheck = svgEl("path", { d: "", class: "hb-l hb-edge" }, accG);
  const accLine = svgEl("path", { d: "", class: "hb-l" }, accG);
  const accPill = svgEl("path", { d: "", class: "hb-l" }, accG);

  ctx.layers.push({
    region: "acceptance",
    lift: 0,
    targetLift: 0,
    render: (lift, isActive) => {
      const z0 = 2.6 + lift;
      const z1 = 3.9 + lift;
      accSlab.setAttribute("d", slabPath(ctx.P, ctx.isFront, accRing, z0, z1));
      accSlab.classList.toggle("hb-hi", isActive);
      accCircle.setAttribute(
        "d",
        closedPath(isoCircle(-42.5, 26, 2.3, 14).map((q) => ctx.P(q.u, q.v, z1)))
      );
      accCircle.classList.toggle("hb-hi", isActive);
      accCheck.setAttribute(
        "d",
        openPath([
          ctx.P(-43.6, 26, z1),
          ctx.P(-42.6, 27.1, z1),
          ctx.P(-41, 24.9, z1)
        ])
      );
      accCheck.classList.toggle("hb-hi", isActive);
      accLine.setAttribute("d", openPath([ctx.P(-37, 26, z1), ctx.P(24, 26, z1)]));
      accLine.classList.toggle("hb-hi", isActive);
      accPill.setAttribute(
        "d",
        closedPath(isoRRect(32, 24, 44.5, 28, 1.3, 3).map((q) => ctx.P(q.u, q.v, z1)))
      );
      accPill.classList.toggle("hb-hi", isActive);
    }
  });

  ctx.hitBoxes.push(
    { region: "identity", u0: -49, v0: -32, u1: 49, v1: -20 },
    { region: "context", u0: -49, v0: -19, u1: -26.5, v1: 20 },
    { region: "features", u0: -25.5, v0: -19, u1: 49, v1: 20 },
    { region: "acceptance", u0: -49, v0: 21, u1: 49, v1: 31.5 },
    { region: "shell", u0: -54, v0: -35.5, u1: 54, v1: 35.5 },
    { region: "guardrail", u0: -64, v0: -46, u1: 64, v1: 46 }
  );
}

/**
 * 2. 桌面软件 (desktop): 等轴测原生桌面窗口 + 三栏桌面布局 + 底层离线 SQLite 数据库层
 */
function buildDesktopScene(ctx: SceneBuilderContext): void {
  addGuardrailLayer(ctx);
  const baseG = addStaticBasePlate(ctx, -54, -36, 54, 36, -4.4, 0.2);

  // Offline SQLite DB Cylinder & Bus Pins on lower foundation
  const dbRingOuter = isoCircle(-44, 27, 4.4, 16);
  svgEl("path", { d: slabPath(ctx.P, ctx.isFront, dbRingOuter, -1.2, 0.8), class: "hb-p" }, baseG);
  svgEl(
    "path",
    { d: closedPath(isoCircle(-44, 27, 2.2, 14).map((q) => ctx.P(q.u, q.v, 0.8))), class: "hb-l" },
    baseG
  );
  // Bus pins bridging lower DB foundation to upper native desktop window
  [
    [-36, 0],
    [0, -28],
    [36, 0],
    [0, 28]
  ].forEach(([u, v]) => {
    addLine(baseG, ctx.P, [[u, v, 0.2], [u, v, 2.4]], "hb-l hb-lo hb-dash");
  });

  // Shell: Floating Native Window Chassis
  const shellG = svgEl("g", {}, ctx.root);
  const shellRing = isoRRect(-50, -33, 50, 32, 3.8, 4);
  const shellSlab = svgEl("path", { d: "", class: "hb-p" }, shellG);
  const paneSeam1 = svgEl("path", { d: "", class: "hb-l hb-lo hb-dash" }, shellG);
  const paneSeam2 = svgEl("path", { d: "", class: "hb-l hb-lo hb-dash" }, shellG);

  ctx.layers.push({
    region: "shell",
    lift: 0,
    targetLift: 0,
    render: (lift, isActive) => {
      const z0 = 2.2 + lift * 0.45;
      const z1 = 4.0 + lift * 0.45;
      shellSlab.setAttribute("d", slabPath(ctx.P, ctx.isFront, shellRing, z0, z1));
      shellSlab.classList.toggle("hb-hi", isActive);
      paneSeam1.setAttribute("d", openPath([ctx.P(-23.5, -19, z1), ctx.P(-23.5, 19.5, z1)]));
      paneSeam2.setAttribute("d", openPath([ctx.P(11.5, -19, z1), ctx.P(11.5, 19.5, z1)]));
      [paneSeam1, paneSeam2].forEach((s) => {
        s.classList.toggle("hb-hi", isActive);
        s.classList.toggle("hb-lo", !isActive);
      });
    }
  });

  // Identity: Native Window Titlebar (3 dots + title + search pill)
  const idG = svgEl("g", {}, ctx.root);
  const idRing = isoRRect(-47, -30, 47, -21.5, 2.0, 3);
  const idSlab = svgEl("path", { d: "", class: "hb-p" }, idG);
  const dots = [-43, -39.5, -36].map(() =>
    svgEl(
      "ellipse",
      { rx: r2(0.9 * ctx.cam.S), ry: r2(0.9 * ctx.cam.S * ctx.cam.k), class: "hb-dot" },
      idG
    )
  );
  const titleLine = svgEl("path", { d: "", class: "hb-l hb-edge" }, idG);
  const searchPill = svgEl("path", { d: "", class: "hb-l" }, idG);

  ctx.layers.push({
    region: "identity",
    lift: 0,
    targetLift: 0,
    render: (lift, isActive) => {
      const z0 = 4.0 + lift;
      const z1 = 5.3 + lift;
      idSlab.setAttribute("d", slabPath(ctx.P, ctx.isFront, idRing, z0, z1));
      idSlab.classList.toggle("hb-hi", isActive);
      [-43, -39.5, -36].forEach((u, i) => {
        const [cx, cy] = ctx.P(u, -25.75, z1);
        dots[i].setAttribute("cx", String(r2(cx)));
        dots[i].setAttribute("cy", String(r2(cy)));
        dots[i].classList.toggle("hb-hi", isActive);
      });
      titleLine.setAttribute("d", openPath([ctx.P(-26, -25.75, z1), ctx.P(2, -25.75, z1)]));
      titleLine.classList.toggle("hb-hi", isActive);
      searchPill.setAttribute(
        "d",
        closedPath(isoRRect(16, -27.8, 43.5, -23.7, 1.2, 3).map((q) => ctx.P(q.u, q.v, z1)))
      );
      searchPill.classList.toggle("hb-hi", isActive);
    }
  });

  // Context: Left Category Sidebar
  const ctxG = svgEl("g", {}, ctx.root);
  const ctxRing = isoRRect(-47, -18, -25.5, 18.5, 2.0, 3);
  const ctxSlab = svgEl("path", { d: "", class: "hb-p" }, ctxG);
  const ctxDot = svgEl(
    "ellipse",
    { rx: r2(1.15 * ctx.cam.S), ry: r2(1.15 * ctx.cam.S * ctx.cam.k), class: "hb-dot" },
    ctxG
  );
  const ctxRows = [-12.5, -5.5, 1.5, 8.5, 14].map(() => svgEl("path", { d: "", class: "hb-l" }, ctxG));

  ctx.layers.push({
    region: "context",
    lift: 0,
    targetLift: 0,
    render: (lift, isActive) => {
      const z0 = 4.0 + lift;
      const z1 = 5.3 + lift;
      ctxSlab.setAttribute("d", slabPath(ctx.P, ctx.isFront, ctxRing, z0, z1));
      ctxSlab.classList.toggle("hb-hi", isActive);
      const [dx, dy] = ctx.P(-42.5, -12.5, z1);
      ctxDot.setAttribute("cx", String(r2(dx)));
      ctxDot.setAttribute("cy", String(r2(dy)));
      ctxDot.classList.toggle("hb-hi", isActive);
      const specs = [
        [-39, -12.5, -29.5],
        [-43, -5.5, -29],
        [-43, 1.5, -31.5],
        [-43, 8.5, -30],
        [-43, 14, -33]
      ];
      specs.forEach(([u0, v, u1], i) => {
        ctxRows[i].setAttribute("d", openPath([ctx.P(u0, v, z1), ctx.P(u1, v, z1)]));
        ctxRows[i].classList.toggle("hb-hi", isActive);
      });
    }
  });

  // Features: Middle 3-Item List + Right Detail Inspector Pane
  const listDefs: Array<[number, number]> = [
    [-18, -7.5],
    [-5, 5.5],
    [8, 18.5]
  ];
  const featG = svgEl("g", {}, ctx.root);
  const listCards = listDefs.map(([v0, v1]) => ({
    ring: isoRRect(-21.5, v0, 9.5, v1, 1.8, 3),
    vMid: (v0 + v1) / 2,
    slab: svgEl("path", { d: "", class: "hb-p" }, featG),
    line1: svgEl("path", { d: "", class: "hb-l hb-edge" }, featG),
    line2: svgEl("path", { d: "", class: "hb-l" }, featG)
  }));

  const detailRing = isoRRect(13.5, -18, 47, 18.5, 2.2, 3);
  const detailSlab = svgEl("path", { d: "", class: "hb-p" }, featG);
  const detailBridge = svgEl("path", { d: "", class: "hb-l hb-dash" }, featG);
  const detailLines = [0, 1, 2, 3].map(() => svgEl("path", { d: "", class: "hb-l" }, featG));

  ctx.layers.push({
    region: "features",
    lift: 0,
    targetLift: 0,
    render: (lift, isActive, filledFeatures) => {
      listCards.forEach((c, idx) => {
        const filled = idx < filledFeatures;
        const localLift = filled ? lift : lift * 0.55;
        const z0 = 4.0 + localLift;
        const z1 = (filled ? 5.5 : 4.8) + localLift;
        c.slab.setAttribute("d", slabPath(ctx.P, ctx.isFront, c.ring, z0, z1));
        c.slab.classList.toggle("hb-dash", !filled);
        c.slab.classList.toggle("hb-lo", !filled && !isActive);
        c.slab.classList.toggle("hb-hi", isActive && filled);
        c.slab.classList.toggle("hb-edge", isActive && !filled);

        c.line1.setAttribute(
          "d",
          openPath([ctx.P(-17.5, c.vMid - 1.6, z1), ctx.P(1, c.vMid - 1.6, z1)])
        );
        c.line2.setAttribute(
          "d",
          openPath([ctx.P(-17.5, c.vMid + 2, z1), ctx.P(5, c.vMid + 2, z1)])
        );
        [c.line1, c.line2].forEach((l, li) => {
          l.classList.toggle("hb-dash", !filled);
          l.classList.toggle("hb-lo", !filled);
          l.classList.toggle("hb-hi", isActive && filled && li === 0);
        });
      });

      const dz0 = 4.0 + lift * 0.8;
      const dz1 = 5.4 + lift * 0.8;
      detailSlab.setAttribute("d", slabPath(ctx.P, ctx.isFront, detailRing, dz0, dz1));
      detailSlab.classList.toggle("hb-hi", isActive);
      detailBridge.setAttribute("d", openPath([ctx.P(9.5, 0, dz1), ctx.P(13.5, 0, dz1)]));
      detailBridge.classList.toggle("hb-hi", isActive);
      const dSpecs = [
        [18, -11.5, 39],
        [18, -3.5, 42.5],
        [18, 3.5, 40],
        [18, 10.5, 33]
      ];
      dSpecs.forEach(([u0, v, u1], i) => {
        detailLines[i].setAttribute("d", openPath([ctx.P(u0, v, dz1), ctx.P(u1, v, dz1)]));
        detailLines[i].classList.toggle("hb-hi", isActive && i === 0);
      });
    }
  });

  // Acceptance: Bottom Status + Offline DB Integrity Link
  const accG = svgEl("g", {}, ctx.root);
  const accRing = isoRRect(-47, 21.5, 47, 29, 2.0, 3);
  const accSlab = svgEl("path", { d: "", class: "hb-p" }, accG);
  const accCircle = svgEl("path", { d: "", class: "hb-l hb-edge" }, accG);
  const accCheck = svgEl("path", { d: "", class: "hb-l hb-edge" }, accG);
  const accLine = svgEl("path", { d: "", class: "hb-l" }, accG);
  const accDbLink = svgEl("path", { d: "", class: "hb-l hb-dash" }, accG);

  ctx.layers.push({
    region: "acceptance",
    lift: 0,
    targetLift: 0,
    render: (lift, isActive) => {
      const z0 = 4.0 + lift;
      const z1 = 5.2 + lift;
      accSlab.setAttribute("d", slabPath(ctx.P, ctx.isFront, accRing, z0, z1));
      accSlab.classList.toggle("hb-hi", isActive);
      accCircle.setAttribute(
        "d",
        closedPath(isoCircle(-41.5, 25.25, 2.1, 14).map((q) => ctx.P(q.u, q.v, z1)))
      );
      accCircle.classList.toggle("hb-hi", isActive);
      accCheck.setAttribute(
        "d",
        openPath([
          ctx.P(-42.5, 25.25, z1),
          ctx.P(-41.6, 26.2, z1),
          ctx.P(-40.1, 24.2, z1)
        ])
      );
      accCheck.classList.toggle("hb-hi", isActive);
      accLine.setAttribute("d", openPath([ctx.P(-35, 25.25, z1), ctx.P(38, 25.25, z1)]));
      accLine.classList.toggle("hb-hi", isActive);
      accDbLink.setAttribute("d", openPath([ctx.P(-44, 29, z0), ctx.P(-44, 27, 0.8)]));
      accDbLink.classList.toggle("hb-hi", isActive);
    }
  });

  ctx.hitBoxes.push(
    { region: "identity", u0: -48, v0: -31, u1: 48, v1: -20.5 },
    { region: "context", u0: -48, v0: -19, u1: -24.5, v1: 19.5 },
    { region: "features", u0: -23, v0: -19, u1: 48, v1: 19.5 },
    { region: "acceptance", u0: -48, v0: 20.5, u1: 48, v1: 30.5 },
    { region: "shell", u0: -52, v0: -34.5, u1: 52, v1: 33.5 },
    { region: "guardrail", u0: -64, v0: -46, u1: 64, v1: 46 }
  );
}

/**
 * 3. 命令行 · 交互式 (cli-ts): 等轴测终端窗口 + $ prompt + 方向键交互勾选列表 + 本地配置层
 */
function buildCliTsScene(ctx: SceneBuilderContext): void {
  addGuardrailLayer(ctx);
  const baseG = addStaticBasePlate(ctx, -55, -37, 55, 37, -3.8, 0);
  addLine(baseG, ctx.P, [[-47, 35.2, 0], [-24, 35.2, 0]], "hb-l hb-lo");

  // Shell: Terminal Window
  const shellG = svgEl("g", {}, ctx.root);
  const shellRing = isoRRect(-49, -33, 49, 33, 3.8, 4);
  const shellSlab = svgEl("path", { d: "", class: "hb-p" }, shellG);
  const innerRule = svgEl("path", { d: "", class: "hb-l hb-lo hb-dash" }, shellG);

  ctx.layers.push({
    region: "shell",
    lift: 0,
    targetLift: 0,
    render: (lift, isActive) => {
      const z0 = 0.6 + lift * 0.45;
      const z1 = 2.4 + lift * 0.45;
      shellSlab.setAttribute("d", slabPath(ctx.P, ctx.isFront, shellRing, z0, z1));
      shellSlab.classList.toggle("hb-hi", isActive);
      innerRule.setAttribute("d", openPath([ctx.P(-44, 18.5, z1), ctx.P(44, 18.5, z1)]));
      innerRule.classList.toggle("hb-hi", isActive);
      innerRule.classList.toggle("hb-lo", !isActive);
    }
  });

  // Identity: Terminal Titlebar
  const idG = svgEl("g", {}, ctx.root);
  const idRing = isoRRect(-45, -29.5, 45, -21.5, 2.0, 3);
  const idSlab = svgEl("path", { d: "", class: "hb-p" }, idG);
  const dots = [-41, -37.5, -34].map(() =>
    svgEl(
      "ellipse",
      { rx: r2(0.85 * ctx.cam.S), ry: r2(0.85 * ctx.cam.S * ctx.cam.k), class: "hb-dot" },
      idG
    )
  );
  const titleBar = svgEl("path", { d: "", class: "hb-l hb-edge" }, idG);

  ctx.layers.push({
    region: "identity",
    lift: 0,
    targetLift: 0,
    render: (lift, isActive) => {
      const z0 = 2.5 + lift;
      const z1 = 3.8 + lift;
      idSlab.setAttribute("d", slabPath(ctx.P, ctx.isFront, idRing, z0, z1));
      idSlab.classList.toggle("hb-hi", isActive);
      [-41, -37.5, -34].forEach((u, i) => {
        const [cx, cy] = ctx.P(u, -25.5, z1);
        dots[i].setAttribute("cx", String(r2(cx)));
        dots[i].setAttribute("cy", String(r2(cy)));
        dots[i].classList.toggle("hb-hi", isActive);
      });
      titleBar.setAttribute("d", openPath([ctx.P(-14, -25.5, z1), ctx.P(14, -25.5, z1)]));
      titleBar.classList.toggle("hb-hi", isActive);
    }
  });

  // Context: $ prompt Command Line
  const ctxG = svgEl("g", {}, ctx.root);
  const ctxRing = isoRRect(-45, -18, 45, -9.5, 2.0, 3);
  const ctxSlab = svgEl("path", { d: "", class: "hb-p" }, ctxG);
  const chevron = svgEl("path", { d: "", class: "hb-l hb-edge" }, ctxG);
  const cmdLine = svgEl("path", { d: "", class: "hb-l" }, ctxG);
  const cursorBlock = svgEl("path", { d: "", class: "hb-p" }, ctxG);

  ctx.layers.push({
    region: "context",
    lift: 0,
    targetLift: 0,
    render: (lift, isActive) => {
      const z0 = 2.5 + lift;
      const z1 = 3.8 + lift;
      ctxSlab.setAttribute("d", slabPath(ctx.P, ctx.isFront, ctxRing, z0, z1));
      ctxSlab.classList.toggle("hb-hi", isActive);
      chevron.setAttribute(
        "d",
        openPath([
          ctx.P(-40.5, -15.3, z1),
          ctx.P(-38.2, -13.75, z1),
          ctx.P(-40.5, -12.2, z1)
        ])
      );
      chevron.classList.toggle("hb-hi", isActive);
      cmdLine.setAttribute("d", openPath([ctx.P(-35, -13.75, z1), ctx.P(12, -13.75, z1)]));
      cmdLine.classList.toggle("hb-hi", isActive);
      cursorBlock.setAttribute(
        "d",
        closedPath(isoRRect(14.5, -15.4, 17.5, -12.1, 0.4, 2).map((q) => ctx.P(q.u, q.v, z1)))
      );
      cursorBlock.classList.toggle("hb-hi", isActive);
    }
  });

  // Features: 3 Arrow-key Interactive Selection Rows
  const rowDefs: Array<[number, number]> = [
    [-6, 0.5],
    [2.5, 9],
    [11, 17.5]
  ];
  const featRows = rowDefs.map(([v0, v1], idx) => {
    const g = svgEl("g", {}, ctx.root);
    return {
      ring: isoRRect(-45, v0, 45, v1, 1.8, 3),
      vMid: (v0 + v1) / 2,
      slab: svgEl("path", { d: "", class: "hb-p" }, g),
      arrow: idx === 0 ? svgEl("path", { d: "", class: "hb-l hb-edge" }, g) : null,
      bullet: svgEl("path", { d: "", class: "hb-l" }, g),
      dot:
        idx === 0
          ? svgEl(
              "ellipse",
              { rx: r2(0.95 * ctx.cam.S), ry: r2(0.95 * ctx.cam.S * ctx.cam.k), class: "hb-dot" },
              g
            )
          : null,
      text: svgEl("path", { d: "", class: "hb-l" }, g)
    };
  });

  ctx.layers.push({
    region: "features",
    lift: 0,
    targetLift: 0,
    render: (lift, isActive, filledFeatures) => {
      featRows.forEach((row, idx) => {
        const filled = idx < filledFeatures;
        const localLift = filled ? lift : lift * 0.55;
        const z0 = 2.5 + localLift;
        const z1 = (filled ? 4.0 : 3.3) + localLift;
        row.slab.setAttribute("d", slabPath(ctx.P, ctx.isFront, row.ring, z0, z1));
        row.slab.classList.toggle("hb-dash", !filled);
        row.slab.classList.toggle("hb-lo", !filled && !isActive);
        row.slab.classList.toggle("hb-hi", isActive && filled);
        row.slab.classList.toggle("hb-edge", isActive && !filled);

        if (row.arrow) {
          row.arrow.setAttribute(
            "d",
            openPath([
              ctx.P(-41, row.vMid - 1.3, z1),
              ctx.P(-39, row.vMid, z1),
              ctx.P(-41, row.vMid + 1.3, z1)
            ])
          );
          row.arrow.classList.toggle("hb-hi", isActive && filled);
          row.arrow.classList.toggle("hb-lo", !filled);
        }

        row.bullet.setAttribute(
          "d",
          closedPath(isoCircle(-34.5, row.vMid, 1.7, 12).map((q) => ctx.P(q.u, q.v, z1)))
        );
        row.bullet.classList.toggle("hb-dash", !filled);
        row.bullet.classList.toggle("hb-hi", isActive && filled);
        row.bullet.classList.toggle("hb-lo", !filled);

        if (row.dot) {
          const [dx, dy] = ctx.P(-34.5, row.vMid, z1);
          row.dot.setAttribute("cx", String(r2(dx)));
          row.dot.setAttribute("cy", String(r2(dy)));
          row.dot.classList.toggle("hb-hi", isActive && filled);
          row.dot.classList.toggle("hb-lo", !filled);
        }

        const endU = [22, 16, 28][idx];
        row.text.setAttribute("d", openPath([ctx.P(-29, row.vMid, z1), ctx.P(endU, row.vMid, z1)]));
        row.text.classList.toggle("hb-dash", !filled);
        row.text.classList.toggle("hb-hi", isActive && filled);
        row.text.classList.toggle("hb-lo", !filled);
      });
    }
  });

  // Acceptance: Bottom Terminal Output & Check Bar
  const accG = svgEl("g", {}, ctx.root);
  const accRing = isoRRect(-45, 20.5, 45, 29.5, 2.0, 3);
  const accSlab = svgEl("path", { d: "", class: "hb-p" }, accG);
  const accCheck = svgEl("path", { d: "", class: "hb-l hb-edge" }, accG);
  const accLine1 = svgEl("path", { d: "", class: "hb-l" }, accG);
  const accLine2 = svgEl("path", { d: "", class: "hb-l hb-lo" }, accG);

  ctx.layers.push({
    region: "acceptance",
    lift: 0,
    targetLift: 0,
    render: (lift, isActive) => {
      const z0 = 2.5 + lift;
      const z1 = 3.8 + lift;
      accSlab.setAttribute("d", slabPath(ctx.P, ctx.isFront, accRing, z0, z1));
      accSlab.classList.toggle("hb-hi", isActive);
      accCheck.setAttribute(
        "d",
        openPath([
          ctx.P(-40.5, 24.8, z1),
          ctx.P(-39.2, 26.2, z1),
          ctx.P(-36.8, 23.4, z1)
        ])
      );
      accCheck.classList.toggle("hb-hi", isActive);
      accLine1.setAttribute("d", openPath([ctx.P(-32, 23.8, z1), ctx.P(26, 23.8, z1)]));
      accLine2.setAttribute("d", openPath([ctx.P(-32, 26.8, z1), ctx.P(8, 26.8, z1)]));
      accLine1.classList.toggle("hb-hi", isActive);
      accLine2.classList.toggle("hb-hi", isActive);
    }
  });

  ctx.hitBoxes.push(
    { region: "identity", u0: -46, v0: -31, u1: 46, v1: -20.5 },
    { region: "context", u0: -46, v0: -19, u1: 46, v1: -8.5 },
    { region: "features", u0: -46, v0: -7, u1: 46, v1: 18.5 },
    { region: "acceptance", u0: -46, v0: 19.5, u1: 46, v1: 31 },
    { region: "shell", u0: -51, v0: -34.5, u1: 51, v1: 34.5 },
    { region: "guardrail", u0: -64, v0: -46, u1: 64, v1: 46 }
  );
}

/**
 * 4. 命令行 · 高性能单文件 (cli-rust):
 *    指令入口 -> 单文件核心引擎块 -> --json / --dry-run 分支输出 -> 底层存储
 */
function buildCliRustScene(ctx: SceneBuilderContext): void {
  addGuardrailLayer(ctx);
  const baseG = addStaticBasePlate(ctx, -55, -36, 55, 36, -4.0, 0);
  // Storage bus lines underneath
  addLine(baseG, ctx.P, [[-34, 34, 0], [34, 34, 0]], "hb-l hb-lo");

  // Shell: Pipeline Chassis & Central Single-File Binary Core
  const shellG = svgEl("g", {}, ctx.root);
  const railRing = isoRRect(-50, -31, 50, 31, 3.6, 4);
  const railSlab = svgEl("path", { d: "", class: "hb-p" }, shellG);
  const coreRing = isoRRect(-13.5, -14.5, 10.5, 14.5, 2.8, 3);
  const coreSlab = svgEl("path", { d: "", class: "hb-p" }, shellG);
  const coreDiamond = svgEl("path", { d: "", class: "hb-l hb-edge" }, shellG);
  const inBus = svgEl("path", { d: "", class: "hb-l hb-edge" }, shellG);
  const outBuses = [-10.5, 0, 10.5].map(() => svgEl("path", { d: "", class: "hb-l hb-edge" }, shellG));

  ctx.layers.push({
    region: "shell",
    lift: 0,
    targetLift: 0,
    render: (lift, isActive) => {
      const rz0 = 0.5 + lift * 0.35;
      const rz1 = 1.8 + lift * 0.35;
      railSlab.setAttribute("d", slabPath(ctx.P, ctx.isFront, railRing, rz0, rz1));
      railSlab.classList.toggle("hb-hi", isActive);

      const cz0 = rz1;
      const cz1 = 5.4 + lift * 0.6;
      coreSlab.setAttribute("d", slabPath(ctx.P, ctx.isFront, coreRing, cz0, cz1));
      coreSlab.classList.toggle("hb-hi", isActive);
      coreDiamond.setAttribute(
        "d",
        closedPath([
          ctx.P(-1.5, -7.5, cz1),
          ctx.P(5.5, 0, cz1),
          ctx.P(-1.5, 7.5, cz1),
          ctx.P(-8.5, 0, cz1)
        ])
      );
      coreDiamond.classList.toggle("hb-hi", isActive);

      inBus.setAttribute("d", openPath([ctx.P(-22, 0, rz1 + 0.6), ctx.P(-13.5, 0, rz1 + 0.6)]));
      inBus.classList.toggle("hb-hi", isActive);

      [-10.5, 0, 10.5].forEach((v, i) => {
        outBuses[i].setAttribute(
          "d",
          openPath([ctx.P(10.5, v * 0.45, rz1 + 0.6), ctx.P(15, v, rz1 + 0.6), ctx.P(19, v, rz1 + 0.6)])
        );
        outBuses[i].classList.toggle("hb-hi", isActive);
      });
    }
  });

  // Identity: Command Signature & Contract Header
  const idG = svgEl("g", {}, ctx.root);
  const idRing = isoRRect(-46, -27.5, 46, -19, 2.0, 3);
  const idSlab = svgEl("path", { d: "", class: "hb-p" }, idG);
  const idTag = svgEl("path", { d: "", class: "hb-l hb-edge" }, idG);
  const idLine = svgEl("path", { d: "", class: "hb-l" }, idG);

  ctx.layers.push({
    region: "identity",
    lift: 0,
    targetLift: 0,
    render: (lift, isActive) => {
      const z0 = 2.0 + lift;
      const z1 = 3.4 + lift;
      idSlab.setAttribute("d", slabPath(ctx.P, ctx.isFront, idRing, z0, z1));
      idSlab.classList.toggle("hb-hi", isActive);
      idTag.setAttribute(
        "d",
        closedPath(isoRRect(-42, -25.5, -24, -21, 1.2, 3).map((q) => ctx.P(q.u, q.v, z1)))
      );
      idTag.classList.toggle("hb-hi", isActive);
      idLine.setAttribute("d", openPath([ctx.P(-19, -23.25, z1), ctx.P(38, -23.25, z1)]));
      idLine.classList.toggle("hb-hi", isActive);
    }
  });

  // Context: Left CLI Instruction Input Node
  const ctxG = svgEl("g", {}, ctx.root);
  const ctxRing = isoRRect(-46, -14.5, -22, 14.5, 2.2, 3);
  const ctxSlab = svgEl("path", { d: "", class: "hb-p" }, ctxG);
  const ctxChevron = svgEl("path", { d: "", class: "hb-l hb-edge" }, ctxG);
  const ctxLines = [-2, 5.5].map(() => svgEl("path", { d: "", class: "hb-l" }, ctxG));

  ctx.layers.push({
    region: "context",
    lift: 0,
    targetLift: 0,
    render: (lift, isActive) => {
      const z0 = 2.0 + lift;
      const z1 = 4.0 + lift;
      ctxSlab.setAttribute("d", slabPath(ctx.P, ctx.isFront, ctxRing, z0, z1));
      ctxSlab.classList.toggle("hb-hi", isActive);
      ctxChevron.setAttribute(
        "d",
        openPath([
          ctx.P(-41, -9.5, z1),
          ctx.P(-38.2, -7.8, z1),
          ctx.P(-41, -6.1, z1)
        ])
      );
      ctxChevron.classList.toggle("hb-hi", isActive);
      ctxLines[0].setAttribute("d", openPath([ctx.P(-35, -7.8, z1), ctx.P(-26.5, -7.8, z1)]));
      ctxLines[1].setAttribute("d", openPath([ctx.P(-41, 2.5, z1), ctx.P(-27, 2.5, z1)]));
      ctxLines.forEach((l) => l.classList.toggle("hb-hi", isActive));
    }
  });

  // Features: 3 Pipeline Output Branches (--json, --dry-run, subcommand)
  const branchDefs: Array<[number, number]> = [
    [-15, -6.5],
    [-4.2, 4.3],
    [6.5, 15]
  ];
  const branches = branchDefs.map(([v0, v1]) => {
    const g = svgEl("g", {}, ctx.root);
    return {
      ring: isoRRect(19, v0, 46, v1, 1.8, 3),
      vMid: (v0 + v1) / 2,
      slab: svgEl("path", { d: "", class: "hb-p" }, g),
      dot: svgEl(
        "ellipse",
        { rx: r2(0.95 * ctx.cam.S), ry: r2(0.95 * ctx.cam.S * ctx.cam.k), class: "hb-dot" },
        g
      ),
      line: svgEl("path", { d: "", class: "hb-l" }, g)
    };
  });

  ctx.layers.push({
    region: "features",
    lift: 0,
    targetLift: 0,
    render: (lift, isActive, filledFeatures) => {
      branches.forEach((b, idx) => {
        const filled = idx < filledFeatures;
        const localLift = filled ? lift : lift * 0.55;
        const z0 = 2.0 + localLift;
        const z1 = (filled ? 3.9 : 3.2) + localLift;
        b.slab.setAttribute("d", slabPath(ctx.P, ctx.isFront, b.ring, z0, z1));
        b.slab.classList.toggle("hb-dash", !filled);
        b.slab.classList.toggle("hb-lo", !filled && !isActive);
        b.slab.classList.toggle("hb-hi", isActive && filled);
        b.slab.classList.toggle("hb-edge", isActive && !filled);

        const [dx, dy] = ctx.P(23, b.vMid, z1);
        b.dot.setAttribute("cx", String(r2(dx)));
        b.dot.setAttribute("cy", String(r2(dy)));
        b.dot.classList.toggle("hb-hi", isActive && filled);
        b.dot.classList.toggle("hb-lo", !filled);

        b.line.setAttribute("d", openPath([ctx.P(26.5, b.vMid, z1), ctx.P(41.5, b.vMid, z1)]));
        b.line.classList.toggle("hb-dash", !filled);
        b.line.classList.toggle("hb-hi", isActive && filled);
        b.line.classList.toggle("hb-lo", !filled);
      });
    }
  });

  // Acceptance: Bottom Exit-0 & Return Verification Loop
  const accG = svgEl("g", {}, ctx.root);
  const accRing = isoRRect(-46, 19.5, 46, 28, 2.0, 3);
  const accSlab = svgEl("path", { d: "", class: "hb-p" }, accG);
  const accCircle = svgEl("path", { d: "", class: "hb-l hb-edge" }, accG);
  const accCheck = svgEl("path", { d: "", class: "hb-l hb-edge" }, accG);
  const accLoopLine = svgEl("path", { d: "", class: "hb-l" }, accG);

  ctx.layers.push({
    region: "acceptance",
    lift: 0,
    targetLift: 0,
    render: (lift, isActive) => {
      const z0 = 2.0 + lift;
      const z1 = 3.4 + lift;
      accSlab.setAttribute("d", slabPath(ctx.P, ctx.isFront, accRing, z0, z1));
      accSlab.classList.toggle("hb-hi", isActive);
      accCircle.setAttribute(
        "d",
        closedPath(isoCircle(39, 23.75, 2.1, 14).map((q) => ctx.P(q.u, q.v, z1)))
      );
      accCircle.classList.toggle("hb-hi", isActive);
      accCheck.setAttribute(
        "d",
        openPath([
          ctx.P(37.9, 23.75, z1),
          ctx.P(38.9, 24.8, z1),
          ctx.P(40.5, 22.6, z1)
        ])
      );
      accCheck.classList.toggle("hb-hi", isActive);
      accLoopLine.setAttribute("d", openPath([ctx.P(-40, 23.75, z1), ctx.P(33, 23.75, z1)]));
      accLoopLine.classList.toggle("hb-hi", isActive);
    }
  });

  ctx.hitBoxes.push(
    { region: "identity", u0: -47, v0: -29, u1: 47, v1: -18 },
    { region: "context", u0: -47, v0: -16, u1: -20, v1: 16 },
    { region: "features", u0: 17, v0: -16, u1: 47, v1: 16 },
    { region: "acceptance", u0: -47, v0: 18, u1: 47, v1: 29.5 },
    { region: "shell", u0: -52, v0: -32.5, u1: 52, v1: 32.5 },
    { region: "guardrail", u0: -64, v0: -46, u1: 64, v1: 46 }
  );
}

/**
 * 5. 还不确定 (general): 等轴测极简原型画布 + 3 个核心模块积木 + 验收勾环
 */
function buildGeneralScene(ctx: SceneBuilderContext): void {
  addGuardrailLayer(ctx);
  addStaticBasePlate(ctx, -53, -35, 53, 35, -3.5, 0);

  // Shell: Lightweight Prototype Frame + Subtle Grid Crosshairs
  const shellG = svgEl("g", {}, ctx.root);
  const shellRing = isoRRect(-48, -32, 48, 32, 3.8, 4);
  const shellSlab = svgEl("path", { d: "", class: "hb-p" }, shellG);
  const crossH = svgEl("path", { d: "", class: "hb-l hb-lo hb-dash" }, shellG);
  const crossV = svgEl("path", { d: "", class: "hb-l hb-lo hb-dash" }, shellG);

  ctx.layers.push({
    region: "shell",
    lift: 0,
    targetLift: 0,
    render: (lift, isActive) => {
      const z0 = 0.6 + lift * 0.45;
      const z1 = 2.1 + lift * 0.45;
      shellSlab.setAttribute("d", slabPath(ctx.P, ctx.isFront, shellRing, z0, z1));
      shellSlab.classList.toggle("hb-hi", isActive);
      crossH.setAttribute("d", openPath([ctx.P(-43, 0, z1), ctx.P(43, 0, z1)]));
      crossV.setAttribute("d", openPath([ctx.P(-15, -17, z1), ctx.P(-15, 17, z1)]));
      [crossH, crossV].forEach((c) => {
        c.classList.toggle("hb-hi", isActive);
        c.classList.toggle("hb-lo", !isActive);
      });
    }
  });

  // Identity: Minimal Header Capsule
  const idG = svgEl("g", {}, ctx.root);
  const idRing = isoRRect(-42, -27.5, 42, -19.5, 2.2, 3);
  const idSlab = svgEl("path", { d: "", class: "hb-p" }, idG);
  const idLine = svgEl("path", { d: "", class: "hb-l hb-edge" }, idG);

  ctx.layers.push({
    region: "identity",
    lift: 0,
    targetLift: 0,
    render: (lift, isActive) => {
      const z0 = 2.2 + lift;
      const z1 = 3.5 + lift;
      idSlab.setAttribute("d", slabPath(ctx.P, ctx.isFront, idRing, z0, z1));
      idSlab.classList.toggle("hb-hi", isActive);
      idLine.setAttribute("d", openPath([ctx.P(-36, -23.5, z1), ctx.P(18, -23.5, z1)]));
      idLine.classList.toggle("hb-hi", isActive);
    }
  });

  // Context: Left Scenario / Entry Block
  const ctxG = svgEl("g", {}, ctx.root);
  const ctxRing = isoRRect(-42, -15, -18, 14.5, 2.2, 3);
  const ctxSlab = svgEl("path", { d: "", class: "hb-p" }, ctxG);
  const ctxDot = svgEl(
    "ellipse",
    { rx: r2(1.25 * ctx.cam.S), ry: r2(1.25 * ctx.cam.S * ctx.cam.k), class: "hb-dot" },
    ctxG
  );
  const ctxLine1 = svgEl("path", { d: "", class: "hb-l" }, ctxG);
  const ctxLine2 = svgEl("path", { d: "", class: "hb-l" }, ctxG);

  ctx.layers.push({
    region: "context",
    lift: 0,
    targetLift: 0,
    render: (lift, isActive) => {
      const z0 = 2.2 + lift;
      const z1 = 3.6 + lift;
      ctxSlab.setAttribute("d", slabPath(ctx.P, ctx.isFront, ctxRing, z0, z1));
      ctxSlab.classList.toggle("hb-hi", isActive);
      const [dx, dy] = ctx.P(-36.5, -9, z1);
      ctxDot.setAttribute("cx", String(r2(dx)));
      ctxDot.setAttribute("cy", String(r2(dy)));
      ctxDot.classList.toggle("hb-hi", isActive);
      ctxLine1.setAttribute("d", openPath([ctx.P(-37, 0, z1), ctx.P(-23, 0, z1)]));
      ctxLine2.setAttribute("d", openPath([ctx.P(-37, 7, z1), ctx.P(-26, 7, z1)]));
      [ctxLine1, ctxLine2].forEach((l) => l.classList.toggle("hb-hi", isActive));
    }
  });

  // Features: 3 Sculptural Modular Blocks
  const blockDefs: Array<{ u0: number; v0: number; u1: number; v1: number }> = [
    { u0: -12, v0: -15, u1: 13, v1: -1.5 },
    { u0: 17, v0: -15, u1: 42, v1: -1.5 },
    { u0: -12, v0: 2.5, u1: 42, v1: 14.5 }
  ];
  const modBlocks = blockDefs.map((b) => {
    const g = svgEl("g", {}, ctx.root);
    return {
      ...b,
      ring: isoRRect(b.u0, b.v0, b.u1, b.v1, 2.2, 3),
      slab: svgEl("path", { d: "", class: "hb-p" }, g),
      line: svgEl("path", { d: "", class: "hb-l hb-edge" }, g)
    };
  });

  ctx.layers.push({
    region: "features",
    lift: 0,
    targetLift: 0,
    render: (lift, isActive, filledFeatures) => {
      modBlocks.forEach((b, idx) => {
        const filled = idx < filledFeatures;
        const localLift = filled ? lift : lift * 0.55;
        const z0 = 2.4 + localLift;
        const z1 = (filled ? 5.2 : 3.8) + localLift;
        b.slab.setAttribute("d", slabPath(ctx.P, ctx.isFront, b.ring, z0, z1));
        b.slab.classList.toggle("hb-dash", !filled);
        b.slab.classList.toggle("hb-lo", !filled && !isActive);
        b.slab.classList.toggle("hb-hi", isActive && filled);
        b.slab.classList.toggle("hb-edge", isActive && !filled);

        const vMid = (b.v0 + b.v1) / 2;
        b.line.setAttribute("d", openPath([ctx.P(b.u0 + 4.5, vMid, z1), ctx.P(b.u1 - 5.5, vMid, z1)]));
        b.line.classList.toggle("hb-dash", !filled);
        b.line.classList.toggle("hb-hi", isActive && filled);
        b.line.classList.toggle("hb-lo", !filled);
      });
    }
  });

  // Acceptance: Verification Check Loop
  const accG = svgEl("g", {}, ctx.root);
  const accRing = isoRRect(-42, 19, 42, 27.5, 2.2, 3);
  const accSlab = svgEl("path", { d: "", class: "hb-p" }, accG);
  const accLoop = svgEl("path", { d: "", class: "hb-l hb-edge" }, accG);
  const accCheck = svgEl("path", { d: "", class: "hb-l hb-edge" }, accG);
  const accBar = svgEl("path", { d: "", class: "hb-l" }, accG);

  ctx.layers.push({
    region: "acceptance",
    lift: 0,
    targetLift: 0,
    render: (lift, isActive) => {
      const z0 = 2.2 + lift;
      const z1 = 3.5 + lift;
      accSlab.setAttribute("d", slabPath(ctx.P, ctx.isFront, accRing, z0, z1));
      accSlab.classList.toggle("hb-hi", isActive);
      accLoop.setAttribute(
        "d",
        closedPath(isoCircle(35.5, 23.25, 2.3, 14).map((q) => ctx.P(q.u, q.v, z1)))
      );
      accLoop.classList.toggle("hb-hi", isActive);
      accCheck.setAttribute(
        "d",
        openPath([
          ctx.P(34.3, 23.25, z1),
          ctx.P(35.4, 24.4, z1),
          ctx.P(37, 22.1, z1)
        ])
      );
      accCheck.classList.toggle("hb-hi", isActive);
      accBar.setAttribute("d", openPath([ctx.P(-36, 23.25, z1), ctx.P(29, 23.25, z1)]));
      accBar.classList.toggle("hb-hi", isActive);
    }
  });

  ctx.hitBoxes.push(
    { region: "identity", u0: -43, v0: -29, u1: 43, v1: -18.5 },
    { region: "context", u0: -43, v0: -16, u1: -17, v1: 16 },
    { region: "features", u0: -14, v0: -16, u1: 43, v1: 16 },
    { region: "acceptance", u0: -43, v0: 18, u1: 43, v1: 29 },
    { region: "shell", u0: -50, v0: -33.5, u1: 50, v1: 33.5 },
    { region: "guardrail", u0: -64, v0: -46, u1: 64, v1: 46 }
  );
}

const SCENE_BUILDERS: Record<ScenarioId, (ctx: SceneBuilderContext) => void> = {
  web: buildWebScene,
  desktop: buildDesktopScene,
  "cli-ts": buildCliTsScene,
  "cli-rust": buildCliRustScene,
  general: buildGeneralScene
};

export function getRegionMeta(
  region: BlueprintRegion | null,
  scenarioId: ScenarioId,
  filledFeatures: number
): { tag: string; hint: string } {
  switch (region) {
    case "identity":
      return {
        tag: "REGION / 顶栏与定位",
        hint: "影响：顶部标题栏与一句话定位"
      };
    case "context":
      return {
        tag: "REGION / 用户与入口",
        hint: "影响：使用对象、场景入口与痛点起点"
      };
    case "features":
      return {
        tag: `REGION / 核心功能 · ${filledFeatures}/3 项`,
        hint: "影响：主画布核心模块（已填几条，实线激活几块）"
      };
    case "guardrail":
      return {
        tag: "REGION / 范围边界",
        hint: "影响：外围边界围栏，约束 AI 不做多余功能"
      };
    case "shell":
      return {
        tag: "REGION / 视觉壳层",
        hint: "影响：外框壳层、布局骨架与交互手感"
      };
    case "acceptance":
      return {
        tag: "REGION / 验收闭环",
        hint: "影响：底部验收校验层与完成自检"
      };
    case "morphology":
    default: {
      const morphologyMap: Record<ScenarioId, { tag: string; hint: string }> = {
        web: {
          tag: "MORPHOLOGY / 网页应用",
          hint: "浏览器视窗 + Bento 功能块 · 悬停图元或聚焦字段查看联动"
        },
        desktop: {
          tag: "MORPHOLOGY / 桌面软件",
          hint: "原生三栏窗口 + 离线数据库 · 悬停图元或聚焦字段查看联动"
        },
        "cli-ts": {
          tag: "MORPHOLOGY / 命令行 · 交互式",
          hint: "终端窗口 + 方向键交互菜单 · 悬停图元或聚焦字段查看联动"
        },
        "cli-rust": {
          tag: "MORPHOLOGY / 命令行 · 高性能",
          hint: "指令入口 → 单文件核心 → 输出分支 · 悬停图元或聚焦字段查看联动"
        },
        general: {
          tag: "MORPHOLOGY / 极简原型",
          hint: "轻量化画布 + 核心模块积木 · 悬停图元或聚焦字段查看联动"
        }
      };
      return morphologyMap[scenarioId];
    }
  }
}

export function mountBlueprintFigure(
  host: HTMLElement,
  initial: BlueprintFigureOptions
): BlueprintFigureController {
  let state: BlueprintFigureOptions = { ...initial };
  let hoveredRegion: BlueprintRegion | null = null;
  let rafId = 0;
  let lastTime = 0;

  const cam = createIsoCam(45, 0.5, 2.02);
  fitIso(
    cam,
    [
      [-64, -46, -5.5],
      [64, -46, -5.5],
      [-64, 46, -5.5],
      [64, 46, -5.5],
      [64, 46, 7.5]
    ],
    VIEW_W / 2,
    VIEW_H / 2 + 4
  );

  const P = projectIso(cam);
  const sAz = Math.sin(cam.az);
  const cAz = Math.cos(cam.az);
  const isFront = (q: IsoPoint) => q.nu * sAz + q.nv * cAz >= -1e-6;

  const svg = svgEl(
    "svg",
    { viewBox: `0 0 ${VIEW_W} ${VIEW_H}`, "aria-hidden": "true" },
    host
  );
  svg.style.display = "block";
  svg.style.width = "100%";
  svg.style.height = "100%";

  const style = svgEl("style", {}, svg);
  style.textContent = `
    .hb-p { fill: var(--hairline-plate, #ffffff); stroke: var(--hairline-edge, #a4a4ac); stroke-width: var(--hairline-stroke, 0.9); vector-effect: non-scaling-stroke; stroke-linejoin: round; stroke-linecap: round; transition: stroke 220ms cubic-bezier(0.22,1,0.36,1); }
    .hb-l { fill: none; stroke: var(--hairline-mid, #c3c3c9); stroke-width: var(--hairline-stroke, 0.9); vector-effect: non-scaling-stroke; stroke-linejoin: round; stroke-linecap: round; transition: stroke 220ms cubic-bezier(0.22,1,0.36,1); }
    .hb-lo { stroke: var(--hairline-lo, #e0e0e4); }
    .hb-edge { stroke: var(--hairline-edge, #a4a4ac); }
    .hb-hi { stroke: var(--hairline-hi, #232327); }
    .hb-dash { stroke-dasharray: 2 3.2; }
    .hb-dot { fill: var(--hairline-edge, #a4a4ac); stroke: none; transition: fill 220ms cubic-bezier(0.22,1,0.36,1); }
    .hb-dot.hb-hi { fill: var(--hairline-hi, #232327); }
    .hb-dot.hb-lo { fill: var(--hairline-lo, #e0e0e4); }
  `;

  let root = svgEl("g", {}, svg);
  let layers: DynamicLayer[] = [];
  let hitBoxes: HitBox[] = [];

  const getEffectiveRegion = (): BlueprintRegion | null =>
    hoveredRegion ?? state.activeRegion ?? null;

  const renderLayers = () => {
    const effective = getEffectiveRegion();
    for (const layer of layers) {
      const isActive = effective === layer.region;
      layer.render(layer.lift, isActive, state.filledFeatures);
    }
  };

  const syncTargets = () => {
    const effective = getEffectiveRegion();
    for (const layer of layers) {
      layer.targetLift = effective === layer.region ? 2.4 : 0;
    }
  };

  const tick = (now: number) => {
    rafId = 0;
    const dt = Math.min(0.05, lastTime ? (now - lastTime) / 1000 : 0.016);
    lastTime = now;
    const rate = 1 - Math.exp(-16 * dt);
    let moving = false;

    for (const layer of layers) {
      const diff = layer.targetLift - layer.lift;
      if (Math.abs(diff) > 0.01) {
        layer.lift += diff * rate;
        moving = true;
      } else {
        layer.lift = layer.targetLift;
      }
    }

    renderLayers();
    if (moving) {
      rafId = requestAnimationFrame(tick);
    } else {
      lastTime = 0;
    }
  };

  const scheduleRender = () => {
    syncTargets();
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      for (const layer of layers) {
        layer.lift = layer.targetLift;
      }
      renderLayers();
      return;
    }
    if (!rafId) {
      rafId = requestAnimationFrame(tick);
    }
  };

  const rebuildScene = (animateEnter = false) => {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
      lastTime = 0;
    }
    root.remove();
    root = svgEl("g", {}, svg);
    layers = [];
    hitBoxes = [];

    const builder = SCENE_BUILDERS[state.scenarioId];
    builder({
      root,
      cam,
      P,
      isFront,
      layers,
      hitBoxes
    });

    syncTargets();
    for (const layer of layers) {
      layer.lift = layer.targetLift;
    }
    renderLayers();

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (animateEnter && !prefersReduced && typeof root.animate === "function") {
      root.animate(
        [
          { opacity: 0.35, transform: "translateY(4px)" },
          { opacity: 1, transform: "translateY(0)" }
        ],
        { duration: 220, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
      );
    }
  };

  const hitTest = (clientX: number, clientY: number): BlueprintRegion | null => {
    const rect = host.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const sx = ((clientX - rect.left) / rect.width) * VIEW_W;
    const sy = ((clientY - rect.top) / rect.height) * VIEW_H;
    const [u, v] = unprojectIso(cam, sx, sy, 2.4);

    for (const box of hitBoxes) {
      if (u >= box.u0 && u <= box.u1 && v >= box.v0 && v <= box.v1) {
        return box.region;
      }
    }
    return null;
  };

  const onPointerMove = (e: PointerEvent) => {
    const nextHover = hitTest(e.clientX, e.clientY);
    if (nextHover !== hoveredRegion) {
      hoveredRegion = nextHover;
      state.onHoverRegion?.(hoveredRegion);
      scheduleRender();
    }
  };

  const onPointerLeave = () => {
    if (hoveredRegion !== null) {
      hoveredRegion = null;
      state.onHoverRegion?.(null);
      scheduleRender();
    }
  };

  const onClick = (e: MouseEvent) => {
    const targetRegion = hitTest(e.clientX, e.clientY);
    if (targetRegion) {
      state.onSelectRegion?.(targetRegion);
    }
  };

  host.addEventListener("pointermove", onPointerMove);
  host.addEventListener("pointerleave", onPointerLeave);
  host.addEventListener("click", onClick);

  rebuildScene();

  return {
    update(next) {
      const scenarioChanged =
        next.scenarioId !== undefined && next.scenarioId !== state.scenarioId;
      state = { ...state, ...next };

      if (scenarioChanged) {
        hoveredRegion = null;
        rebuildScene(true);
        return;
      }

      scheduleRender();
    },
    destroy() {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      host.removeEventListener("pointermove", onPointerMove);
      host.removeEventListener("pointerleave", onPointerLeave);
      host.removeEventListener("click", onClick);
      svg.remove();
    }
  };
}
