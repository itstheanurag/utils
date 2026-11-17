"use client";

import { useEffect, useRef, useState } from "react";
import { Flag, Pause, Play, RotateCcw, Timer, TimerReset } from "lucide-react";

function pad(value: number, digits = 2): string {
  return String(value).padStart(digits, "0");
}

function clock(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  return `${pad(Math.floor(total / 3600))}:${pad(Math.floor((total % 3600) / 60))}:${pad(total % 60)}`;
}

export function PomodoroTimer() {
  const [mode, setMode] = useState<"focus" | "short" | "long">("focus");
  const durations = { focus: 25 * 60, short: 5 * 60, long: 15 * 60 };
  const [seconds, setSeconds] = useState(durations.focus);
  const [running, setRunning] = useState(false);
  const [rounds, setRounds] = useState(0);

  useEffect(() => {
    if (!running) return;
    const interval = setInterval(() => {
      setSeconds((value) => {
        if (value <= 1) {
          setRunning(false);
          setRounds((round) => round + 1);
          try {
            const AudioContextClass =
              window.AudioContext ??
              (
                window as unknown as {
                  webkitAudioContext?: typeof AudioContext;
                }
              ).webkitAudioContext;
            if (AudioContextClass) {
              const context = new AudioContextClass();
              const oscillator = context.createOscillator();
              oscillator.connect(context.destination);
              oscillator.frequency.value = 720;
              oscillator.start();
              setTimeout(() => {
                oscillator.stop();
                void context.close();
              }, 500);
            }
          } catch {
            /* audio is a nice-to-have */
          }
          return 0;
        }
        return value - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [running]);

  function changeMode(next: "focus" | "short" | "long") {
    setMode(next);
    setSeconds(durations[next]);
    setRunning(false);
  }

  const total = durations[mode];
  const progress = ((total - seconds) / total) * 360;
  const label =
    mode === "focus"
      ? "Focus"
      : mode === "short"
        ? "Short break"
        : "Long break";

  return (
    <div className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
      <div className="flex flex-col items-center rounded-2xl border border-ink/10 bg-ink p-8 text-paper">
        <div className="flex rounded-full border border-white/15 p-1 text-[10px]">
          {(["focus", "short", "long"] as const).map((item) => (
            <button
              key={item}
              onClick={() => changeMode(item)}
              className={
                mode === item
                  ? "rounded-full bg-lime px-3 py-1.5 font-medium text-ink"
                  : "px-3 py-1.5 text-paper/60"
              }
            >
              {item === "focus"
                ? "Focus 25"
                : item === "short"
                  ? "Break 5"
                  : "Break 15"}
            </button>
          ))}
        </div>
        <div
          className="relative mt-10 flex h-64 w-64 items-center justify-center rounded-full"
          style={{
            background: `conic-gradient(#c9f45b ${progress}deg, rgba(255,255,255,0.09) ${progress}deg)`,
          }}
        >
          <div className="flex h-[236px] w-[236px] flex-col items-center justify-center rounded-full bg-ink">
            <p className="mono-label text-paper/40">{label}</p>
            <p className="mt-3 font-mono text-5xl tracking-[-0.04em]">
              {pad(Math.floor(seconds / 60))}:{pad(seconds % 60)}
            </p>
            <p className="mt-2 text-[10px] text-paper/35">Round {rounds + 1}</p>
          </div>
        </div>
        <div className="mt-8 flex gap-2">
          <button
            onClick={() => setRunning((value) => !value)}
            className="inline-flex items-center gap-2 rounded-full bg-lime px-6 py-3 text-sm font-medium text-ink"
          >
            {running ? (
              <>
                <Pause className="h-4 w-4" /> Pause
              </>
            ) : (
              <>
                <Play className="h-4 w-4" /> Start
              </>
            )}
          </button>
          <button
            onClick={() => {
              setSeconds(total);
              setRunning(false);
            }}
            className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-3 text-sm text-paper/70 hover:border-white/40"
          >
            <RotateCcw className="h-4 w-4" /> Reset
          </button>
        </div>
      </div>
      <div className="space-y-3">
        <div className="rounded-2xl border border-line bg-card p-5">
          <Timer className="h-5 w-5 text-muted" />
          <h3 className="mt-4 font-medium">How it works</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Work in one focused block, then take a real break. After four focus
            rounds, take the longer break. The timer lives in this tab; keep it
            open.
          </p>
        </div>
        <div className="rounded-2xl border border-line bg-paper/50 p-5">
          <p className="mono-label text-muted">Suggested rhythm</p>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            <li>• Focus 25 min</li>
            <li>• Short break 5 min</li>
            <li>• Repeat 4 rounds</li>
            <li>• Long break 15 min</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export function Stopwatch() {
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [laps, setLaps] = useState<number[]>([]);
  const startRef = useRef(0);
  const baseRef = useRef(0);

  useEffect(() => {
    if (!running) return;
    let frame = 0;
    const tick = () => {
      setElapsed(baseRef.current + (performance.now() - startRef.current));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running]);

  function toggle() {
    if (running) {
      baseRef.current = elapsed;
      setRunning(false);
    } else {
      startRef.current = performance.now();
      setRunning(true);
    }
  }

  function reset() {
    setRunning(false);
    setElapsed(0);
    baseRef.current = 0;
    setLaps([]);
  }

  const ms = Math.floor((elapsed % 1000) / 10);
  return (
    <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
      <div className="rounded-2xl border border-ink/10 bg-ink p-8 text-center text-paper">
        <p className="font-mono text-6xl tracking-[-0.05em] sm:text-7xl">
          {clock(elapsed)}
          <span className="text-2xl text-paper/30">.{pad(ms)}</span>
        </p>
        <div className="mt-8 flex justify-center gap-2">
          <button
            onClick={toggle}
            className="min-w-28 rounded-full bg-lime px-6 py-3 text-sm font-medium text-ink"
          >
            {running ? "Stop" : "Start"}
          </button>
          <button
            onClick={() => setLaps((items) => [elapsed, ...items])}
            disabled={!elapsed}
            className="rounded-full border border-white/20 px-4 py-3 text-sm text-paper/70 disabled:opacity-40"
          >
            <Flag className="mr-1 inline h-4 w-4" /> Lap
          </button>
          <button
            onClick={reset}
            className="rounded-full border border-white/20 px-4 py-3 text-sm text-paper/70"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>
      <div className="overflow-hidden rounded-2xl border border-line bg-card">
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <span className="mono-label text-muted">Laps</span>
          <span className="font-mono text-[10px] text-muted">
            {laps.length}
          </span>
        </div>
        <div className="max-h-[320px] overflow-auto">
          {laps.length ? (
            laps.map((lap, index) => (
              <div
                key={index}
                className="flex items-center justify-between border-b border-line/60 px-4 py-2.5 text-sm last:border-0"
              >
                <span className="text-muted">Lap {laps.length - index}</span>
                <span className="font-mono">
                  {clock(lap)}.{pad(Math.floor((lap % 1000) / 10))}
                </span>
              </div>
            ))
          ) : (
            <p className="px-4 py-10 text-center text-xs text-muted">
              Hit lap to record a split.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export function CountdownTimer() {
  const [minutes, setMinutes] = useState(5);
  const [seconds, setSeconds] = useState(0);
  const [remaining, setRemaining] = useState(300);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!running) return;
    const interval = setInterval(() => {
      setRemaining((value) => {
        if (value <= 1) {
          setRunning(false);
          setDone(true);
          try {
            const AudioContextClass =
              window.AudioContext ??
              (
                window as unknown as {
                  webkitAudioContext?: typeof AudioContext;
                }
              ).webkitAudioContext;
            if (AudioContextClass) {
              const context = new AudioContextClass();
              const oscillator = context.createOscillator();
              oscillator.connect(context.destination);
              oscillator.frequency.value = 640;
              oscillator.start();
              setTimeout(() => {
                oscillator.stop();
                void context.close();
              }, 700);
            }
          } catch {
            /* optional */
          }
          return 0;
        }
        return value - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [running]);

  function setFromInputs() {
    setRemaining(Math.max(0, minutes * 60 + seconds));
    setDone(false);
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
      <div className="flex flex-col items-center justify-center rounded-2xl border border-ink/10 bg-ink p-8 text-paper">
        <p className="mono-label text-paper/40">
          {done ? "Time's up" : running ? "Counting down" : "Ready"}
        </p>
        <p className="mt-5 font-mono text-7xl tracking-[-0.06em] text-lime">
          {pad(Math.floor(remaining / 60))}:{pad(remaining % 60)}
        </p>
        <div className="mt-8 flex gap-2">
          <button
            onClick={() => {
              if (!remaining) setFromInputs();
              setDone(false);
              setRunning((value) => !value);
            }}
            className="rounded-full bg-lime px-6 py-3 text-sm font-medium text-ink"
          >
            {running ? "Pause" : "Start"}
          </button>
          <button
            onClick={() => {
              setRunning(false);
              setRemaining(minutes * 60 + seconds);
              setDone(false);
            }}
            className="rounded-full border border-white/20 px-4 py-3 text-sm text-paper/70"
          >
            <TimerReset className="h-4 w-4" />
          </button>
        </div>
      </div>
      <div className="rounded-2xl border border-line bg-card p-5">
        <h3 className="text-sm font-medium">Set duration</h3>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <label className="space-y-1.5">
            <span className="text-[11px] text-muted">Minutes</span>
            <input
              type="number"
              min={0}
              max={999}
              value={minutes}
              onChange={(event) => {
                setMinutes(Number(event.target.value));
                setRemaining(Number(event.target.value) * 60 + seconds);
                setDone(false);
              }}
              className="h-11 w-full rounded-lg border border-line bg-card px-3 font-mono text-lg outline-none"
            />
          </label>
          <label className="space-y-1.5">
            <span className="text-[11px] text-muted">Seconds</span>
            <input
              type="number"
              min={0}
              max={59}
              value={seconds}
              onChange={(event) => {
                setSeconds(Number(event.target.value));
                setRemaining(minutes * 60 + Number(event.target.value));
                setDone(false);
              }}
              className="h-11 w-full rounded-lg border border-line bg-card px-3 font-mono text-lg outline-none"
            />
          </label>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {[1, 5, 10, 25].map((value) => (
            <button
              key={value}
              onClick={() => {
                setMinutes(value);
                setSeconds(0);
                setRemaining(value * 60);
                setDone(false);
                setRunning(false);
              }}
              className="rounded-full border border-line px-3 py-1.5 text-[11px] text-muted hover:border-ink/30 hover:text-ink"
            >
              {value} min
            </button>
          ))}
        </div>
        <p className="mt-5 text-[11px] leading-relaxed text-muted">
          The tab must stay open for the timer to keep running. A short chime
          plays when it finishes.
        </p>
      </div>
    </div>
  );
}

const CITIES = [
  ["London", "Europe/London"],
  ["New York", "America/New_York"],
  ["Los Angeles", "America/Los_Angeles"],
  ["Berlin", "Europe/Berlin"],
  ["Mumbai", "Asia/Kolkata"],
  ["Singapore", "Asia/Singapore"],
  ["Tokyo", "Asia/Tokyo"],
  ["Sydney", "Australia/Sydney"],
  ["São Paulo", "America/Sao_Paulo"],
];

export function WorldClock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {CITIES.map(([city, zone], index) => {
        const time = now
          ? new Intl.DateTimeFormat("en-GB", {
              timeZone: zone,
              hour: "2-digit",
              minute: "2-digit",
              second: "2-digit",
              hour12: false,
            }).format(now)
          : "--:--:--";
        const day = now
          ? new Intl.DateTimeFormat("en-US", {
              timeZone: zone,
              weekday: "short",
              month: "short",
              day: "numeric",
            }).format(now)
          : "—";
        return (
          <div
            key={zone}
            className={
              index === 0
                ? "rounded-2xl border border-ink/10 bg-ink p-5 text-paper"
                : "rounded-2xl border border-ink/10 bg-card p-5"
            }
          >
            <div className="flex items-center justify-between">
              <p
                className={
                  index === 0
                    ? "text-xs text-paper/40"
                    : "mono-label text-muted"
                }
              >
                {zone}
              </p>
              <span
                className={
                  index === 0
                    ? "h-2 w-2 rounded-full bg-lime"
                    : "h-2 w-2 rounded-full bg-ink/20"
                }
              />
            </div>
            <p
              className={
                index === 0
                  ? "mt-6 font-mono text-3xl text-lime"
                  : "mt-6 font-mono text-3xl"
              }
            >
              {time}
            </p>
            <p
              className={
                index === 0
                  ? "mt-1 text-[11px] text-paper/40"
                  : "mt-1 text-[11px] text-muted"
              }
            >
              {city} · {day}
            </p>
          </div>
        );
      })}
    </div>
  );
}
