import { useState, useEffect, useRef, useCallback } from 'react'
import {
  Play, Pause, RotateCcw, Coffee, Brain, SkipForward,
  Volume2, VolumeX, Bell, BellOff, Settings2, Sparkles, CheckCircle2
} from 'lucide-react'
import toast from 'react-hot-toast'
import useStore from '../store/useStore'

const MODES = [
  {
    key: 'work',
    label: 'Focus Session',
    shortLabel: 'Focus',
    icon: Brain,
    color: 'text-primary-600 dark:text-primary-400',
    strokeColor: '#6366f1',
    bg: 'bg-primary-50 dark:bg-primary-900/20',
  },
  {
    key: 'short',
    label: 'Short Break',
    shortLabel: 'Short Break',
    icon: Coffee,
    color: 'text-emerald-600 dark:text-emerald-400',
    strokeColor: '#10b981',
    bg: 'bg-emerald-50 dark:bg-emerald-900/20',
  },
  {
    key: 'long',
    label: 'Long Rest',
    shortLabel: 'Long Break',
    icon: Coffee,
    color: 'text-cyan-600 dark:text-cyan-400',
    strokeColor: '#06b6d4',
    bg: 'bg-cyan-50 dark:bg-cyan-900/20',
  },
]

function formatTime(seconds) {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0')
  const s = (seconds % 60).toString().padStart(2, '0')
  return `${m}:${s}`
}

function getTodayStats(sessions) {
  const today = new Date().toDateString()
  return sessions
    .filter((s) => new Date(s.date).toDateString() === today)
    .reduce((acc, s) => acc + s.minutes, 0)
}

function getWeekStats(sessions) {
  const now = new Date()
  const weekStart = new Date(now)
  weekStart.setDate(now.getDate() - now.getDay())
  weekStart.setHours(0, 0, 0, 0)
  return sessions
    .filter((s) => new Date(s.date) >= weekStart)
    .reduce((acc, s) => acc + s.minutes, 0)
}

// Gentle serene audio chime synthesized with Web Audio API
function playChime(soundEnabled = true) {
  if (!soundEnabled) return
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext
    if (!AudioContext) return
    const ctx = new AudioContext()

    const notes = [523.25, 659.25, 783.99] // C5, E5, G5 triad
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.12)

      gain.gain.setValueAtTime(0, ctx.currentTime + idx * 0.12)
      gain.gain.linearRampToValueAtTime(0.2, ctx.currentTime + idx * 0.12 + 0.04)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.12 + 1.2)

      osc.connect(gain)
      gain.connect(ctx.destination)

      osc.start(ctx.currentTime + idx * 0.12)
      osc.stop(ctx.currentTime + idx * 0.12 + 1.25)
    })
  } catch (err) {
    console.error('Audio playback error', err)
  }
}

export default function PomodoroTimer() {
  const { pomodoroSettings, setPomodoroSettings, subjects, studySessions, logStudySession } = useStore()
  const { workMinutes, shortBreakMinutes, longBreakMinutes, sessionsBeforeLongBreak } = pomodoroSettings

  const [mode, setMode] = useState('work')
  const [running, setRunning] = useState(false)
  const [sessionCount, setSessionCount] = useState(0)
  const [selectedSubject, setSelectedSubject] = useState('')
  const [showSettings, setShowSettings] = useState(false)
  const [soundEnabled, setSoundEnabled] = useState(true)
  const [notificationsEnabled, setNotificationsEnabled] = useState(
    typeof Notification !== 'undefined' && Notification.permission === 'granted'
  )

  // Durations map based on settings
  const durations = {
    work: (workMinutes || 25) * 60,
    short: (shortBreakMinutes || 5) * 60,
    long: (longBreakMinutes || 15) * 60,
  }

  const [secondsLeft, setSecondsLeft] = useState(durations.work)
  const [settingsForm, setSettingsForm] = useState({
    workMinutes: workMinutes || 25,
    shortBreakMinutes: shortBreakMinutes || 5,
    longBreakMinutes: longBreakMinutes || 15,
    sessionsBeforeLongBreak: sessionsBeforeLongBreak || 4,
  })

  // Ref to hold exact target end timestamp for 100% accurate background tab execution
  const targetEndTimeRef = useRef(null)
  const intervalRef = useRef(null)

  const totalDuration = durations[mode]
  const progress = totalDuration > 0 ? (secondsLeft / totalDuration) * 100 : 0
  const isPaused = !running && secondsLeft < totalDuration && secondsLeft > 0

  // SVG parameters
  const r = 94
  const circ = 2 * Math.PI * r
  const strokeDashoffset = circ * (1 - progress / 100)

  const modeInfo = MODES.find((m) => m.key === mode) || MODES[0]

  // Switch timer mode cleanly
  const switchMode = useCallback(
    (newMode) => {
      setRunning(false)
      if (intervalRef.current) clearInterval(intervalRef.current)
      setMode(newMode)
      setSecondsLeft(durations[newMode])
      targetEndTimeRef.current = null
    },
    [durations]
  )

  // Handle session completion
  const handleSessionComplete = useCallback(() => {
    setRunning(false)
    if (intervalRef.current) clearInterval(intervalRef.current)
    targetEndTimeRef.current = null

    // Play pleasant chime
    playChime(soundEnabled)

    if (mode === 'work') {
      const newCount = sessionCount + 1
      setSessionCount(newCount)
      logStudySession({ minutes: workMinutes, subjectId: selectedSubject })

      if (notificationsEnabled && typeof Notification !== 'undefined' && Notification.permission === 'granted') {
        new Notification('🎉 Focus Session Complete!', {
          body: 'Great focus! Time to rest your eyes and stretch.',
        })
      }
      toast.success('Focus session complete! Take a well-deserved break.')

      if (newCount % (sessionsBeforeLongBreak || 4) === 0) {
        switchMode('long')
      } else {
        switchMode('short')
      }
    } else {
      if (notificationsEnabled && typeof Notification !== 'undefined' && Notification.permission === 'granted') {
        new Notification('⏰ Break Ended', {
          body: 'Ready for your next deep study session?',
        })
      }
      toast.success('Break finished! Ready to focus.')
      switchMode('work')
    }
  }, [
    mode,
    sessionCount,
    workMinutes,
    selectedSubject,
    sessionsBeforeLongBreak,
    switchMode,
    logStudySession,
    soundEnabled,
    notificationsEnabled,
  ])

  // Precision Timer with Date.now() timestamp difference
  useEffect(() => {
    if (running) {
      if (!targetEndTimeRef.current) {
        targetEndTimeRef.current = Date.now() + secondsLeft * 1000
      }

      intervalRef.current = setInterval(() => {
        const remaining = Math.max(0, Math.ceil((targetEndTimeRef.current - Date.now()) / 1000))
        setSecondsLeft(remaining)

        if (remaining <= 0) {
          handleSessionComplete()
        }
      }, 250) // Frequent sampling for silky smooth countdown
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current)
      targetEndTimeRef.current = null
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [running, handleSessionComplete])

  // Inactive Tab Visibility Handler: updates time instantly when user switches back to tab
  useEffect(() => {
    function handleVisibilityChange() {
      if (document.visibilityState === 'visible' && running && targetEndTimeRef.current) {
        const remaining = Math.max(0, Math.ceil((targetEndTimeRef.current - Date.now()) / 1000))
        setSecondsLeft(remaining)
        if (remaining <= 0) {
          handleSessionComplete()
        }
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange)
  }, [running, handleSessionComplete])

  // Document Title update
  useEffect(() => {
    if (running) {
      document.title = `${formatTime(secondsLeft)} (${modeInfo.shortLabel}) — Student Life OS`
    } else if (isPaused) {
      document.title = `Paused (${formatTime(secondsLeft)}) — Student Life OS`
    } else {
      document.title = 'Student Life OS'
    }
    return () => {
      document.title = 'Student Life OS'
    }
  }, [secondsLeft, running, isPaused, modeInfo])

  // Controls
  function handleStart() {
    targetEndTimeRef.current = Date.now() + secondsLeft * 1000
    setRunning(true)
  }

  function handlePause() {
    setRunning(false)
    targetEndTimeRef.current = null
  }

  function handleResume() {
    targetEndTimeRef.current = Date.now() + secondsLeft * 1000
    setRunning(true)
  }

  function handleReset() {
    setRunning(false)
    targetEndTimeRef.current = null
    setSecondsLeft(durations[mode])
  }

  function handleSkip() {
    handleSessionComplete()
  }

  function handleSaveSettings(e) {
    e.preventDefault()
    setPomodoroSettings(settingsForm)
    setShowSettings(false)
    setSecondsLeft(settingsForm.workMinutes * 60)
    setMode('work')
    setRunning(false)
    toast.success('Custom durations saved!')
  }

  async function handleToggleNotifications() {
    if (typeof Notification === 'undefined') {
      toast.error('Notifications not supported in this browser')
      return
    }
    if (Notification.permission === 'granted') {
      setNotificationsEnabled(!notificationsEnabled)
    } else {
      const res = await Notification.requestPermission()
      if (res === 'granted') {
        setNotificationsEnabled(true)
        toast.success('Session notifications enabled!')
      } else {
        setNotificationsEnabled(false)
      }
    }
  }

  const todayMinutes = getTodayStats(studySessions)
  const weekMinutes = getWeekStats(studySessions)

  return (
    <div className="page-container pb-20 md:pb-12 max-w-4xl mx-auto space-y-6">
      {/* ── Header ────────────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title text-2xl sm:text-3xl font-extrabold tracking-tight">Focus & Pomodoro Timer</h1>
          <p className="page-subtitle text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1">
            Stay in the study zone with science-backed focus cycles, intervals, and restful breaks
          </p>
        </div>

        {/* Action icons bar */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          {/* Mute / Unmute */}
          <button
            onClick={() => {
              setSoundEnabled(!soundEnabled)
              toast(soundEnabled ? 'Chime muted' : 'Chime unmuted', { icon: soundEnabled ? '🔇' : '🔔' })
            }}
            className={`p-2 rounded-xl border transition-colors ${
              soundEnabled
                ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 border-primary-200 dark:border-primary-800'
                : 'text-gray-400 border-gray-200 dark:border-gray-700'
            }`}
            title={soundEnabled ? 'Sound is on (Click to mute)' : 'Sound is muted (Click to unmute)'}
          >
            {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>

          {/* Notification Toggle */}
          <button
            onClick={handleToggleNotifications}
            className={`p-2 rounded-xl border transition-colors ${
              notificationsEnabled
                ? 'bg-amber-50 dark:bg-amber-900/20 text-amber-600 border-amber-200 dark:border-amber-800'
                : 'text-gray-400 border-gray-200 dark:border-gray-700'
            }`}
            title="Toggle session desktop notifications"
          >
            {notificationsEnabled ? <Bell size={16} /> : <BellOff size={16} />}
          </button>

          {/* Settings Toggle */}
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="btn-secondary text-xs flex items-center gap-1.5 py-2"
          >
            <Settings2 size={15} />
            <span>Customize</span>
          </button>
        </div>
      </div>

      {/* ── Custom Duration Settings Panel ─────────────────────────────────── */}
      {showSettings && (
        <div className="card p-5 animate-fade-in border border-primary-500/20 shadow-md">
          <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-gray-800 mb-4">
            <h3 className="font-bold text-sm text-gray-900 dark:text-white flex items-center gap-2">
              <Settings2 size={16} className="text-primary-600" />
              <span>Customize Session Durations (Minutes)</span>
            </h3>
            <span className="text-xs text-gray-400">Settings save to your device</span>
          </div>

          <form onSubmit={handleSaveSettings} className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
              <div>
                <label className="label text-xs font-semibold">Focus Time</label>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    min="1"
                    max="120"
                    className="input-field text-center font-bold"
                    value={settingsForm.workMinutes}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, workMinutes: Math.max(1, parseInt(e.target.value) || 1) })
                    }
                  />
                  <span className="text-xs text-gray-400">min</span>
                </div>
              </div>

              <div>
                <label className="label text-xs font-semibold">Short Break</label>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    min="1"
                    max="30"
                    className="input-field text-center font-bold"
                    value={settingsForm.shortBreakMinutes}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, shortBreakMinutes: Math.max(1, parseInt(e.target.value) || 1) })
                    }
                  />
                  <span className="text-xs text-gray-400">min</span>
                </div>
              </div>

              <div>
                <label className="label text-xs font-semibold">Long Break</label>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    min="1"
                    max="60"
                    className="input-field text-center font-bold"
                    value={settingsForm.longBreakMinutes}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, longBreakMinutes: Math.max(1, parseInt(e.target.value) || 1) })
                    }
                  />
                  <span className="text-xs text-gray-400">min</span>
                </div>
              </div>

              <div>
                <label className="label text-xs font-semibold">Long Break Cycle</label>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    min="1"
                    max="10"
                    className="input-field text-center font-bold"
                    value={settingsForm.sessionsBeforeLongBreak}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, sessionsBeforeLongBreak: Math.max(1, parseInt(e.target.value) || 1) })
                    }
                  />
                  <span className="text-xs text-gray-400">sprints</span>
                </div>
              </div>
            </div>

            {/* Quick Presets */}
            <div className="flex items-center gap-2 pt-1 flex-wrap">
              <span className="text-xs text-gray-400 font-semibold">Quick Presets:</span>
              <button
                type="button"
                onClick={() => setSettingsForm({ workMinutes: 25, shortBreakMinutes: 5, longBreakMinutes: 15, sessionsBeforeLongBreak: 4 })}
                className="px-2.5 py-1 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 text-xs text-gray-700 dark:text-gray-300 transition-colors"
              >
                Standard (25 / 5)
              </button>
              <button
                type="button"
                onClick={() => setSettingsForm({ workMinutes: 50, shortBreakMinutes: 10, longBreakMinutes: 20, sessionsBeforeLongBreak: 3 })}
                className="px-2.5 py-1 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 text-xs text-gray-700 dark:text-gray-300 transition-colors"
              >
                Deep Study (50 / 10)
              </button>
              <button
                type="button"
                onClick={() => setSettingsForm({ workMinutes: 15, shortBreakMinutes: 3, longBreakMinutes: 10, sessionsBeforeLongBreak: 4 })}
                className="px-2.5 py-1 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 text-xs text-gray-700 dark:text-gray-300 transition-colors"
              >
                Quick Sprint (15 / 3)
              </button>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-gray-100 dark:border-gray-800">
              <button type="button" onClick={() => setShowSettings(false)} className="btn-secondary text-xs">
                Cancel
              </button>
              <button type="submit" className="btn-primary text-xs py-2 px-4">
                Save Durations
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ── Main Timer Workspace ───────────────────────────────────────────── */}
      <div className="card p-6 md:p-8 flex flex-col items-center shadow-md">
        {/* Mode Selector Tabs */}
        <div className="flex gap-1.5 p-1.5 rounded-2xl bg-gray-100 dark:bg-gray-800/80 mb-6">
          {MODES.map((m) => {
            const Icon = m.icon
            const isCurrent = mode === m.key
            return (
              <button
                key={m.key}
                onClick={() => switchMode(m.key)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                  isCurrent
                    ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
                }`}
              >
                <Icon size={15} className={isCurrent ? m.color : ''} />
                <span>{m.label}</span>
              </button>
            )
          })}
        </div>

        {/* Circular Countdown Progress Ring */}
        <div className="relative mb-6 select-none">
          <svg width="260" height="260" viewBox="0 0 260 260">
            {/* Background Track Circle */}
            <circle
              cx="130"
              cy="130"
              r={r}
              fill="none"
              stroke="currentColor"
              strokeWidth="12"
              className="text-gray-100 dark:text-gray-800"
            />
            {/* Animated Progress Circle */}
            <circle
              cx="130"
              cy="130"
              r={r}
              fill="none"
              stroke={modeInfo.strokeColor}
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={circ}
              strokeDashoffset={strokeDashoffset}
              className="timer-ring transition-all duration-300"
            />
          </svg>

          {/* Time & State Center Display */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-5xl font-black font-mono tracking-tight text-gray-900 dark:text-white drop-shadow-xs">
              {formatTime(secondsLeft)}
            </span>
            <span className={`text-xs font-bold uppercase tracking-wider mt-1 ${modeInfo.color}`}>
              {running ? modeInfo.label : isPaused ? 'Paused' : 'Ready'}
            </span>

            {/* Session Dots Indicator */}
            <div className="flex items-center gap-1.5 mt-3">
              {Array.from({ length: sessionsBeforeLongBreak || 4 }).map((_, i) => {
                const filled =
                  i < sessionCount % (sessionsBeforeLongBreak || 4) ||
                  (sessionCount > 0 && sessionCount % (sessionsBeforeLongBreak || 4) === 0)
                return (
                  <div
                    key={i}
                    className={`w-2 h-2 rounded-full transition-all ${
                      filled ? 'bg-primary-600 scale-110 shadow-xs' : 'bg-gray-200 dark:bg-gray-700'
                    }`}
                    title={`Session ${i + 1}`}
                  />
                )
              })}
            </div>
          </div>
        </div>

        {/* ── Clear Controls: Start, Pause, Resume, Reset, and Skip ───────────── */}
        <div className="flex items-center gap-4 mb-6">
          {/* Reset Control */}
          <button
            onClick={handleReset}
            className="w-12 h-12 rounded-2xl bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 flex items-center justify-center transition-all active:scale-95 shadow-xs"
            title="Reset timer to beginning"
          >
            <RotateCcw size={18} />
          </button>

          {/* Main Play / Pause / Resume Control */}
          {running ? (
            <button
              onClick={handlePause}
              className="px-6 h-14 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-bold flex items-center gap-2.5 shadow-lg shadow-amber-500/25 transition-all active:scale-95"
              title="Pause timer"
            >
              <Pause size={22} />
              <span>Pause</span>
            </button>
          ) : isPaused ? (
            <button
              onClick={handleResume}
              className="px-6 h-14 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex items-center gap-2.5 shadow-lg shadow-emerald-600/25 transition-all active:scale-95"
              title="Resume timer"
            >
              <Play size={22} fill="currentColor" />
              <span>Resume</span>
            </button>
          ) : (
            <button
              onClick={handleStart}
              className="px-7 h-14 rounded-2xl bg-primary-600 hover:bg-primary-700 text-white font-bold flex items-center gap-2.5 shadow-lg shadow-primary-600/25 transition-all active:scale-95"
              title="Start session"
            >
              <Play size={22} fill="currentColor" />
              <span>Start</span>
            </button>
          )}

          {/* Skip Control */}
          <button
            onClick={handleSkip}
            className="w-12 h-12 rounded-2xl bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 flex items-center justify-center transition-all active:scale-95 shadow-xs"
            title="Skip to next session"
          >
            <SkipForward size={18} />
          </button>
        </div>

        {/* Course / Subject Selector */}
        <div className="w-full max-w-xs flex items-center gap-2 text-xs">
          <span className="font-semibold text-gray-400 shrink-0">Focus on:</span>
          <select
            className="input-field text-xs py-1.5"
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
          >
            <option value="">General Academic Study</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* ── Stats & Study Log Row ─────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card p-4 text-center">
          <p className="text-2xl font-extrabold text-primary-600">{sessionCount}</p>
          <p className="text-xs text-gray-400 mt-0.5">Focus sprints today</p>
        </div>
        <div className="card p-4 text-center">
          <p className="text-2xl font-extrabold text-emerald-600">{todayMinutes}</p>
          <p className="text-xs text-gray-400 mt-0.5">Minutes studied today</p>
        </div>
        <div className="card p-4 text-center">
          <p className="text-2xl font-extrabold text-cyan-600">{weekMinutes}</p>
          <p className="text-xs text-gray-400 mt-0.5">Minutes studied this week</p>
        </div>
      </div>

      {/* Session History Log */}
      {studySessions.length > 0 && (
        <div className="card p-5">
          <div className="flex items-center justify-between mb-3 pb-2 border-b border-gray-100 dark:border-gray-800">
            <h3 className="font-bold text-sm text-gray-900 dark:text-white">Recent Study Sprints</h3>
            <span className="text-xs text-gray-400">{studySessions.length} total logged</span>
          </div>

          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
            {[...studySessions]
              .reverse()
              .slice(0, 8)
              .map((s) => {
                const sub = subjects.find((item) => item.id === s.subjectId)
                return (
                  <div
                    key={s.id}
                    className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-800 last:border-0 text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <div
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: sub?.color || '#6366f1' }}
                      />
                      <span className="font-semibold text-gray-800 dark:text-gray-200">
                        {sub?.name || 'General Academic Study'}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono font-bold text-primary-600 dark:text-primary-400">
                        +{s.minutes} min
                      </span>
                      <span className="text-gray-400">
                        {new Date(s.date).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                )
              })}
          </div>
        </div>
      )}
    </div>
  )
}
