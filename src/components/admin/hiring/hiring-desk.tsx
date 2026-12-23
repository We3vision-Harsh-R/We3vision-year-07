"use client";

import { useCallback, useEffect, useMemo, useState, useTransition, useRef } from "react";
import dynamic from "next/dynamic";
import { bulkApplications, moveApplication } from "@/actions/hiring";
import { GlassSuggest } from "@/components/site/glass-select";
import { GlowEdge } from "@/components/site/glow-edge";
import { whoVars, type AdminOption, type AppMeta, type HireRow, PIPELINE, interviewLabel, isActiveStage, stageOf, toCsv } from "@/lib/hiring-shared";
import { AdminSelect } from "../admin-select";
import { btnSecondary, card, inputClass } from "../ui";
import type { Dock } from "./application-drawer";
import { BoardStrip } from "./board-strip";
import { LineStrip } from "./line-strip";

// its own chunk: the page's controls do not wait for it
const ApplicationDrawer = dynamic(() => import("./application-drawer").then((m) => m.ApplicationDrawer));

// Careers > Applications, the hiring desk. Two views of the same applications:
//   Board: one column per step of the pipeline; drag a card to another column to move it.
//   List:  a table with check boxes; many applications can be moved, tagged, exported or removed at once.
// Search, filters and sorting work on both. A click opens the application (application-drawer.tsx).
// Seat-only tickets (a visitor booked a seat on the Careers page but did not give the details) are hidden unless "Seat-only tickets" is on.

type Job = { id: string; title: string; active: boolean; training: boolean };
type Sort = "new" | "old" | "rating" | "name";

const WEEK = 7 * 24 * 60 * 60_000;
const idKeys = (r: HireRow) => [r.email.trim().toLowerCase(), r.phone.replace(/\D/g, "").slice(-10)].filter((x) => x.length > 4);

export function HiringDesk({ rows, jobs, admins, me, initialJob = "", initialOpen = "" }: { rows: HireRow[]; jobs: Job[]; admins: AdminOption[]; me: string; initialJob?: string; initialOpen?: string }) {
  const [list, setList] = useState(rows);
  const [view, setView] = useState<"board" | "list">("board");
  const [q, setQ] = useState("");
  const [job, setJob] = useState(initialJob);
  const [source, setSource] = useState<"all" | "job" | "ticket">("all");
  const [step, setStep] = useState("all");
  const [tag, setTag] = useState("");
  const [who, setWho] = useState("all");
  const [sort, setSort] = useState<Sort>("new");
  const [starred, setStarred] = useState(false);
  const [seats, setSeats] = useState(false);
  const [trainingOnly, setTrainingOnly] = useState(false);
  const [withResume, setWithResume] = useState(false);
  const [open, setOpen] = useState(initialOpen && rows.some((r) => r.id === initialOpen) ? initialOpen : "");
  // phone only: the Android back button closes the open application instead of leaving the screen
  const pushed = useRef(false);
  const unpush = useRef(0);
  const sheetOpen = Boolean(open);
  useEffect(() => {
    if (!sheetOpen || !window.matchMedia("(max-width: 900px), (max-height: 500px) and (pointer: coarse)").matches) return;
    window.clearTimeout(unpush.current);
    if (!pushed.current) {
      window.history.pushState({ ...window.history.state, aapSheet: true }, "");
      pushed.current = true;
    }
    const pop = () => {
      pushed.current = false;
      setOpen("");
    };
    window.addEventListener("popstate", pop);
    return () => {
      window.removeEventListener("popstate", pop);
      // closed by its own button: take the extra history entry away again
      unpush.current = window.setTimeout(() => {
        if (!pushed.current) return;
        pushed.current = false;
        window.history.back();
      }, 0);
    };
  }, [sheetOpen]);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [drag, setDrag] = useState("");
  // phone only: the board shows one step at a time, and the filters are folded behind a button
  const [mstep, setMstep] = useState("new");
  const [mfilters, setMfilters] = useState(false);
  const [over, setOver] = useState("");
  const [toast, setToast] = useState<{ ok: boolean; text: string } | null>(null);
  const [bulkTag, setBulkTag] = useState("");
  const [pending, start] = useTransition();
  const [now] = useState(() => Date.now());
  // where an opened application sits: a split inside the page (right, left, below the board) or a popup; the choice is remembered in this browser
  const [dock, setDockState] = useState<Dock>("right");
  useEffect(() => {
    const saved = window.localStorage.getItem("we3.hire.dock");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read after hydration, so the server and the first browser render agree
    if (saved === "right" || saved === "left" || saved === "bottom" || saved === "popup") setDockState(saved);
  }, []);
  const setDock = (d: Dock) => {
    setDockState(d);
    try {
      window.localStorage.setItem("we3.hire.dock", d);
    } catch {
      /* private mode: the choice just is not remembered */
    }
  };

  const say = (ok: boolean, text: string) => {
    setToast({ ok, text });
    window.setTimeout(() => setToast((t) => (t?.text === text ? null : t)), 4000);
  };

  // the same person (same e-mail or phone) applying more than once
  const dupes = useMemo(() => {
    const n = new Map<string, number>();
    for (const r of list) for (const k of idKeys(r)) n.set(k, (n.get(k) ?? 0) + 1);
    return n;
  }, [list]);
  const dupOf = (r: HireRow) => Math.max(1, ...idKeys(r).map((k) => dupes.get(k) ?? 1));
  const allTags = useMemo(() => [...new Set(list.flatMap((r) => r.meta.tags))].sort((a, b) => a.localeCompare(b)), [list]);
  // the jobs where Industrial Training (fee-based) is available: their applications get a tag and a filter
  const trainingIds = useMemo(() => new Set(jobs.filter((j) => j.training).map((j) => j.id)), [jobs]);
  const hasTraining = (r: HireRow) => trainingIds.has(r.roleId);
  const jobTitle = (r: HireRow) => r.roleTitle || jobs.find((j) => j.id === r.roleId)?.title || "General application";
  // the job an application is for, as a coloured tag: one colour per job (the theme hue moved by the place of the job in the list), so a column is read at a glance
  const jobHue = (r: HireRow) => (Math.max(0, jobs.findIndex((j) => j.id === r.roleId)) * 47 + (r.roleId ? 20 : 200)) % 360;
  const jobStyle = (h: number) => ({ background: `hsl(calc(var(--th) + ${h}) calc(55% * var(--ts)) 22% / 0.75)`, color: `hsl(calc(var(--th) + ${h}) calc(90% * var(--ts)) 82%)`, borderColor: `hsl(calc(var(--th) + ${h}) calc(70% * var(--ts)) 60% / 0.35)` });
  const jobTag = (r: HireRow) => (
    <span className="inline-flex max-w-full items-center gap-1.5 truncate rounded-full border px-2.5 py-0.5 text-xs font-medium" style={jobStyle(jobHue(r))} title={`Applied for: ${jobTitle(r)}`}>
      <svg viewBox="0 0 24 24" aria-hidden className="size-3 shrink-0 fill-none stroke-current" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM9 6V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1" />
      </svg>
      <span className="truncate">{jobTitle(r)}</span>
    </span>
  );
  // "2 d ago"
  const ago = (iso: string) => {
    const m = Math.max(0, Math.round((now - Date.parse(iso)) / 60_000));
    return m < 60 ? `${m || 1} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : m < 43200 ? `${Math.round(m / 1440)} d ago` : `${Math.round(m / 43200)} mo ago`;
  };
  const nextStep = (status: string) => {
    const i = PIPELINE.findIndex((p) => p.value === status);
    return i >= 0 && i < PIPELINE.length - 1 && PIPELINE[i + 1].value !== "rejected" ? PIPELINE[i + 1] : null;
  };

  // everything except the step filter (the board shows every step; the counters count every step)
  const base = useMemo(() => {
    const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const out = list.filter((r) => {
      if (!seats && r.stage !== "complete") return false;
      if (job && r.roleId !== job) return false;
      if (source === "job" && r.source !== "job") return false;
      if (source === "ticket" && r.source === "job") return false;
      if (starred && !r.meta.starred) return false;
      if (trainingOnly && !trainingIds.has(r.roleId)) return false;
      if (withResume && !r.resume) return false;
      if (tag && !r.meta.tags.includes(tag)) return false;
      if (who === "me" && r.meta.assignee !== me) return false;
      if (who === "none" && r.meta.assignee) return false;
      if (who !== "all" && who !== "me" && who !== "none" && r.meta.assignee !== who) return false;
      if (words.length) {
        const hay = [r.name, r.email, r.phone, r.city, r.roleTitle, r.skills, r.experience, r.currentStatus, r.meta.tags.join(" ")].join(" ").toLowerCase();
        if (!words.every((w) => hay.includes(w))) return false;
      }
      return true;
    });
    const by: Record<Sort, (a: HireRow, b: HireRow) => number> = {
      new: (a, b) => b.createdAt.localeCompare(a.createdAt),
      old: (a, b) => a.createdAt.localeCompare(b.createdAt),
      rating: (a, b) => b.meta.rating - a.meta.rating || Number(b.meta.starred) - Number(a.meta.starred) || b.createdAt.localeCompare(a.createdAt),
      name: (a, b) => (a.name || "~").localeCompare(b.name || "~"),
    };
    return out.sort(by[sort]);
  }, [list, q, job, source, starred, trainingOnly, withResume, trainingIds, tag, who, me, seats, sort]);
  const shown = useMemo(() => (step === "all" ? base : step === "active" ? base.filter((r) => isActiveStage(r.status)) : base.filter((r) => r.status === step)), [base, step]);
  const count = (s: string) => base.filter((r) => r.status === s).length;
  const seatOnly = list.filter((r) => r.stage !== "complete").length;
  const thisWeek = base.filter((r) => now - Date.parse(r.createdAt) < WEEK).length;
  const interviews = base.filter((r) => r.meta.interview && Date.parse(r.meta.interview.at) >= now - 60 * 60_000).sort((a, b) => (a.meta.interview?.at ?? "").localeCompare(b.meta.interview?.at ?? ""));

  // how many applications each job has (the quick filter above the board)
  const perJob = useMemo(() => {
    const visible = list.filter((r) => seats || r.stage === "complete");
    const n = new Map<string, number>();
    for (const r of visible) n.set(r.roleId, (n.get(r.roleId) ?? 0) + 1);
    return { total: visible.length, n };
  }, [list, seats]);

  const patch = useCallback((id: string, p: { meta?: AppMeta; status?: string }) => setList((l) => l.map((r) => (r.id === id ? { ...r, ...(p.meta ? { meta: p.meta } : {}), ...(p.status ? { status: p.status } : {}) } : r))), []);

  const move = (id: string, status: string) => {
    const before = list.find((r) => r.id === id);
    if (!before || before.status === status) return;
    patch(id, { status });
    start(async () => {
      const res = await moveApplication(id, status);
      if (res.ok) {
        patch(id, { meta: res.meta });
        say(true, `${before.name || "Ticket"} → ${stageOf(status).label}`);
      } else {
        patch(id, { status: before.status });
        say(false, res.error);
      }
    });
  };

  const bulk = (op: { status?: string; tag?: string; remove?: boolean }) => {
    const ids = [...picked];
    if (!ids.length) return;
    if (op.remove && !window.confirm(`Remove ${ids.length} application${ids.length > 1 ? "s" : ""}? Their notes and timelines go too.`)) return;
    start(async () => {
      const res = await bulkApplications(ids, op);
      if (!res.ok) return say(false, res.error);
      say(true, res.message ?? "Done.");
      if (op.remove) {
        setList((l) => l.filter((r) => !picked.has(r.id)));
        setPicked(new Set());
      } else if (op.status) {
        const s = op.status;
        setList((l) => l.map((r) => (picked.has(r.id) ? { ...r, status: s } : r)));
      } else if (op.tag) {
        const t = op.tag;
        setList((l) => l.map((r) => (picked.has(r.id) && !r.meta.tags.includes(t) ? { ...r, meta: { ...r.meta, tags: [...r.meta.tags, t] } } : r)));
        setBulkTag("");
      }
    });
  };

  const exportCsv = (only: HireRow[]) => {
    const name = (id: string) => admins.find((a) => a.id === id)?.name ?? "";
    const head = ["Applied", "Name", "Email", "Phone", "Position", "Location", "Step", "Rating", "Starred", "Tags", "Looked after by", "Interview", "Experience", "Current status", "Notice period", "Can join", "Skills", "LinkedIn / portfolio", "Resume", "Came from"];
    const body = only.map((r) => [
      r.created,
      r.name,
      r.email,
      r.phone,
      jobTitle(r),
      r.city,
      stageOf(r.status).label,
      r.meta.rating || "",
      r.meta.starred ? "yes" : "",
      r.meta.tags.join("; "),
      name(r.meta.assignee),
      r.meta.interview ? `${interviewLabel(r.meta.interview.at)} (${r.meta.interview.mode})` : "",
      r.experience,
      r.currentStatus,
      r.noticePeriod,
      r.joinDate,
      r.skills,
      r.linkedin,
      r.resume ? new URL(r.resume, location.origin).href : "",
      r.source === "job" ? "Job page" : "Ticket office",
    ]);
    const url = URL.createObjectURL(new Blob([toCsv([head, ...body])], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `we3vision-applications-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 2000);
  };

  const togglePick = (id: string) =>
    setPicked((p) => {
      const n = new Set(p);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  const allPicked = shown.length > 0 && shown.every((r) => picked.has(r.id));

  const order = view === "board" ? PIPELINE.flatMap((s) => base.filter((r) => r.status === s.value)) : shown;
  const at = order.findIndex((r) => r.id === open);
  const cur = list.find((r) => r.id === open);

  const stop = (e: { stopPropagation: () => void }) => e.stopPropagation();
  const renderCard = (r: HireRow) => {
    const nx = nextStep(r.status);
    const sel = picked.has(r.id);
    const waiting = r.status === "new" ? Math.floor((now - Date.parse(r.createdAt)) / 86_400_000) : 0;
    const where = [r.city, r.experience].filter(Boolean).join(" · ");
    const who = whoVars(admins, r.meta.assignee);
    return (
      <div
        key={r.id}
        role="button"
        tabIndex={0}
        draggable
        onDragStart={(e) => {
          e.dataTransfer.setData("text/plain", r.id);
          e.dataTransfer.effectAllowed = "move";
          setDrag(r.id);
        }}
        onDragEnd={() => {
          setDrag("");
          setOver("");
        }}
        style={who}
        title={r.meta.assignee ? `Looked after by ${admins.find((a) => a.id === r.meta.assignee)?.name ?? ""}` : undefined}
        onClick={() => setOpen(r.id)}
        onKeyDown={(e) => {
          if (e.target !== e.currentTarget) return;
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setOpen(r.id);
          }
        }}
        className={`hdk-card group relative block w-full cursor-pointer rounded-xl border bg-white p-4 text-left shadow-sm transition hover:border-brand/50 focus-visible:outline-2 focus-visible:outline-brand ${drag === r.id ? "opacity-40" : ""} ${sel ? "border-brand ring-2 ring-brand/30" : open === r.id ? "border-brand ring-2 ring-brand/40" : "border-zinc-200"} ${who ? `bglow hwg${sel ? " hwg-sel" : ""}` : ""}`}
      >
        {who && <GlowEdge />}
        <input
          type="checkbox"
          checked={sel}
          onClick={stop}
          onChange={() => togglePick(r.id)}
          aria-label={`Choose ${r.name || "ticket"}`}
          className={`absolute right-3 top-3.5 size-4 cursor-pointer ${sel ? "" : "opacity-0 focus-visible:opacity-100 group-hover:opacity-100"}`}
        />
        <p className="hdk-name truncate pr-6 text-base font-semibold text-zinc-900">
          {r.meta.starred && <span className="text-amber-500">★ </span>}
          {r.name || "Seat only"}
        </p>
        <p className="hdk-line mt-1 flex items-center gap-2 text-sm text-zinc-600">
          <span className="size-2 shrink-0 rounded-full" style={{ background: `hsl(calc(var(--th) + ${jobHue(r)}) calc(80% * var(--ts)) 60%)` }} aria-hidden />
          <span className="truncate">{jobTitle(r)}</span>
          {r.resume && <a href={r.resume} target="_blank" rel="noreferrer" onClick={stop} className="shrink-0 rounded-full bg-sky-100 px-2 py-0.5 text-xs font-medium text-sky-800 hover:underline" title="Open the resume">Resume</a>}
          {hasTraining(r) && <span className="shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-800">Training</span>}
        </p>
        {(where || r.phone) && (
          <p className="hdk-line mt-1 truncate text-sm text-zinc-500">{[where, r.phone].filter(Boolean).join(" · ")}</p>
        )}
        {(r.meta.interview || waiting >= 3 || dupOf(r) > 1 || r.meta.rating > 0) && (
          <p className="hdk-line mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
            {r.meta.interview && <span className="font-medium text-amber-600">Interview {interviewLabel(r.meta.interview.at)}</span>}
            {waiting >= 3 && <span className="text-rose-500">Waiting {waiting} days</span>}
            {dupOf(r) > 1 && <span className="text-zinc-500">{dupOf(r)}× applied</span>}
            {r.meta.rating > 0 && <span className="text-amber-500">{"★".repeat(r.meta.rating)}</span>}
          </p>
        )}
        <div className="hdk-line mt-3 flex items-center justify-between gap-2 border-t border-zinc-200/70 pt-2.5 text-sm text-zinc-500">
          <span title={r.created}>{ago(r.createdAt)}</span>
          {nx && (
            <button
              type="button"
              disabled={pending}
              onClick={(e) => {
                e.stopPropagation();
                move(r.id, nx.value);
              }}
              className="font-medium text-brand hover:underline"
              title={`Move to ${nx.label}`}
            >
              {nx.label} →
            </button>
          )}
        </div>
        {/* a phone cannot drag a card: the step is chosen here */}
        <div className="aap-only mt-2" onClick={stop} onKeyDown={stop}>
          <AdminSelect variant="inline" label="Move to" value={r.status} disabled={pending} onChange={(e) => move(r.id, e.target.value)}>
            {PIPELINE.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </AdminSelect>
        </div>
      </div>
    );
  };

  const split = Boolean(cur) && dock !== "popup";
  return (
    <div className="hdk-root" data-dock={dock} data-split={split ? "true" : "false"}>
      <div className="hdk-main space-y-3">
      {/* numbers and the next interviews: one slim line */}
      <div className="hdk-top">
        <div className={`${card} !p-0 hdk-stats`}>
          <p className="hdk-stat" title={`${thisWeek} this week`}>
            <b>{base.length}</b>
            <span>Applications</span>
            <small>+{thisWeek} week</small>
          </p>
          <button
            type="button"
            className="hdk-stat"
            title="Step “New”: show them"
            onClick={() => {
              setView("list");
              setStep("new");
            }}
          >
            <b className="text-brand">{count("new")}</b>
            <span>Waiting</span>
          </button>
          <p className="hdk-stat" title="Contacted → offer">
            <b>{base.filter((r) => isActiveStage(r.status) && r.status !== "new").length}</b>
            <span>In process</span>
          </p>
          <p className="hdk-stat" title={`${count("rejected")} not now`}>
            <b className="text-emerald-700">{count("hired")}</b>
            <span>Hired</span>
            <small>{count("rejected")} not now</small>
          </p>
        </div>
        {interviews.length > 0 && (
          <LineStrip label="Next interviews" className="hdk-next">
            {interviews.slice(0, 8).map((r) => (
              <button key={r.id} type="button" className="shrink-0 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-sm text-amber-900 hover:bg-amber-100" title={`Next interview · ${jobTitle(r)}`} onClick={() => setOpen(r.id)}>
                <b>{interviewLabel(r.meta.interview?.at ?? "")}</b> · {r.name} · {jobTitle(r)}
              </button>
            ))}
          </LineStrip>
        )}
      </div>

      {/* the jobs as tags: tap one to see only the people who applied for it */}
      {jobs.length > 0 && (
        <LineStrip label="Filter by job">
          <button type="button" aria-pressed={job === ""} onClick={() => setJob("")} className={`shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${job === "" ? "border-zinc-900 bg-zinc-900 text-white" : "border-zinc-300 text-zinc-700 hover:bg-zinc-100"}`}>
            All jobs <span className="opacity-70">{perJob.total}</span>
          </button>
          {jobs.map((j, i) => {
            const on = job === j.id;
            const h = (i * 47 + 20) % 360;
            return (
              <button key={j.id} type="button" aria-pressed={on} onClick={() => setJob(on ? "" : j.id)} className={`shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-medium transition hover:brightness-125 ${on ? "ring-2 ring-white/70" : ""}`} style={jobStyle(h)}>
                {j.title}
                {j.active ? "" : " (closed)"} <span className="opacity-70">{perJob.n.get(j.id) ?? 0}</span>
              </button>
            );
          })}
        </LineStrip>
      )}

      {/* tools */}
      <section className={`${card} hdk-tools !p-2.5 space-y-2`} data-open={mfilters}>
        <div className="flex flex-wrap items-center gap-2">
          <input className={`${inputClass} !mt-0 !w-full sm:!w-72`} type="search" placeholder="Search name, e-mail, phone, skills, city…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search" />
          <button type="button" className={`${btnSecondary} aap-only aap-filterbtn justify-center`} aria-expanded={mfilters} onClick={() => setMfilters((v) => !v)}>
            {mfilters ? "Close" : "Filters"}
          </button>
          {/* phone: the other Careers screens are in the menu, the schedule is here */}
          <a href="/admin/careers/interviews" className={`${btnSecondary} aap-only w-full justify-center`}>
            Interview schedule
          </a>
          <AdminSelect variant="inline" label="Came from" value={source} onChange={(e) => setSource(e.target.value as typeof source)}>
            <option value="all">Job page + ticket office</option>
            <option value="job">Job page</option>
            <option value="ticket">Ticket office</option>
          </AdminSelect>
          <AdminSelect variant="inline" label="Looked after by" value={who} onChange={(e) => setWho(e.target.value)}>
            <option value="all">Everybody’s</option>
            <option value="me">Mine</option>
            <option value="none">Nobody looks after</option>
            {admins.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </AdminSelect>
          {admins.length > 0 && (
            <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-zinc-600" aria-label="Colour of each person">
              {admins.map((a) => (
                <span key={a.id} className="inline-flex items-center gap-1.5">
                  <span className="hwg hwg-dot size-3 rounded-full border-2" style={whoVars(admins, a.id)} aria-hidden />
                  {a.name}
                </span>
              ))}
            </span>
          )}
          {allTags.length > 0 && (
            <AdminSelect variant="inline" label="Tag" value={tag} onChange={(e) => setTag(e.target.value)}>
              <option value="">All tags</option>
              {allTags.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </AdminSelect>
          )}
          <AdminSelect variant="inline" label="Sort" value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
            <option value="new">Newest first</option>
            <option value="old">Oldest first</option>
            <option value="rating">Best rated first</option>
            <option value="name">Name A–Z</option>
          </AdminSelect>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-zinc-300 p-0.5" role="group" aria-label="View">
            {(["board", "list"] as const).map((v) => (
              <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)} className={`rounded-md px-3 py-1.5 text-sm font-medium ${view === v ? "bg-zinc-900 text-white" : "text-zinc-600 hover:bg-zinc-100"}`}>
                {v === "board" ? "Board" : "List"}
              </button>
            ))}
          </div>
          <button type="button" aria-pressed={starred} onClick={() => setStarred(!starred)} className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition ${starred ? "border-amber-400 bg-amber-400/15 text-amber-500" : "border-zinc-200 text-zinc-600 hover:bg-zinc-100"}`}>
            ★ Starred only
          </button>
          <button type="button" aria-pressed={trainingOnly} onClick={() => setTrainingOnly(!trainingOnly)} className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition ${trainingOnly ? "border-emerald-500 bg-emerald-500/15 text-emerald-600" : "border-zinc-200 text-zinc-600 hover:bg-zinc-100"}`}>
            Industry training
          </button>
          <button type="button" aria-pressed={withResume} onClick={() => setWithResume(!withResume)} className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition ${withResume ? "border-sky-500 bg-sky-500/15 text-sky-500" : "border-zinc-200 text-zinc-600 hover:bg-zinc-100"}`}>
            With resume ({base.filter((r) => r.resume).length})
          </button>
          <button type="button" aria-pressed={seats} onClick={() => setSeats(!seats)} className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition ${seats ? "border-brand bg-brand/15 text-brand" : "border-zinc-200 text-zinc-600 hover:bg-zinc-100"}`}>
            Seat-only tickets ({seatOnly})
          </button>
          <button type="button" className={`${btnSecondary} ml-auto`} onClick={() => exportCsv(shown)} disabled={!shown.length}>
            Export CSV ({shown.length})
          </button>
        </div>
      </section>

      {view === "board" ? (
        <>
        <div className="aap-only aap-scroll" role="group" aria-label="Step">
          {PIPELINE.map((s) => (
            <button key={s.value} type="button" aria-pressed={mstep === s.value} onClick={() => setMstep(s.value)} className={`rounded-full border px-4 text-sm font-semibold ${mstep === s.value ? "border-brand bg-brand text-white" : "border-zinc-300 text-zinc-700"}`}>
              {s.label} {count(s.value)}
            </button>
          ))}
        </div>
        <BoardStrip>
          {PIPELINE.map((s) => {
            const col = base.filter((r) => r.status === s.value);
            return (
              <section
                key={s.value}
                aria-label={s.label}
                data-mon={mstep === s.value}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.dataTransfer.dropEffect = "move";
                  if (over !== s.value) setOver(s.value);
                }}
                onDragLeave={() => setOver((o) => (o === s.value ? "" : o))}
                onDrop={(e) => {
                  e.preventDefault();
                  const id = e.dataTransfer.getData("text/plain") || drag;
                  setOver("");
                  setDrag("");
                  if (id) move(id, s.value);
                }}
                className={`hdk-col flex min-w-0 flex-col rounded-2xl border p-3 transition-colors ${over === s.value ? "border-brand bg-brand/5" : "border-zinc-200 bg-zinc-50"}`}
              >
                <h3 className="flex items-center gap-2 px-1 pb-3 text-base font-semibold text-zinc-800">
                  <span className={`size-2.5 rounded-full ${s.dot}`} aria-hidden="true" />
                  {s.label}
                  <span className="ml-auto text-sm font-medium text-zinc-400">{col.length}</span>
                </h3>
                <div className="hdk-list -m-3 flex min-h-20 flex-1 flex-col gap-3 overflow-y-auto p-3">
                  {col.map(renderCard)}
                  {col.length === 0 && <p className="py-6 text-center text-sm text-zinc-400">No one here</p>}
                </div>
              </section>
            );
          })}
        </BoardStrip>
        </>
      ) : (
        <section className={`${card} !p-0 overflow-hidden`}>
          <div className="flex flex-wrap items-center gap-2 border-b border-zinc-200 px-4 py-3">
            <AdminSelect variant="inline" label="Step" value={step} onChange={(e) => setStep(e.target.value)}>
              <option value="all">Every step ({base.length})</option>
              <option value="active">Still in the race ({base.filter((r) => isActiveStage(r.status)).length})</option>
              {PIPELINE.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label} ({count(s.value)})
                </option>
              ))}
            </AdminSelect>
          </div>
          {shown.length === 0 ? (
            <p className="px-4 py-10 text-center text-sm text-zinc-500">No applications here. Change the search or the filters.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-zinc-50 text-xs uppercase tracking-wide text-zinc-500">
                  <tr>
                    <th className="w-10 px-4 py-2">
                      <input type="checkbox" checked={allPicked} onChange={() => setPicked(allPicked ? new Set() : new Set(shown.map((r) => r.id)))} aria-label="Choose all" />
                    </th>
                    <th className="px-2 py-2">Name</th>
                    <th className="px-2 py-2">Position</th>
                    <th className="px-2 py-2">Step</th>
                    <th className="px-2 py-2">Rating</th>
                    <th className="px-2 py-2">Tags</th>
                    <th className="px-2 py-2">Applied</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {shown.map((r) => {
                    const s = stageOf(r.status);
                    return (
                      <tr key={r.id} className={`cursor-pointer hover:bg-zinc-50 ${picked.has(r.id) ? "bg-brand/5" : ""} ${r.meta.assignee && whoVars(admins, r.meta.assignee) ? "hwg hwg-row" : ""}`} style={whoVars(admins, r.meta.assignee)} onClick={() => setOpen(r.id)}>
                        <td className="px-4 py-2.5" onClick={(e) => e.stopPropagation()}>
                          <input type="checkbox" checked={picked.has(r.id)} onChange={() => togglePick(r.id)} aria-label={`Choose ${r.name || "ticket"}`} />
                        </td>
                        <td className="max-w-56 px-2 py-2.5">
                          <p className="truncate font-medium text-zinc-900">
                            {r.meta.starred && <span className="text-amber-500">★ </span>}
                            {r.name || "Seat only"}
                            {dupOf(r) > 1 && <span className="ml-1 rounded-full bg-amber-50 px-1.5 text-[11px] text-amber-700">{dupOf(r)}×</span>}
                          </p>
                          <p className="truncate text-xs text-zinc-500">{r.email || r.city}</p>
                        </td>
                        <td className="max-w-56 px-2 py-2.5">
                          {jobTag(r)}
                          {r.resume && <a href={r.resume} target="_blank" rel="noreferrer" className="ml-1.5 rounded-full bg-sky-100 px-2 py-0.5 text-xs font-medium text-sky-800 hover:underline" title="Open the resume">Resume</a>}
                          {hasTraining(r) && <span className="ml-1.5 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-800">Training</span>}
                        </td>
                        <td className="px-2 py-2.5" onClick={(e) => e.stopPropagation()}>
                          <AdminSelect variant="chip" label="Step" className={`text-xs font-medium ${s.chip}`} value={r.status} disabled={pending} onChange={(e) => move(r.id, e.target.value)}>
                            {PIPELINE.map((p) => (
                              <option key={p.value} value={p.value}>
                                {p.label}
                              </option>
                            ))}
                          </AdminSelect>
                        </td>
                        <td className="px-2 py-2.5 text-amber-500">{r.meta.rating ? "★".repeat(r.meta.rating) : <span className="text-zinc-300">–</span>}</td>
                        <td className="max-w-40 px-2 py-2.5">
                          <span className="flex flex-wrap gap-1">
                            {r.meta.tags.slice(0, 3).map((t) => (
                              <span key={t} className="rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] text-zinc-600">
                                {t}
                              </span>
                            ))}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-2 py-2.5 text-xs text-zinc-500">{r.created}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

            {picked.size > 0 && (
        <div className="fixed bottom-6 left-1/2 z-40 flex max-w-[92vw] -translate-x-1/2 flex-wrap items-center gap-2 rounded-2xl bg-zinc-900 px-4 py-2.5 text-sm text-white shadow-2xl ring-1 ring-white/15" role="toolbar" aria-label="Chosen applications">
                <b>{picked.size} chosen</b>
                <AdminSelect variant="bar" label="Move the chosen to" value="" disabled={pending} onChange={(e) => e.target.value && bulk({ status: e.target.value })}>
                  <option value="" hidden>
                    Move to…
                  </option>
                  {PIPELINE.map((s) => (
                    <option key={s.value} value={s.value} className="text-zinc-900">
                      {s.label}
                    </option>
                  ))}
                </AdminSelect>
                <GlassSuggest
                  className="w-28 rounded-md bg-white/10 px-2 py-1 text-sm text-white placeholder:text-white/50"
                  placeholder="Tag + Enter"
                  value={bulkTag}
                  maxLength={30}
                  options={allTags}
                  onChange={setBulkTag}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && bulkTag.trim()) {
                      e.preventDefault();
                      bulk({ tag: bulkTag.trim() });
                    }
                  }}
                />
                <button type="button" className="rounded-md bg-white/10 px-2 py-1 hover:bg-white/20" onClick={() => exportCsv(list.filter((r) => picked.has(r.id)))}>
                  Export
                </button>
                <button type="button" className="rounded-md bg-rose-500/80 px-2 py-1 hover:bg-rose-500" disabled={pending} onClick={() => bulk({ remove: true })}>
                  Remove
                </button>
                <button type="button" className="px-1 text-white/70 hover:text-white" onClick={() => setPicked(new Set())} aria-label="Clear the choice">
                  ✕
                </button>
              </div>
            )}

      {toast && (
        <p role="status" className={`fixed bottom-5 right-5 z-[60] rounded-xl px-4 py-3 text-sm shadow-lg ${toast.ok ? "bg-zinc-900 text-white" : "bg-rose-600 text-white"}`}>
          {toast.text}
        </p>
      )}
      {pending && <span className="sr-only">Saving…</span>}
      {!list.length && <p className={`${card} text-sm text-zinc-500`}>No applications yet. They come here when visitors apply on a job page or book a seat on the Careers page.</p>}
      <p className="aap-hide text-xs text-zinc-400">
        Tip: drag a card to another column to move it. In an open application, ← and → go to the previous / next one, Esc closes it. The Layout button in the corner of the profile puts it on the right, on the left, below the board or in a popup.
      </p>
      </div>
      {cur && (
        <ApplicationDrawer
          key={cur.id}
          row={cur}
          admins={admins}
          allTags={allTags}
          duplicates={dupOf(cur)}
          training={hasTraining(cur)}
          position={at >= 0 ? `${at + 1} of ${order.length}` : "1 of 1"}
          onChange={patch}
          onRemoved={(id) => {
            setList((l) => l.filter((r) => r.id !== id));
            setOpen("");
            say(true, "The application is removed.");
          }}
          onClose={() => setOpen("")}
          onPrev={at > 0 ? () => setOpen(order[at - 1].id) : undefined}
          onNext={at >= 0 && at < order.length - 1 ? () => setOpen(order[at + 1].id) : undefined}
          mode={split ? "split" : "popup"}
          dock={dock}
          onDock={setDock}
        />
      )}
    </div>
  );
}
