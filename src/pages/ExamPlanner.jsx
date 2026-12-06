import { useState, useMemo } from 'react'
import {
  Plus, Edit3, Trash2, BookOpen, Clock, MapPin, Calendar,
  GraduationCap, FileText, Timer, CheckCircle2, AlertCircle,
} from 'lucide-react'
import { format, differenceInCalendarDays, isBefore, startOfDay } from 'date-fns'
import toast from 'react-hot-toast'
import useStore from '../store/useStore'
import Modal from '../components/ui/Modal'

const examTypes = ['Mid-term', 'End-term', 'Quiz', 'Practical', 'Assignment']
const emptyForm = { subjectId: '', date: '', endDate: '', time: '09:00', venue: '', type: 'Mid-term' }

function localDateString(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function parseLocalDate(date) {
  if (!date) return null
  const parsed = new Date(`${date}T00:00:00`)
  return Number.isNaN(parsed.getTime()) ? null : parsed
}

function formatExamDate(date) {
  const parsed = parseLocalDate(date)
  return parsed ? format(parsed, 'EEE, d MMM yyyy') : 'Not set'
}

function daysUntil(date) {
  const parsed = parseLocalDate(date)
  return parsed ? differenceInCalendarDays(parsed, startOfDay(new Date())) : null
}

function getCountdown(date, endDate) {
  const days = daysUntil(date)
  const endDays = daysUntil(endDate || date)
  if (endDays !== null && endDays < 0) return { label: 'Completed', className: 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-200' }
  if (days === null) return { label: 'Date not set', className: 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-200' }
  if (days < 0) return { label: 'In progress', className: 'bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-200' }
  if (days === 0) return { label: 'Starts today!', className: 'bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-200' }
  if (days <= 3) return { label: days === 1 ? '1 day left' : `${days} days left`, className: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-200' }
  return { label: `${days} days left`, className: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-200' }
}

export default function ExamPlanner() {
  const { subjects = [], exams = [], addExam, updateExam, deleteExam, syllabi = {} } = useStore()
  const [modalOpen, setModalOpen] = useState(false)
  const [editExam, setEditExam] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [detailsExam, setDetailsExam] = useState(null)
  const [detailsType, setDetailsType] = useState(null)

  const getSubject = (id) => subjects.find((subject) => subject.id === id)

  const { upcoming, past } = useMemo(() => {
    const today = startOfDay(new Date())
    const upcomingExams = []
    const pastExams = []
    exams.forEach((exam) => {
      const end = parseLocalDate(exam.endDate || exam.date)
      if (end && isBefore(end, today)) pastExams.push(exam)
      else upcomingExams.push(exam)
    })
    upcomingExams.sort((a, b) => (parseLocalDate(a.date)?.getTime() ?? Infinity) - (parseLocalDate(b.date)?.getTime() ?? Infinity))
    pastExams.sort((a, b) => (parseLocalDate(b.date)?.getTime() ?? 0) - (parseLocalDate(a.date)?.getTime() ?? 0))
    return { upcoming: upcomingExams, past: pastExams }
  }, [exams])

  const nextExam = upcoming[0]
  const nextDays = nextExam ? daysUntil(nextExam.date) : null
  const panicMode = nextDays !== null && nextDays >= 0 && nextDays <= 3

  function openAdd() {
    const start = localDateString(new Date(Date.now() + 14 * 86400000))
    setEditExam(null)
    setForm({ ...emptyForm, subjectId: subjects[0]?.id || '', date: start, endDate: start })
    setModalOpen(true)
  }

  function openEdit(exam) {
    setEditExam(exam)
    setForm({
      subjectId: exam.subjectId || '', date: exam.date || '',
      endDate: exam.endDate || exam.date || '', time: exam.time || '09:00',
      venue: exam.venue || '', type: exam.type || 'Mid-term',
    })
    setModalOpen(true)
  }

  function closeForm() {
    setModalOpen(false)
    setEditExam(null)
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (!form.subjectId || !form.date || !form.venue.trim()) {
      toast.error('Please fill in the subject, starting date and venue.')
      return
    }
    if (form.endDate && form.endDate < form.date) {
      toast.error('The ending date cannot be before the starting date.')
      return
    }
    const examData = { ...form, endDate: form.endDate || form.date }
    if (editExam) {
      updateExam(editExam.id, examData)
      toast.success('Exam updated!')
    } else {
      addExam(examData)
      toast.success('Exam added!')
    }
    closeForm()
  }

  function handleDelete(id) {
    if (!window.confirm('Are you sure you want to delete this exam?')) return
    deleteExam(id)
    if (detailsExam?.id === id) { setDetailsExam(null); setDetailsType(null) }
    if (editExam?.id === id) closeForm()
    toast.success('Exam removed!')
  }

  function getStudyPlan(exam) {
    const topics = syllabi?.[exam.subjectId] || []
    const remaining = topics.filter((topic) => !topic.done).length
    const total = topics.length
    const days = daysUntil(exam.date)
    if (days === null || days <= 0 || remaining === 0 || total === 0) return null
    return { remaining, total, done: total - remaining, perDay: Math.ceil(remaining / days), days, pct: Math.round(((total - remaining) / total) * 100) }
  }

  function openDetails(exam, type) {
    setDetailsExam(exam)
    setDetailsType(type)
  }

  const currentSubject = detailsExam ? getSubject(detailsExam.subjectId) : null
  const currentSyllabus = detailsExam ? (syllabi?.[detailsExam.subjectId] || []) : []

  return (
    <div className="page-container space-y-7 pb-20 md:pb-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300"><GraduationCap size={24} /></div>
            <h1 className="page-title">Exam Planner</h1>
          </div>
          <p className="page-subtitle">All your exam dates, countdowns and study essentials in one place.</p>
        </div>
        <button onClick={openAdd} className="btn-primary flex items-center justify-center gap-2"><Plus size={17} />Add Exam</button>
      </header>

      {nextExam ? (
        <section className={`relative overflow-hidden rounded-3xl p-5 text-white shadow-lg sm:p-7 ${panicMode ? 'bg-gradient-to-br from-rose-600 via-rose-600 to-orange-600' : 'bg-gradient-to-br from-indigo-700 via-indigo-700 to-violet-800'}`}>
          <div className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full bg-white/5" />
          <div className="pointer-events-none absolute -bottom-20 right-1/3 h-48 w-48 rounded-full bg-white/5" />
          <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="min-w-0">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-white/90">
                {panicMode ? <AlertCircle size={15} /> : <Calendar size={15} />}{panicMode ? 'Exam coming up soon' : 'Next upcoming exam'}
              </div>
              <h2 className="text-2xl font-extrabold leading-tight sm:text-3xl">{getSubject(nextExam.subjectId)?.name || 'Exam name not set'}</h2>
              <p className="mt-1 text-sm font-medium text-white/75">{nextExam.type || 'Examination'}</p>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="flex items-start gap-2.5"><Calendar size={17} className="mt-0.5 shrink-0 text-white/75" /><div><p className="text-xs text-white/65">Starting date</p><p className="mt-0.5 text-sm font-semibold">{formatExamDate(nextExam.date)}</p></div></div>
                <div className="flex items-start gap-2.5"><Calendar size={17} className="mt-0.5 shrink-0 text-white/75" /><div><p className="text-xs text-white/65">Ending date / deadline</p><p className="mt-0.5 text-sm font-semibold">{formatExamDate(nextExam.endDate || nextExam.date)}</p></div></div>
                <div className="flex items-start gap-2.5"><Clock size={17} className="mt-0.5 shrink-0 text-white/75" /><div><p className="text-xs text-white/65">Time</p><p className="mt-0.5 text-sm font-semibold">{nextExam.time || 'Not set'}</p></div></div>
                <div className="flex items-start gap-2.5"><MapPin size={17} className="mt-0.5 shrink-0 text-white/75" /><div><p className="text-xs text-white/65">Venue</p><p className="mt-0.5 text-sm font-semibold">{nextExam.venue || 'Not set'}</p></div></div>
              </div>
            </div>
            <div className="shrink-0 rounded-2xl border border-white/20 bg-white/10 p-5 text-center backdrop-blur-sm md:min-w-40">
              <Timer size={23} className="mx-auto mb-2 text-white/80" />
              <p className="text-4xl font-extrabold">{Math.max(0, nextDays ?? 0)}</p>
              <p className="mt-1 text-sm font-semibold text-white/80">{nextDays === 0 ? 'Starts today' : nextDays === 1 ? 'Day left' : 'Days left'}</p>
              <button onClick={() => openDetails(nextExam, 'timetable')} className="mt-4 w-full rounded-xl bg-white px-3 py-2.5 text-sm font-bold text-indigo-700 transition hover:bg-indigo-50">View details</button>
            </div>
          </div>
        </section>
      ) : (
        <section className="rounded-3xl border border-dashed border-indigo-200 bg-gradient-to-br from-indigo-50 to-violet-50 p-8 text-center dark:border-gray-700 dark:from-gray-800 dark:to-gray-800">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-indigo-600 shadow-sm dark:bg-gray-700 dark:text-indigo-300"><Calendar size={28} /></div>
          <h2 className="text-lg font-extrabold text-slate-800 dark:text-white">No upcoming exams</h2>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-slate-500 dark:text-gray-400">Add your exams to keep important dates and study information organised.</p>
          <button onClick={openAdd} className="btn-primary mx-auto mt-5 flex items-center gap-2"><Plus size={16} />Add your first exam</button>
        </section>
      )}

      {upcoming.length > 0 && (
        <section>
          <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
            <div><h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Upcoming Exams</h2><p className="mt-1 text-sm text-slate-500 dark:text-gray-400">Your schedule, deadlines and quick access to study material.</p></div>
            <span className="mt-2 w-fit rounded-full bg-indigo-100 px-3 py-1 text-xs font-bold text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-200">{upcoming.length} {upcoming.length === 1 ? 'exam' : 'exams'}</span>
          </div>
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            {upcoming.map((exam) => {
              const subject = getSubject(exam.subjectId)
              const countdown = getCountdown(exam.date, exam.endDate)
              const days = daysUntil(exam.date)
              return (
                <article key={exam.id} className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-lg dark:border-gray-700 dark:bg-gray-800">
                  <div className="h-1.5 bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-400" />
                  <div className="p-5 sm:p-6">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-start gap-3">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl" style={{ backgroundColor: `${subject?.color || '#6366F1'}18`, color: subject?.color || '#6366F1' }}><GraduationCap size={24} /></div>
                        <div className="min-w-0"><h3 className="break-words text-lg font-extrabold leading-snug text-indigo-950 dark:text-white sm:text-xl">{subject?.name || 'Unknown subject'}</h3><p className="mt-1 text-sm font-medium text-slate-500 dark:text-gray-400">{exam.type || 'Examination'}</p></div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <button onClick={() => openEdit(exam)} title="Edit exam" aria-label="Edit exam" className="rounded-lg p-2 text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-700 dark:hover:bg-gray-700"><Edit3 size={16} /></button>
                        <button onClick={() => handleDelete(exam.id)} title="Delete exam" aria-label="Delete exam" className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-gray-700"><Trash2 size={16} /></button>
                      </div>
                    </div>
                    <div className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-indigo-100 bg-indigo-50/80 p-3 dark:border-indigo-900/60 dark:bg-indigo-900/20">
                      <div className="flex items-center gap-2.5"><div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-sm dark:bg-gray-800 dark:text-indigo-300"><Timer size={18} /></div><div><p className="text-xs font-medium text-slate-500 dark:text-gray-400">Countdown</p><p className="text-sm font-bold text-slate-800 dark:text-white">{days === null ? 'Add a date' : days < 0 ? 'Exam has started' : 'Time until exam'}</p></div></div>
                      <span className={`rounded-full px-3 py-1.5 text-xs font-extrabold ${countdown.className}`}>{countdown.label}</span>
                    </div>
                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="rounded-xl border border-slate-100 p-3.5 dark:border-gray-700"><div className="mb-2 flex items-center gap-2 text-slate-400"><Calendar size={15} /><span className="text-[11px] font-bold uppercase tracking-wider">Starting date</span></div><p className="text-sm font-bold text-slate-800 dark:text-gray-100">{formatExamDate(exam.date)}</p></div>
                      <div className="rounded-xl border border-slate-100 p-3.5 dark:border-gray-700"><div className="mb-2 flex items-center gap-2 text-slate-400"><Calendar size={15} /><span className="text-[11px] font-bold uppercase tracking-wider">Deadline / ending</span></div><p className="text-sm font-bold text-slate-800 dark:text-gray-100">{formatExamDate(exam.endDate || exam.date)}</p></div>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs font-medium text-slate-500 dark:text-gray-400"><span className="flex items-center gap-1.5"><Clock size={14} />{exam.time || 'Time not set'}</span><span className="flex items-center gap-1.5"><MapPin size={14} />{exam.venue || 'Venue not set'}</span></div>
                    <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <button onClick={() => openDetails(exam, 'timetable')} className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-3 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-700 active:scale-[0.98]"><Calendar size={17} />Exam Timetable</button>
                      <button onClick={() => openDetails(exam, 'syllabus')} className="flex items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-white px-3 py-3 text-sm font-bold text-indigo-700 transition hover:bg-indigo-50 active:scale-[0.98] dark:border-indigo-800 dark:bg-gray-800 dark:text-indigo-300 dark:hover:bg-gray-700"><BookOpen size={17} />View Syllabus</button>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        </section>
      )}

      {upcoming.some((exam) => getStudyPlan(exam)) && (
        <section>
          <div className="mb-4"><h2 className="flex items-center gap-2 text-xl font-extrabold text-slate-900 dark:text-white"><BookOpen size={20} className="text-indigo-600" />Study Plans</h2><p className="mt-1 text-sm text-slate-500 dark:text-gray-400">A simple guide to help you pace your remaining syllabus.</p></div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {upcoming.map((exam) => {
              const plan = getStudyPlan(exam)
              if (!plan) return null
              const subject = getSubject(exam.subjectId)
              return (
                <div key={exam.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                  <div className="mb-4 flex items-center justify-between gap-3"><div className="flex min-w-0 items-center gap-2"><span className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: subject?.color || '#6366F1' }} /><h3 className="truncate text-sm font-bold text-slate-800 dark:text-white">{subject?.name || 'Unknown subject'}</h3></div><span className="shrink-0 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-200">{plan.days} days left</span></div>
                  <div className="mb-3 flex items-center gap-3"><div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-gray-700"><div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500" style={{ width: `${plan.pct}%` }} /></div><span className="text-xs font-bold text-slate-500 dark:text-gray-400">{plan.done}/{plan.total}</span></div>
                  <p className="text-sm leading-relaxed text-slate-600 dark:text-gray-300">Cover <strong className="text-indigo-700 dark:text-indigo-300">{plan.perDay} topic{plan.perDay !== 1 ? 's' : ''} per day</strong> to finish the remaining {plan.remaining} topic{plan.remaining !== 1 ? 's' : ''}.</p>
                </div>
              )
            })}
          </div>
        </section>
      )}

      {past.length > 0 && (
        <section>
          <h2 className="mb-4 text-xl font-extrabold text-slate-700 dark:text-gray-200">Past Exams</h2>
          <div className="space-y-3">
            {past.map((exam) => {
              const subject = getSubject(exam.subjectId)
              return (
                <div key={exam.id} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-gray-700 dark:bg-gray-800/60">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300"><CheckCircle2 size={20} /></div>
                  <div className="min-w-0 flex-1"><p className="truncate text-sm font-bold text-slate-700 dark:text-gray-200">{subject?.name || 'Unknown subject'}</p><p className="mt-1 text-xs text-slate-500 dark:text-gray-400">{formatExamDate(exam.date)} · {exam.type}</p></div>
                  <span className="shrink-0 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-200">Completed</span>
                  <button onClick={() => handleDelete(exam.id)} title="Delete past exam" aria-label="Delete past exam" className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-gray-700"><Trash2 size={15} /></button>
                </div>
              )
            })}
          </div>
        </section>
      )}

      <Modal isOpen={modalOpen} onClose={closeForm} title={editExam ? 'Edit Exam' : 'Add New Exam'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div><label className="label">Subject</label><select className="input-field" value={form.subjectId} onChange={(event) => setForm({ ...form, subjectId: event.target.value })} required><option value="">Select subject</option>{subjects.map((subject) => <option key={subject.id} value={subject.id}>{subject.name}</option>)}</select></div>
          <div><label className="label">Exam type</label><select className="input-field" value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value })}>{examTypes.map((type) => <option key={type} value={type}>{type}</option>)}</select></div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div><label className="label">Starting date</label><input type="date" className="input-field" value={form.date} onChange={(event) => { const date = event.target.value; setForm({ ...form, date, endDate: form.endDate && form.endDate < date ? date : form.endDate }) }} required /></div>
            <div><label className="label">Ending date / deadline</label><input type="date" className="input-field" value={form.endDate} min={form.date || undefined} onChange={(event) => setForm({ ...form, endDate: event.target.value })} /></div>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div><label className="label">Time</label><input type="time" className="input-field" value={form.time} onChange={(event) => setForm({ ...form, time: event.target.value })} required /></div>
            <div><label className="label">Venue</label><input className="input-field" value={form.venue} onChange={(event) => setForm({ ...form, venue: event.target.value })} placeholder="e.g. Exam Hall A" required /></div>
          </div>
          <p className="rounded-xl bg-indigo-50 p-3 text-xs leading-relaxed text-indigo-800 dark:bg-indigo-900/20 dark:text-indigo-200">The countdown uses the starting date. If the ending date is left blank, the starting date is used as the deadline.</p>
          <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row dark:border-gray-700">
            <button type="button" onClick={closeForm} className="btn-secondary flex-1">Cancel</button>
            {editExam && <button type="button" onClick={() => handleDelete(editExam.id)} className="rounded-xl bg-rose-50 px-4 py-2 font-semibold text-rose-600 transition hover:bg-rose-100 dark:bg-rose-900/20 dark:text-rose-300">Delete</button>}
            <button type="submit" className="btn-primary flex-1">{editExam ? 'Save Changes' : 'Add Exam'}</button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={Boolean(detailsExam && detailsType)} onClose={() => { setDetailsExam(null); setDetailsType(null) }} title={detailsType === 'timetable' ? 'Exam Timetable' : 'Exam Syllabus'}>
        {detailsExam && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-gradient-to-br from-indigo-50 to-violet-50 p-4 dark:from-indigo-900/30 dark:to-violet-900/20">
              <p className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-300">{detailsExam.type || 'Examination'}</p>
              <h3 className="mt-1 text-lg font-extrabold text-indigo-950 dark:text-white">{currentSubject?.name || 'Unknown subject'}</h3>
              <p className="mt-1 text-sm text-slate-500 dark:text-gray-400">{formatExamDate(detailsExam.date)}</p>
            </div>

            {detailsType === 'timetable' && (
              <div>
                <h4 className="mb-3 flex items-center gap-2 font-bold text-slate-800 dark:text-gray-100"><Calendar size={17} className="text-indigo-600" />Saved exam details</h4>
                <div className="space-y-3">
                  {[
                    { icon: Calendar, label: 'Starting date', value: formatExamDate(detailsExam.date) },
                    { icon: Calendar, label: 'Ending date / deadline', value: formatExamDate(detailsExam.endDate || detailsExam.date) },
                    { icon: Clock, label: 'Time', value: detailsExam.time || 'Not added' },
                    { icon: MapPin, label: 'Venue', value: detailsExam.venue || 'Not added' },
                  ].map(({ icon: Icon, label, value }) => <div key={label} className="flex items-start gap-3 rounded-xl border border-slate-200 p-3 dark:border-gray-700"><Icon size={18} className="mt-0.5 text-indigo-600 dark:text-indigo-300" /><div><p className="text-xs text-slate-500 dark:text-gray-400">{label}</p><p className="mt-1 text-sm font-semibold text-slate-800 dark:text-gray-100">{value}</p></div></div>)}
                </div>
                <p className="mt-4 rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-500 dark:bg-gray-800 dark:text-gray-400">This view displays the details saved for this exam. A multi-subject timetable requires separate timetable entries.</p>
                <button onClick={() => { setDetailsExam(null); setDetailsType(null); openEdit(detailsExam) }} className="btn-primary mt-4 flex w-full items-center justify-center gap-2"><Edit3 size={16} />Edit exam details</button>
              </div>
            )}

            {detailsType === 'syllabus' && (
              <div>
                <h4 className="mb-3 flex items-center gap-2 font-bold text-slate-800 dark:text-gray-100"><BookOpen size={17} className="text-indigo-600" />Syllabus topics</h4>
                {currentSyllabus.length > 0 ? (
                  <div className="space-y-2">
                    {currentSyllabus.map((topic, index) => {
                      const topicName = typeof topic === 'string' ? topic : topic.title || topic.name || `Topic ${index + 1}`
                      return <div key={topic.id || `${topicName}-${index}`} className="flex items-start gap-3 rounded-xl border border-slate-200 p-3 dark:border-gray-700"><div className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${topic.done ? 'bg-emerald-100 text-emerald-700' : 'bg-indigo-100 text-indigo-700'}`}>{topic.done ? <CheckCircle2 size={15} /> : <span className="text-xs font-bold">{index + 1}</span>}</div><div className="min-w-0 flex-1"><p className={`text-sm font-semibold ${topic.done ? 'text-slate-400 line-through' : 'text-slate-800 dark:text-gray-100'}`}>{topicName}</p>{topic.done && <p className="mt-1 text-xs font-medium text-emerald-600">Completed</p>}</div></div>
                    })}
                    <div className="rounded-xl bg-indigo-50 p-3 dark:bg-indigo-900/20"><p className="text-sm font-bold text-indigo-800 dark:text-indigo-200">{currentSyllabus.filter((topic) => topic.done).length} of {currentSyllabus.length} topics completed</p></div>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-dashed border-slate-200 p-7 text-center dark:border-gray-700">
                    <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-300"><FileText size={24} /></div>
                    <h4 className="font-bold text-slate-800 dark:text-gray-100">No syllabus added yet</h4>
                    <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-gray-400">No syllabus topics are saved for this subject. Add them using your app's existing syllabus feature, then return here to view them.</p>
                  </div>
                )}
              </div>
            )}
            <button onClick={() => { setDetailsExam(null); setDetailsType(null) }} className="btn-secondary w-full">Close</button>
          </div>
        )}
      </Modal>
    </div>
  )
}
