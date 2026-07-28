import { useEffect, useMemo, useRef, useState } from "react";
import "./App.css";

const MODES = {
  focus: { name: "专注", description: "专注时间", minutes: 25, color: "#ef6b61" },
  shortBreak: { name: "短休息", description: "休息一下", minutes: 5, color: "#69ae97" },
  longBreak: { name: "长休息", description: "好好放松", minutes: 15, color: "#7774cc" },
};

const DEFAULT_SETTINGS = { focus: 25, shortBreak: 5, longBreak: 15, autoStartBreak: false };
const STORAGE_KEY = "focus-flow-v1";

function loadState() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch {
    return {};
  }
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60).toString().padStart(2, "0");
  const remaining = (seconds % 60).toString().padStart(2, "0");
  return `${minutes}:${remaining}`;
}

function todayKey() {
  return new Date().toLocaleDateString("en-CA");
}

function App() {
  const saved = useMemo(loadState, []);
  const [settings, setSettings] = useState({ ...DEFAULT_SETTINGS, ...saved.settings });
  const [mode, setMode] = useState("focus");
  const [secondsLeft, setSecondsLeft] = useState((saved.settings?.focus || DEFAULT_SETTINGS.focus) * 60);
  const [running, setRunning] = useState(false);
  const [tasks, setTasks] = useState(saved.tasks || []);
  const [newTask, setNewTask] = useState("");
  const [activeTaskId, setActiveTaskId] = useState(saved.activeTaskId || null);
  const [sessions, setSessions] = useState(saved.sessions || []);
  const [soundEnabled, setSoundEnabled] = useState(saved.soundEnabled ?? true);
  const [showSettings, setShowSettings] = useState(false);
  const audioContextRef = useRef(null);
  const completeSessionRef = useRef(null);

  const currentMode = MODES[mode];
  const totalSeconds = settings[mode] * 60;
  const progress = Math.max(0, Math.min(1, secondsLeft / totalSeconds));
  const todaySessions = sessions.filter((session) => session.date === todayKey());
  const todayFocusSessions = todaySessions.filter((session) => session.mode === "focus");
  const focusedMinutes = todayFocusSessions.reduce((sum, session) => sum + session.minutes, 0);
  const activeTask = tasks.find((task) => task.id === activeTaskId);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ settings, tasks, activeTaskId, sessions, soundEnabled }));
  }, [settings, tasks, activeTaskId, sessions, soundEnabled]);

  useEffect(() => {
    if (!running) return undefined;
    const intervalId = window.setInterval(() => setSecondsLeft((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(intervalId);
  }, [running]);

  useEffect(() => {
    if (secondsLeft !== 0) return;
    setRunning(false);
    completeSessionRef.current?.();
  }, [secondsLeft]);

  useEffect(() => { document.title = `${formatTime(secondsLeft)} | 专注流`; }, [secondsLeft]);

  function playChime() {
    if (!soundEnabled) return;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const context = audioContextRef.current || new AudioContext();
    audioContextRef.current = context;
    if (context.state === "suspended") context.resume();
    [0, 0.25].forEach((delay, index) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = index ? 784 : 659;
      gain.gain.setValueAtTime(0.001, context.currentTime + delay);
      gain.gain.exponentialRampToValueAtTime(0.13, context.currentTime + delay + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + delay + 0.28);
      oscillator.connect(gain).connect(context.destination);
      oscillator.start(context.currentTime + delay);
      oscillator.stop(context.currentTime + delay + 0.3);
    });
  }

  function completeSession() {
    const completed = { id: crypto.randomUUID(), date: todayKey(), mode, minutes: settings[mode] };
    setSessions((items) => [completed, ...items].slice(0, 100));
    playChime();
    if (mode === "focus" && activeTaskId) {
      setTasks((items) => items.map((task) => task.id === activeTaskId ? { ...task, pomodoros: task.pomodoros + 1 } : task));
    }
    if (mode === "focus" && settings.autoStartBreak) changeMode("shortBreak", true);
  }

  function changeMode(nextMode, shouldStart = false) {
    setRunning(shouldStart);
    setMode(nextMode);
    setSecondsLeft(settings[nextMode] * 60);
  }

  function resetTimer() {
    setRunning(false);
    setSecondsLeft(totalSeconds);
  }

  function toggleTimer() {
    if (running) {
      setRunning(false);
      return;
    }
    if (secondsLeft === 0) setSecondsLeft(totalSeconds);
    setRunning(true);
  }

  // Keep the completion effect current without restarting it after related state changes.
  completeSessionRef.current = completeSession;

  function addTask(event) {
    event.preventDefault();
    const title = newTask.trim();
    if (!title) return;
    const task = { id: crypto.randomUUID(), title, completed: false, pomodoros: 0 };
    setTasks((items) => [task, ...items]);
    setActiveTaskId(task.id);
    setNewTask("");
  }

  function updateSetting(key, value) {
    const parsed = Number(value);
    if (!Number.isFinite(parsed) || parsed < 1 || parsed > 120) return;
    setSettings((current) => ({ ...current, [key]: parsed }));
    if (key === mode) setSecondsLeft(parsed * 60);
  }

  return (
    <main className="app">
      <header className="topbar">
        <div className="brand"><span className="brand-dot">●</span> 专注流</div>
        <div className="top-actions">
          <button className="icon-button" type="button" onClick={() => setSoundEnabled((value) => !value)} aria-label="切换提示音">{soundEnabled ? "♪" : "×"}</button>
          <button className="settings-button" type="button" onClick={() => setShowSettings((value) => !value)}>设置</button>
        </div>
      </header>

      {showSettings && <section className="settings-panel" aria-label="计时设置">
        <div className="settings-heading"><strong>计时设置</strong><button type="button" onClick={() => setShowSettings(false)}>关闭</button></div>
        <div className="setting-grid">{Object.entries(MODES).map(([key, value]) => <label key={key}>{value.name}（分钟）<input type="number" min="1" max="120" value={settings[key]} onChange={(event) => updateSetting(key, event.target.value)} /></label>)}</div>
        <label className="checkbox-label"><input type="checkbox" checked={settings.autoStartBreak} onChange={(event) => setSettings((value) => ({ ...value, autoStartBreak: event.target.checked }))} /> 专注完成后自动开始短休息</label>
      </section>}

      <section className="hero-grid">
        <section className="timer-card" aria-label="番茄钟">
          <div className="mode-tabs" role="tablist" aria-label="计时模式">{Object.entries(MODES).map(([key, value]) => <button key={key} className={mode === key ? "active" : ""} type="button" onClick={() => changeMode(key)}>{value.name}</button>)}</div>
          <p className="timer-kicker">{currentMode.description}{activeTask ? ` · ${activeTask.title}` : ""}</p>
          <div className="timer-ring" style={{ "--progress": progress, "--accent": currentMode.color }}><div className="timer-inner"><time>{formatTime(secondsLeft)}</time><span>{running ? "正在进行" : secondsLeft === 0 ? "时间到了！" : "准备开始"}</span></div></div>
          <div className="timer-controls"><button className="secondary-button" type="button" onClick={resetTimer}>重置</button><button className="primary-button" type="button" onClick={toggleTimer}>{running ? "暂停" : secondsLeft === 0 ? "再来一次" : "开始专注"}</button></div>
        </section>

        <aside className="stats-card">
          <p className="eyebrow">今日专注</p><div className="stat-main"><strong>{todayFocusSessions.length}</strong><span>个番茄钟</span></div><p className="stat-detail">累计 {focusedMinutes} 分钟高质量专注</p>
          <div className="tomato-list" aria-label={`今天完成 ${todayFocusSessions.length} 个番茄钟`}>{todayFocusSessions.slice(0, 12).map((session) => <span className="tomato" key={session.id}>●</span>)}{todayFocusSessions.length === 0 && <span className="empty-tomatoes">还没有记录</span>}</div>
          <div className="progress-copy">今天就从一个小目标开始。</div>
        </aside>
      </section>

      <section className="task-card">
        <div className="section-heading"><div><p className="eyebrow">任务清单</p><h1>今天想完成什么？</h1></div><span>{tasks.filter((task) => !task.completed).length} 项待办</span></div>
        <form className="add-task" onSubmit={addTask}><input value={newTask} onChange={(event) => setNewTask(event.target.value)} placeholder="添加一个清晰的小任务…" aria-label="新任务" /><button className="primary-button" type="submit">添加</button></form>
        <div className="task-list">{tasks.length === 0 ? <p className="empty-tasks">添加任务后，选择一项并开始专注。</p> : tasks.map((task) => <article className={`task ${task.completed ? "done" : ""} ${task.id === activeTaskId ? "selected" : ""}`} key={task.id}><button className="check-button" type="button" aria-label={`完成 ${task.title}`} onClick={() => setTasks((items) => items.map((item) => item.id === task.id ? { ...item, completed: !item.completed } : item))}>{task.completed ? "✓" : ""}</button><button className="task-title" type="button" onClick={() => setActiveTaskId(task.id)}>{task.title}</button><span className="task-count">{task.pomodoros} 番茄</span><button className="delete-button" type="button" aria-label={`删除 ${task.title}`} onClick={() => { setTasks((items) => items.filter((item) => item.id !== task.id)); if (activeTaskId === task.id) setActiveTaskId(null); }}>×</button></article>)}</div>
      </section>
    </main>
  );
}

export default App;
