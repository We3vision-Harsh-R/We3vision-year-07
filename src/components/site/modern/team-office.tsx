"use client";

import "@/styles/team.css";
import "@/styles/office-timeline.css";






import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { byDepartment, tierOf, type TeamPerson } from "@/lib/team-shared";
import {
  CSEAT,
  CXO_CAP,
  CZH,
  MAX_PODS,
  MEET,
  MGR_CAP,
  MGR_SEATS,
  MZH,
  MZW,
  POD_SEATS,
  TEAM_SEATS,
  TZH,
  TZW,
  WORK,
  cxoSlots,
  placeInSeats,
  podCount,
  type Seat,
} from "@/lib/team-seats";
import { GlowEdge } from "../glow-edge";
import { PersonTop } from "../timeline-art";
import { BOARDS } from "../timeline-boards";

// The office of We3vision on the Team page, in the look of the office at the end of the About timeline (floor, walls, plants, tables with
// laptops, chairs, colleagues who walk about), with the real people of the company in it, arranged as the company is built:
//   top      the leaders (the department "Leadership"), at a long desk in the middle of the office, with their title under them
//   middle   the managers (the department "Managers") at a long table with a chair at the end
//   bottom   the teams (every other department), a corner each, hanging from a line that comes down from the managers; a big team gets a
//            wider corner (one more table island for every 9 people), so the biggest team is also the widest corner of the office
// Who sits where is chosen in the admin panel (Team, "Seat"); people without a seat sit down in the order of the list (lib/team-seats.ts).
// Everything is on one screen: there is no camera and no zoom. The drawing grows and shrinks with the width of the screen (laptop to big
// desktop); when the width is small the teams go into more rows instead of becoming tiny. Point at a person (tap, or tab to the person)
// and a card opens next to them: photo, name, role, a few words and a link. The people come from the admin panel (Team). The same component
// draws the preview there (`preview`, with the person that is being edited marked).
// The look is the .of-* rules of the About office and the .to2-* rules in globals.css.

const HUES = [300, 340, 20, 60, 100, 200, 250];
const WALKER_TONES = [40, 300, 100, 200, 340];

// which wall board suits which team (the boards of timeline-boards.tsx: brand, web, mobile, AI, metaverse, UI/UX, CRM)
const BOARD_RULES: [RegExp, number][] = [
  [/metaverse|vr|xr|unity|3d/i, 4],
  [/ai|crm|erp|software/i, 3],
  [/web|mobile|app/i, 1],
  [/ui|ux|design|brand|graphic/i, 5],
];

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("") || "W3";

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const chunk = <T,>(list: T[], n: number) => Array.from({ length: Math.ceil(list.length / n) }, (_, i) => list.slice(i * n, (i + 1) * n));

type Block = {
  key: string;
  tier: "cxo" | "mgr" | "team";
  name: string;
  people: TeamPerson[];
  tone: number;
  board: number;
  /** a team corner is made of islands side by side (a big team has several); every island has 9 seats (a person or nobody) */
  pods?: (TeamPerson | null)[][];
  boards?: number[];
  /** the leaders and the managers: the seats of the desk / the table (a person or nobody) */
  slots?: (TeamPerson | null)[];
  cw: number; // canvas size
  ch: number;
  s: number; // scale
  x: number;
  y: number;
};
type Layout = { blocks: Block[]; lines: { x: number; y: number; w: number; h: number }[]; aisles: number[]; height: number };

/** where everything stands: the three tiers one under the other, the teams in one row (or a few) */
function layout(people: TeamPerson[], W: number, headH: number, minH: number): Layout {
  const groups = byDepartment(people);
  const cxoPeople = groups.filter((g) => tierOf(g.name) === "cxo").flatMap((g) => g.people);
  const mgrPeople = groups.filter((g) => tierOf(g.name) === "mgr").flatMap((g) => g.people);
  const teamGroups = groups.filter((g) => tierOf(g.name) === "team");

  // the teams: one corner per department, one island of tables for every 9 people (a big team is a wide corner)
  const used = new Set<number>();
  const nextBoard = () => [0, 1, 2, 3, 4, 5, 6].find((x) => !used.has(x)) ?? used.size % 7;
  const teams: Block[] = [];
  teamGroups.forEach((g, gi) => {
    // a team of more than MAX_PODS islands continues in a second corner of the same name
    chunk(g.people, POD_SEATS * MAX_PODS).forEach((part, c) => {
      const n = podCount(part);
      const seats = placeInSeats(part, n * POD_SEATS);
      const pods = chunk(seats, POD_SEATS);
      const first = BOARD_RULES.find(([re]) => re.test(g.name))?.[1] ?? -1;
      const boards = pods.map((_, k) => {
        const want = k === 0 ? first : -1;
        const board = want >= 0 && !used.has(want) ? want : nextBoard();
        used.add(board);
        return board;
      });
      teams.push({ key: `${g.name}-${c}`, tier: "team", name: g.name, people: part, pods, boards, tone: HUES[(gi + 2) % HUES.length], board: boards[0], cw: pods.length * TZW, ch: TZH, s: 1, x: 0, y: 0 });
    });
  });

  // the rows of the teams: an island is never drawn smaller than 0.66 of its size, so a narrow screen gets more rows
  const totalPods = teams.reduce((n, t) => n + (t.pods?.length ?? 1), 0);
  const maxRow = Math.max(3, Math.floor((0.92 * W) / (0.66 * (TZW + 40))));
  const rowsCount = Math.max(1, Math.ceil(totalPods / maxRow));
  const perRowPods = Math.max(1, Math.ceil(totalPods / rowsCount));
  const rows: Block[][] = [];
  let curPods = 0;
  teams.forEach((t) => {
    const n = t.pods?.length ?? 1;
    if (rows.length === 0 || (curPods + n > perRowPods && curPods > 0)) {
      rows.push([]);
      curPods = 0;
    }
    rows[rows.length - 1].push(t);
    curPods += n;
  });
  // one scale for all teams: the widest row decides
  const widest = Math.max(1, ...rows.map((r) => r.reduce((n, t) => n + t.cw, 0) + r.length * 40));
  const sT = clamp((0.92 * W) / widest, 0.4, 1.25);
  const sM = Math.min(Math.max(sT * 1.12, 0.8), (0.6 * W) / MZW);
  // (the leaders are at least as wide as their titles: 150 px apart)
  const sC = Math.min(Math.max(sT * 1.22, 0.9), (0.7 * W) / (CXO_CAP * CSEAT));

  const blocks: Block[] = [];
  const lines: Layout["lines"] = [];
  const aisles: number[] = [];
  const LABEL = 26; // room for the name of a team above its corner
  let y = headH + 24;

  // the leaders
  let cxoLineFrom = 0;
  chunk(cxoPeople, CXO_CAP).forEach((part, c) => {
    const m = cxoSlots(part);
    const slots = placeInSeats(part, m);
    const cw = m * CSEAT;
    const b: Block = { key: `cxo-${c}`, tier: "cxo", name: "Leadership", people: part, slots, tone: HUES[0], board: 0, cw, ch: CZH, s: sC, x: (W - cw * sC) / 2, y };
    blocks.push(b);
    cxoLineFrom = y + CZH * sC + 52; // (the titles of the leaders stand under the desk)
    y = cxoLineFrom + 24;
  });
  const hasCxo = cxoPeople.length > 0;

  // the managers
  let mgrBottom = 0;
  chunk(mgrPeople, MGR_CAP).forEach((part, c) => {
    const slots = placeInSeats(part, MGR_CAP);
    const b: Block = { key: `mgr-${c}`, tier: "mgr", name: "Managers", people: part, slots, tone: HUES[1], board: 0, cw: MZW, ch: MZH, s: sM, x: (W - MZW * sM) / 2, y: y + LABEL };
    blocks.push(b);
    if (hasCxo && c === 0) lines.push({ x: W / 2 - 1, y: cxoLineFrom, w: 2, h: b.y - cxoLineFrom });
    mgrBottom = b.y + MZH * sM;
    y = mgrBottom + 30;
  });
  const hasMgr = mgrPeople.length > 0;
  aisles.push(Math.max(40, headH + 6));

  // the teams, row by row; a line comes down from the tier above to a bus, and from the bus to every team
  const parentBottom = hasMgr ? mgrBottom : hasCxo ? cxoLineFrom : 0;
  let prevBus = 0;
  let prevX0 = 0;
  let prevLeft = 0;
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    if (row.length === 0) continue;
    const busY = y + 24;
    const topY = busY + 34 + LABEL;
    // the corners share the width of the row in proportion to their size
    const totalW = row.reduce((n, t) => n + t.cw * sT, 0);
    const gap = Math.max(12, Math.min(60, (0.94 * W - totalW) / Math.max(1, row.length - 1)));
    const used0 = totalW + gap * (row.length - 1);
    let x = Math.max(0, (W - used0) / 2);
    row.forEach((b) => {
      b.s = sT;
      b.x = x;
      b.y = topY;
      x += b.cw * sT + gap;
      blocks.push(b);
    });
    // the line comes down from the tier above; for the next rows it goes down along the left side of the office (never through a corner)
    const xs = row.map((b) => b.x + (b.cw * b.s) / 2);
    const leftEdge = Math.min(...row.map((b) => b.x));
    let x0 = Math.min(...xs, W / 2);
    const x1 = Math.max(...xs, W / 2);
    if (r === 0 && parentBottom > 0) lines.push({ x: W / 2 - 1, y: parentBottom, w: 2, h: busY - parentBottom });
    if (r > 0) {
      const sx = Math.max(16, Math.min(leftEdge, prevLeft) - 22);
      lines.push({ x: sx, y: prevBus - 1, w: Math.max(0, prevX0 - sx), h: 2 });
      lines.push({ x: sx - 1, y: prevBus, w: 2, h: busY - prevBus });
      x0 = Math.min(x0, sx);
    }
    prevBus = busY;
    prevX0 = Math.min(...xs, W / 2);
    prevLeft = leftEdge;
    lines.push({ x: x0, y: busY - 1, w: x1 - x0, h: 2 });
    xs.forEach((cx) => lines.push({ x: cx - 1, y: busY, w: 2, h: topY - busY }));
    aisles.push(busY + 10);
    y = topY + TZH * sT + 40;
  }

  // (room under the last row: the floor fades out there, the people are never in the fade)
  return { blocks, lines, aisles, height: Math.max(minH, Math.round(y + 64)) };
}

type Props = {
  people: TeamPerson[];
  chip?: string;
  heading?: string;
  intro?: string;
  id?: string;
  /** the preview of the admin panel: a smaller heading, and the person that is being edited is marked */
  preview?: boolean;
  highlightId?: string;
};

export function TeamOffice({ people, chip = "The office", heading = "Meet The Team", intro = "", id, preview = false, highlightId }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const closeT = useRef(0);
  const aisleRef = useRef<number[]>([]);
  const aisleVer = useRef(0);
  const [dim, setDim] = useState({ W: 1200, headH: preview ? 170 : 250 });
  const [hot, setHot] = useState<{ p: TeamPerson; tone: number; left: number; top: number } | null>(null);

  const lay = useMemo(() => layout(people, dim.W, dim.headH, preview ? 480 : 640), [people, dim, preview]);
  useEffect(() => {
    aisleRef.current = lay.aisles;
    aisleVer.current += 1; // the walkers start again on the aisles of the new office
  }, [lay.aisles]);

  // the width of the box and the height of the heading decide the layout
  useEffect(() => {
    const root = rootRef.current;
    const head = headRef.current;
    if (!root) return;
    const measure = () => {
      const W = root.clientWidth;
      const headH = (head?.offsetHeight ?? 0) + (preview ? 40 : 92);
      if (W < 2) return;
      setDim((d) => (Math.abs(d.W - W) < 1 && Math.abs(d.headH - headH) < 1 ? d : { W, headH }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(root);
    if (head) ro.observe(head);
    return () => ro.disconnect();
  }, [preview]);

  // colleagues who get up and walk about. They only walk along the aisles (the free strips between the tiers) and change from one aisle to
  // another along the side of the office, so they never go through a table or a chair.
  useEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const walkers = Array.from(root.querySelectorAll<HTMLElement>("[data-walker]"));
    type Walker = { init: boolean; ver: number; x: number; y: number; path: [number, number][]; wait: number; cur: number; tgt: number; speed: number };
    const st: Walker[] = walkers.map(() => ({ init: false, ver: -1, x: 0, y: 0, path: [], wait: 0, cur: 0, tgt: 0, speed: 60 }));
    const rnd = (a: number, b: number) => a + Math.random() * (b - a);
    let raf = 0;
    let last = 0;
    let visible = true;
    const plan = (s: Walker, W: number) => {
      const ys = aisleRef.current;
      s.speed = rnd(46, 64) * clamp(W / 1440, 0.6, 3);
      if (ys.length === 0) {
        s.path = [];
        return;
      }
      const tx = rnd(0.1, 0.9) * W;
      const others = ys.filter((v) => Math.abs(v - s.y) > 4);
      if (others.length === 0 || Math.random() < 0.6) {
        s.path = [[tx, s.y]];
        return;
      }
      // to another aisle: along the side of the office
      const side = (s.x < W / 2 ? 0.035 : 0.965) * W;
      const ny = others[Math.floor(Math.random() * others.length)];
      s.path = [
        [side, s.y],
        [side, ny],
        [tx, ny],
      ];
    };
    // the width is read only when the box changes size (not on every frame, right after the writes of the frame before)
    let W = root.clientWidth;
    const ro = new ResizeObserver(() => {
      W = root.clientWidth;
    });
    ro.observe(root);
    const frame = (now: number) => {
      // off the screen the loop stops altogether; the observer starts it again when the office comes back
      if (!visible) {
        raf = 0;
        last = 0;
        return;
      }
      raf = requestAnimationFrame(frame);
      const dt = last ? Math.min((now - last) / 1000, 0.1) : 0;
      last = now;
      const ys = aisleRef.current;
      walkers.forEach((el, i) => {
        const s = st[i];
        // (re)start on an aisle when the office has changed
        if (!s.init || s.ver !== aisleVer.current) {
          s.x = rnd(0.1, 0.9) * W;
          s.y = ys.length ? ys[i % ys.length] : 60;
          s.wait = rnd(0, 3);
          s.path = [];
          s.init = true;
          s.ver = aisleVer.current;
        }
        let moving = false;
        if (s.wait > 0) s.wait -= dt;
        else if (s.path.length === 0) {
          plan(s, W);
          if (s.path.length === 0) s.wait = 1;
        } else {
          const [tx, ty] = s.path[0];
          const dx = tx - s.x;
          const dy = ty - s.y;
          const dist = Math.hypot(dx, dy);
          const step = s.speed * dt;
          if (dist <= step) {
            s.x = tx;
            s.y = ty;
            s.path.shift();
            if (s.path.length === 0) s.wait = rnd(1.5, 6);
          } else {
            s.x += (dx / dist) * step;
            s.y += (dy / dist) * step;
            s.tgt = (Math.atan2(dy, dx) * 180) / Math.PI - 90;
            moving = true;
          }
        }
        const diff = ((s.tgt - s.cur + 540) % 360) - 180;
        s.cur += diff * Math.min(1, dt * 5);
        el.style.transform = `translate(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px)`;
        el.dataset.pose = moving ? "walk" : "idle";
        (el.firstElementChild as HTMLElement).style.transform = `rotate(${s.cur.toFixed(1)}deg)`;
      });
    };
    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        if (visible && !raf) raf = requestAnimationFrame(frame);
      },
      { rootMargin: "100px" },
    );
    io.observe(root);
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
    };
  }, []);

  // ---- the card of a person ----
  const open = useCallback((p: TeamPerson, tone: number, el: HTMLElement) => {
    window.clearTimeout(closeT.current);
    const root = rootRef.current;
    if (!root) return;
    const r = el.getBoundingClientRect();
    const b = root.getBoundingClientRect();
    // the card stands to the right of the person (to the left when there is no room), and always stays inside the office
    const x = r.left + r.width / 2 - b.left;
    const y = r.top + r.height / 2 - b.top;
    const w = Math.min(330, Math.max(240, root.clientWidth - 24));
    const right = x + 34 + w <= root.clientWidth - 12;
    const left = right ? x + 34 : x - 34 - w;
    setHot({ p, tone, left: clamp(left, 12, Math.max(12, root.clientWidth - w - 12)), top: clamp(y, 130, Math.max(130, root.clientHeight - 150)) });
  }, []);
  const closeSoon = useCallback((ms = 160) => {
    window.clearTimeout(closeT.current);
    closeT.current = window.setTimeout(() => setHot(null), ms);
  }, []);
  useEffect(() => () => window.clearTimeout(closeT.current), []);
  useEffect(() => {
    if (!hot) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setHot(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [hot]);

  const hasPeople = people.length > 0;
  const nDepts = byDepartment(people).length;

  const person = (b: Block, p: TeamPerson, seat: Seat, k: number) => {
    const role = seat.kind === "p" ? "pres" : seat.kind === "w" || seat.kind === "b" ? "type" : seat.kind === "m" ? (seat.i === 1 ? "talk" : "meet") : seat.kind === "h" ? "talk" : "meet";
    // the round badge sits behind the person (away from the table)
    const a = (seat.rot * Math.PI) / 180;
    const bx = Math.sin(a) * 27;
    const by = -Math.cos(a) * 27;
    return (
      <button
        key={p.id}
        type="button"
        className="to2-p"
        data-on={hot?.p.id === p.id}
        data-hl={highlightId === p.id}
        style={{ left: seat.x, top: seat.y, "--tone": b.tone } as React.CSSProperties}
        aria-label={`${p.name}${p.role ? ", " + p.role : ""}`}
        onPointerEnter={(e) => e.pointerType === "mouse" && open(p, b.tone, e.currentTarget)}
        onPointerLeave={(e) => e.pointerType === "mouse" && closeSoon()}
        onFocus={(e) => open(p, b.tone, e.currentTarget)}
        onBlur={() => closeSoon(120)}
        onClick={(e) => open(p, b.tone, e.currentTarget)}
      >
        <i className="to2-hit" />
        <span className="to2-badge" style={{ left: bx, top: by }}>
          {p.photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={p.photo} alt="" loading="lazy" decoding="async" />
          ) : (
            <b>{initials(p.name)}</b>
          )}
        </span>
        <span
          className="of-pp"
          data-role={role}
          style={{ left: 0, top: 0, "--rot": `${seat.rot}deg`, "--tone": b.tone + ((k * 17) % 40) - 20, "--d": `${((k * 0.37) % 1.6).toFixed(2)}s` } as React.CSSProperties}
        >
          <PersonTop seated={role !== "pres"} girl={p.girl} />
        </span>
      </button>
    );
  };

  const zoneStyle = (b: Block, z: number): React.CSSProperties => ({ left: b.x, top: b.y, width: b.cw, height: b.ch, transform: `scale(${b.s.toFixed(3)})`, "--zt": b.tone, "--zi": z }) as React.CSSProperties;

  const renderBlock = (b: Block, z: number) => {
    if (b.tier === "cxo") {
      const slots = b.slots ?? [];
      const m = slots.length;
      const x0 = b.cw / 2 - ((m - 1) * CSEAT) / 2;
      return (
        <div key={b.key} className="of-zone to2-zone to2-cxo" style={zoneStyle(b, z)}>
          <span className="to2-desk" style={{ left: x0 - CSEAT / 2 + 10, width: m * CSEAT - 20 }}>
            {slots.map((_, i) => (
              <i key={i} className="to2-mon" style={{ left: CSEAT / 2 - 10 + i * CSEAT - 19 }} />
            ))}
          </span>
          {slots.map((_, i) => (
            <i key={"c" + i} className="to2-bosschair" style={{ left: x0 + i * CSEAT, top: 42 }} />
          ))}
          {slots.map((p, i) => (p ? person(b, p, { kind: "b", i, x: x0 + i * CSEAT, y: 44, rot: 0, label: "" }, 10 + i) : null))}
        </div>
      );
    }
    if (b.tier === "mgr") {
      const slots = b.slots ?? [];
      return (
        <div key={b.key} className="of-zone to2-zone to2-mgr" style={zoneStyle(b, z)}>
          <span className="to2-longtable" />
          {MGR_SEATS.filter((s) => s.kind === "s").map((s, i) => (
            <i key={"mc" + i} className="of-chair" style={{ left: s.x, top: s.y + (s.rot ? -2 : 2) }} />
          ))}
          <i className="to2-mainchair" style={{ left: MGR_SEATS[6].x + 6, top: MGR_SEATS[6].y }} />
          {slots.map((p, i) => (p ? person(b, p, MGR_SEATS[i], 30 + i) : null))}
        </div>
      );
    }
    const pods = b.pods ?? [];
    return (
      <div key={b.key} className="to2-pods">
        {pods.map((podPeople, k) => {
          const seated = podPeople.map((p, i) => (p ? { p, seat: TEAM_SEATS[i] } : null));
          const workTaken = new Set(seated.filter((s) => s && s.seat.kind === "w").map((s) => s!.seat.i));
          const meetCount = seated.filter((s) => s && s.seat.kind === "m").length;
          const Board = BOARDS[(b.boards?.[k] ?? b.board) % BOARDS.length];
          const style = { ...zoneStyle(b, z), left: b.x + k * TZW * b.s, width: TZW } as React.CSSProperties;
          return (
            <div key={k} className="of-zone to2-zone" style={style}>
              <span className="of-carpet" />
              <span className="of-board">
                <Board />
              </span>
              {WORK.map((w, i) => (
                <i key={"wc" + i} className="of-chair" style={{ left: w.x, top: w.y + (w.rot ? -2 : 2) }} />
              ))}
              <span className="of-wt">
                {WORK.map((w, i) => (workTaken.has(i) ? <i key={i} className="of-lap" style={{ left: w.lx, top: w.ly }} /> : null))}
                <i className="of-mug" style={{ left: 66, top: 16 }} />
              </span>
              {MEET.map((m, i) => (
                <i key={"mc" + i} className="of-chair" style={{ left: m.x, top: m.y }} />
              ))}
              <span className="of-mt">
                <i className="of-paper" />
                <i className="of-paper of-paper-b" />
              </span>
              {meetCount > 1 && (
                <span className="of-say" aria-hidden>
                  <i />
                  <i />
                  <i />
                </span>
              )}
              <span className="of-zplant" aria-hidden />
              {seated.map((s, i) => (s ? person(b, s.p, s.seat, z * 9 + k * 31 + i) : null))}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <section id={id || "office"} className="to2-wrap" aria-label={heading}>
      <div ref={rootRef} className="of to2" data-preview={preview} style={{ height: lay.height }}>
        <div className="of-walls" aria-hidden>
          <span className="of-wall of-wall-t of-wall-t1" />
          <span className="of-wall of-wall-t of-wall-t2" />
          <span className="of-wall of-wall-l" />
          <span className="of-wall of-wall-r" />
          <span className="of-door" />
        </div>
        <div className="of-decor" aria-hidden>
          <span className="of-plant" style={{ left: "5.5%", top: "5%" }} />
          <span className="of-plant" style={{ left: "94.5%", top: "5%" }} />
          <span className="of-plant" style={{ left: "5.5%", top: "50%" }} />
          <span className="of-plant" style={{ left: "94.5%", top: "50%" }} />
          <span className="of-plant" style={{ left: "5.5%", top: "90%" }} />
          <span className="of-plant" style={{ left: "94.5%", top: "90%" }} />
        </div>

        {/* the lines of the hierarchy: leaders -> managers -> teams */}
        {lay.lines.map((l, i) => (
          <span key={i} className="to2-line" aria-hidden style={{ left: l.x, top: l.y, width: l.w, height: l.h }} />
        ))}

        {lay.blocks.map((b, i) => renderBlock(b, i))}

        {/* the names of the corners and the titles of the leaders: not scaled with the drawing, so that they stay easy to read */}
        {lay.blocks.map((b) =>
          b.tier === "cxo" ? (
            (b.slots ?? []).map((p, i, all) => {
              if (!p) return null;
              const cx = b.x + (b.cw / 2 + (i - (all.length - 1) / 2) * CSEAT) * b.s;
              return (
                <span key={p.id} className="to2-tag" style={{ left: cx, top: b.y + CZH * b.s + 6 }}>
                  <b>{p.name}</b>
                  <i>{p.role}</i>
                </span>
              );
            })
          ) : (
            <span key={"l" + b.key} className="to2-name" style={{ left: b.x + 6, top: b.y - 24, "--zt": b.tone } as React.CSSProperties}>
              {b.name}
              {b.tier === "team" && <i className="to2-n"> · {b.people.length}</i>}
            </span>
          ),
        )}

        {WALKER_TONES.map((tone, i) => (
          <div key={i} data-walker="" className="of-walker" style={{ "--tone": tone } as React.CSSProperties}>
            <div className="of-walker-in">
              <PersonTop />
            </div>
          </div>
        ))}

        <div ref={headRef} className="to2-head">
          {chip && <span className="to2-chip">{chip}</span>}
          <h2 className="to2-h">{heading}</h2>
          {intro && !preview && <p className="to2-intro">{intro}</p>}
          <p className="to2-count">
            {hasPeople ? (
              <>
                <b>{people.length}</b> {people.length === 1 ? "person" : "people"} · <b>{nDepts}</b> {nDepts === 1 ? "department" : "departments"}
              </>
            ) : (
              "Nobody is in the office yet."
            )}
          </p>
        </div>


        {hot && (
          <div
            className="to2-card bglow"
            style={{ left: hot.left, top: hot.top, width: Math.min(330, Math.max(240, dim.W - 24)) }}
            role="status"
            onPointerEnter={() => window.clearTimeout(closeT.current)}
            onPointerLeave={(e) => e.pointerType === "mouse" && closeSoon()}
          >
            <GlowEdge />
            <div className="to2-card-top">
              <span className="to2-badge to2-badge-l" style={{ "--tone": hot.tone } as React.CSSProperties}>
                {hot.p.photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={hot.p.photo} alt="" decoding="async" />
                ) : (
                  <b>{initials(hot.p.name)}</b>
                )}
              </span>
              <div>
                <h3>{hot.p.name}</h3>
                {hot.p.role && <p className="to2-role">{hot.p.role}</p>}
              </div>
            </div>
            <span className="to2-dept">{hot.p.dept}</span>
            {hot.p.bio && <p className="to2-bio">{hot.p.bio}</p>}
            {hot.p.linkedin && (
              <a href={hot.p.linkedin} target="_blank" rel="noopener noreferrer" className="to2-link">
                LinkedIn →
              </a>
            )}
          </div>
        )}
      </div>

      {/* the same people as a plain list (for screen readers and search engines) */}
      <ul className="to2-sr">
        {people.map((p) => (
          <li key={p.id}>
            {p.name}, {p.role}, {p.dept}. {p.bio}
          </li>
        ))}
      </ul>
    </section>
  );
}
