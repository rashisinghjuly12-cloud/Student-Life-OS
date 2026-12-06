import { useMemo } from 'react'
import { format, isToday, isTomorrow, isPast, differenceInCalendarDays } from 'date-fns'
import {
  CalendarDays, CheckSquare, BookOpen, Clock,
  TrendingUp, FolderArchive, Palette, FileText, ArrowRight,
  Sparkles, Timer, Plus, School, CheckCircle2
} from 'lucide-react'
import { Link } from 'react-router-dom'
import useStore from '../store/useStore'
import Badge from '../components/ui/Badge'
import PhotoFramesWidget from '../components/Dashboard/PhotoFramesWidget'


function getGreeting(name) {
  const h = new Date().getHours()
  if (h < 12) return `Good morning, ${name}! ☀️`
  if (h < 17) return `Good afternoon, ${name}! 🌤`
  if (h < 21) return `Good evening, ${name}! 🌆`
  return `Study late, ${name}? 🌙`
}

function getDayName() {
  return format(new Date(), 'EEEE')
}

export default function Dashboard() {
  const {
    profile,
    subjects,
    timetable,
    assignments,
    exams,
    openSetupModal,
  } = useStore()

  const today = getDayName()

  // Stats
  const pendingAssignments = assignments.filter((a) => a.status !== 'Done')

  
  const nextExam = useMemo(() => {
    const upcoming = exams
      .filter((e) => !isPast(new Date(e.date + 'T23:59:59')))
      .sort((a, b) => new Date(a.date) - new Date(b.date))
    return upcoming[0]
  }, [exams])

  const daysToNextExam =
    nextExam ? differenceInCalendarDays(new Date(nextExam.date), new Date()) : null

  // Today's schedule
  const todaySlots = timetable
    .filter((s) => s.day === today)
    .sort((a, b) => a.startTime.localeCompare(b.startTime))

  // Upcoming assignments (not done), sorted by due date
  const upcomingDeadlines = [...pendingAssignments]
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
    .slice(0, 5)

  function getDeadlineColor(dueDate, status) {
    if (status === 'Done') return 'default'
    const d = new Date(dueDate)
    if (isPast(d) && !isToday(d)) return 'danger'
    if (isToday(d) || isTomorrow(d)) return 'warning'
    return 'default'
  }

  function formatDueDate(dueDate) {
    const d = new Date(dueDate)
    if (isPast(d) && !isToday(d)) return 'Overdue'
    if (isToday(d)) return 'Due today'
    if (isTomorrow(d)) return 'Due tomorrow'
    return `Due ${format(d, 'MMM d')}`
  }

  function getPriorityVariant(p) {
    return p === 'High' ? 'danger' : p === 'Medium' ? 'warning' : 'success'
  }

  function getSubject(id) {
    return subjects.find((s) => s.id === id)
  }

  const typeColors = {
    Lecture: 'bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300',
    Lab: 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300',
    Tutorial: 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300',
    Seminar: 'bg-cyan-100 dark:bg-cyan-900/30 text-cyan-700 dark:text-cyan-300',
  }

  return (
    <div className="page-container pb-24 md:pb-12 max-w-7xl mx-auto space-y-6">
      {/* ── 1. Hero Greeting Banner ────────────────────────────────────────── */}
      <div className="card p-6 md:p-8 bg-gradient-to-br from-primary-600 via-primary-700 to-primary-900 border-0 text-white shadow-xl relative overflow-hidden">
        {/* Subtle background glow */}
        <div className="absolute -right-10 -bottom-10 w-72 h-72 rounded-full bg-white/10 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-md text-white">
                {profile.semester}
              </span>
              {profile.college && (
                <span className="text-xs text-primary-200 flex items-center gap-1">
                  <School size={13} />
                  <span>{profile.college}</span>
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {getGreeting(profile.name)}
            </h1>

          </div>

          {/* Quick Setup & Navigation Actions */}
          <div className="flex items-center gap-2.5 flex-wrap shrink-0">
            <button
              onClick={openSetupModal}
              className="px-3.5 py-2 rounded-xl bg-white/20 hover:bg-white/30 backdrop-blur-md text-white text-xs font-semibold flex items-center gap-1.5 transition-all hover:scale-105 active:scale-95 shadow-sm"
              title="Personalise academic setup"
            >
              <Sparkles size={14} className="text-amber-300" />
              <span>Personalise Setup</span>
            </button>

            <Link
              to="/appearance"
              className="px-3.5 py-2 rounded-xl bg-white/20 hover:bg-white/30 backdrop-blur-md text-white text-xs font-semibold flex items-center gap-1.5 transition-all hover:scale-105 active:scale-95 shadow-sm"
            >
              <Palette size={14} />
              <span>Theme Studio</span>
            </Link>

            <Link
              to="/documents"
              className="px-3.5 py-2 rounded-xl bg-white text-primary-800 hover:bg-primary-50 text-xs font-bold flex items-center gap-1.5 transition-all hover:scale-105 active:scale-95 shadow-md"
            >
              <FolderArchive size={14} />
              <span>Study Docs</span>
            </Link>
          </div>
        </div>
      </div>

      {/* ── 2. Academic Stats Row ──────────────────────────────────────────── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
        {[
          {
            label: 'Courses Enrolled',
            value: subjects.length,
            sub: `${profile.semester}`,
            icon: BookOpen,
            color: 'text-primary-600 dark:text-primary-400',
            bg: 'bg-primary-50 dark:bg-primary-900/30',
            link: '/subjects',
          },
          {
            label: 'Pending Tasks',
            value: pendingAssignments.length,
            sub: `${pendingAssignments.filter(a => a.priority === 'High').length} High Priority`,
            icon: CheckSquare,
            color: 'text-amber-600 dark:text-amber-400',
            bg: 'bg-amber-50 dark:bg-amber-900/30',
            link: '/assignments',
          },
          {
            label: 'Next Examination',
            value: daysToNextExam !== null ? `${daysToNextExam}d` : 'None',
            sub: nextExam ? format(new Date(nextExam.date), 'MMM d') : 'No upcoming exam',
            icon: CalendarDays,
            color: daysToNextExam !== null && daysToNextExam <= 3 ? 'text-red-600' : 'text-cyan-600 dark:text-cyan-400',
            bg: 'bg-cyan-50 dark:bg-cyan-900/30',
            link: '/exams',
          },
        ].map(({ label, value, sub, icon: Icon, color, bg, link }) => (
          <Link
            key={label}
            to={link}
            className="card p-4 clickable-card border border-gray-200/90 dark:border-gray-700/80 hover:border-primary-500/60 dark:hover:border-primary-500/60 group flex flex-col justify-between"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-gray-600 dark:text-gray-300">{label}</span>
              <div className={`w-8 h-8 rounded-xl ${bg} border border-black/5 dark:border-white/5 flex items-center justify-center shrink-0`}>
                <Icon size={16} className={color} />
              </div>
            </div>
            <div>
              <p className="text-2xl font-black text-gray-900 dark:text-white leading-none">{value}</p>
              <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-1.5 truncate font-medium">{sub}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* ── 3. Quick Action Bar ────────────────────────────────────────────── */}
      <div className="card p-3.5 flex items-center gap-2.5 overflow-x-auto text-xs border border-gray-200/80 dark:border-gray-700/80 shadow-xs">
        <span className="text-gray-500 dark:text-gray-400 font-bold px-2 shrink-0 uppercase tracking-wider text-[11px]">
          Quick Actions
        </span>
        <Link
          to="/assignments"
          className="px-3.5 py-2 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-semibold flex items-center gap-1.5 shrink-0 transition-all shadow-xs hover:shadow"
        >
          <Plus size={14} />
          <span>New Assignment</span>
        </Link>
        <Link
          to="/pomodoro"
          className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-semibold flex items-center gap-1.5 shrink-0 transition-all shadow-xs hover:shadow"
        >
          <Timer size={14} />
          <span>Focus Timer</span>
        </Link>
        <Link
          to="/documents"
          className="px-3.5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white font-semibold flex items-center gap-1.5 shrink-0 transition-all shadow-xs hover:shadow"
        >
          <FolderArchive size={14} />
          <span>Study Materials</span>
        </Link>
        <Link
          to="/timetable"
          className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold flex items-center gap-1.5 shrink-0 transition-all shadow-xs hover:shadow"
        >
          <CalendarDays size={14} />
          <span>Timetable Grid</span>
        </Link>
      </div>

      {/* ── 4. Main Working Section: Today's Schedule & Study Desk ─────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Today's Schedule (2 Columns) */}
        <div className="lg:col-span-2 card p-5 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-gray-100 dark:border-gray-800">
            <div>
              <div className="flex items-center gap-2">
                <Clock size={18} className="text-primary-600 dark:text-primary-400" />
                <h3 className="font-bold text-base text-gray-900 dark:text-white">Today's Class Schedule</h3>
              </div>
            </div>
            <Link
              to="/timetable"
              className="text-xs font-semibold text-primary-600 dark:text-primary-400 hover:underline flex items-center gap-1"
            >
              <span>Weekly Timetable</span>
              <ArrowRight size={13} />
            </Link>
          </div>

          {todaySlots.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <Clock size={36} className="text-gray-300 mx-auto opacity-70" />
              <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">No classes scheduled for today! 🎉</p>
              <Link to="/pomodoro" className="btn-secondary text-xs inline-flex items-center gap-1.5 mt-2">
                <Timer size={14} /> Start Study Session
              </Link>
            </div>
          ) : (
            <div className="space-y-2.5">
              {todaySlots.map((slot) => {
                const sub = getSubject(slot.subjectId)
                const now = new Date()
                const [sh, sm] = slot.startTime.split(':').map(Number)
                const [eh, em] = slot.endTime.split(':').map(Number)
                const start = new Date()
                start.setHours(sh, sm, 0)
                const end = new Date()
                end.setHours(eh, em, 0)
                const isCurrent = now >= start && now <= end

                return (
                  <div
                    key={slot.id}
                    className={`flex items-center gap-3.5 p-3.5 rounded-2xl transition-all ${
                      isCurrent
                        ? 'bg-primary-50 dark:bg-primary-900/30 border-2 border-primary-500 shadow-xs'
                        : 'bg-gray-50/80 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700/80 hover:border-gray-300 dark:hover:border-gray-600 hover:bg-gray-100/70 dark:hover:bg-gray-800 shadow-2xs'
                    }`}
                  >
                    <div
                      className="w-1.5 h-12 rounded-full shrink-0"
                      style={{ backgroundColor: sub?.color || '#888' }}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-bold text-gray-900 dark:text-white truncate">
                          {sub?.name || 'Unknown Course'}
                        </p>
                        {isCurrent && (
                          <span className="text-[10px] font-extrabold uppercase tracking-wider bg-primary-600 text-white px-2 py-0.5 rounded-full animate-pulse shrink-0">
                            Happening Now
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                        {slot.room} · {sub?.code} · {sub?.professor || 'Faculty'}
                      </p>
                    </div>

                    <div className="text-right shrink-0">
                      <span className={`text-xs px-2.5 py-1 rounded-lg font-semibold block ${typeColors[slot.type] || typeColors['Lecture']}`}>
                        {slot.type}
                      </span>
                      <span className="text-[11px] text-gray-400 font-mono mt-1 block">
                        {slot.startTime} – {slot.endTime}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Study Desk Photo Frames Widget (1 Column) */}
        <div className="lg:col-span-1">
          <PhotoFramesWidget />
        </div>
      </div>

      {/* ── 5. Deadlines ─────────────────────────────────────────────────── */}
      <div className="card p-5 space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-2">
            <CheckSquare size={18} className="text-amber-500" />
            <h3 className="font-bold text-base text-gray-900 dark:text-white">Upcoming Deadlines</h3>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300">
              {pendingAssignments.length}
            </span>
          </div>
          <Link
            to="/assignments"
            className="text-xs font-semibold text-primary-600 dark:text-primary-400 hover:underline flex items-center gap-1"
          >
            <span>View All Tasks</span>
            <ArrowRight size={13} />
          </Link>
        </div>

        {upcomingDeadlines.length === 0 ? (
          <div className="py-8 text-center space-y-1.5">
            <CheckCircle2 size={32} className="text-emerald-500 mx-auto opacity-80" />
            <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">All caught up! Zero pending tasks.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {upcomingDeadlines.map((a) => {
              const sub = getSubject(a.subjectId)
              const variant = getDeadlineColor(a.dueDate, a.status)
              return (
                <div
                  key={a.id}
                  className={`flex items-start gap-3 p-3.5 rounded-2xl border transition-colors ${
                    variant === 'danger'
                      ? 'bg-red-50/50 dark:bg-red-900/10 border-red-200 dark:border-red-800'
                      : variant === 'warning'
                      ? 'bg-amber-50/50 dark:bg-amber-900/10 border-amber-200 dark:border-amber-800'
                      : 'bg-gray-50/70 dark:bg-gray-800/40 border-gray-100 dark:border-gray-800'
                  }`}
                >
                  <div
                    className="w-2.5 h-2.5 rounded-full mt-1.5 shrink-0"
                    style={{ backgroundColor: sub?.color || '#888' }}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                      {a.title}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 truncate">
                      {sub?.name || 'General Course'}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <Badge variant={variant}>{formatDueDate(a.dueDate)}</Badge>
                    <Badge variant={getPriorityVariant(a.priority)}>{a.priority}</Badge>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}