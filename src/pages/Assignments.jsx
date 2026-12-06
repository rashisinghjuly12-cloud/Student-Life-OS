import { useMemo, useState } from 'react'
import {
  Plus, Trash2, Filter, AlertCircle, Clock, CheckCircle2,
  ArrowRightLeft, Edit2, Calendar, Check
} from 'lucide-react'
import { format, isPast, isToday, isTomorrow, parseISO } from 'date-fns'
import toast from 'react-hot-toast'
import useStore from '../store/useStore'
import Modal from '../components/ui/Modal'
import Badge from '../components/ui/Badge'

const SECTIONS = [
  {
    id: 'Todo',
    title: 'Pending',
    subtitle: 'Not started yet',
    icon: Clock,
    panel: 'bg-amber-50/80 dark:bg-amber-950/20',
    border: 'border-amber-300 dark:border-amber-800',
    heading: 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200',
    button: 'bg-amber-100 text-amber-800 hover:bg-amber-200 dark:bg-amber-900/50 dark:text-amber-200',
    dot: 'bg-amber-500',
  },
  {
    id: 'InProgress',
    title: 'In Progress',
    subtitle: 'Currently working on',
    icon: AlertCircle,
    panel: 'bg-violet-50/80 dark:bg-violet-950/20',
    border: 'border-violet-300 dark:border-violet-800',
    heading: 'bg-violet-100 text-violet-800 dark:bg-violet-900/50 dark:text-violet-200',
    button: 'bg-violet-100 text-violet-800 hover:bg-violet-200 dark:bg-violet-900/50 dark:text-violet-200',
    dot: 'bg-violet-500',
  },
  {
    id: 'Done',
    title: 'Completed',
    subtitle: 'Finished assignments',
    icon: CheckCircle2,
    panel: 'bg-emerald-50/80 dark:bg-emerald-950/20',
    border: 'border-emerald-300 dark:border-emerald-800',
    heading: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200',
    button: 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200 dark:bg-emerald-900/50 dark:text-emerald-200',
    dot: 'bg-emerald-500',
  },
]

const emptyForm = {
  title: '',
  description: '',
  subjectId: '',
  dueDate: '',
  priority: 'Medium',
  status: 'Todo',
}

function safeDate(value) {
  if (!value) return null
  const date = typeof value === 'string' ? parseISO(value) : new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

export default function Assignments() {
  const {
    subjects = [],
    assignments = [],
    addAssignment,
    updateAssignment,
    deleteAssignment,
    moveAssignment,
  } = useStore()

  const [formOpen, setFormOpen] = useState(false)
  const [detailsAssignment, setDetailsAssignment] = useState(null)
  const [editAssignment, setEditAssignment] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [filterSubject, setFilterSubject] = useState('')
  const [filterPriority, setFilterPriority] = useState('')

  const filtered = useMemo(() => assignments.filter((assignment) => {
    if (filterSubject && assignment.subjectId !== filterSubject) return false
    if (filterPriority && assignment.priority !== filterPriority) return false
    return true
  }), [assignments, filterSubject, filterPriority])

  const groupedData = useMemo(() => {
    const grouped = { Todo: [], InProgress: [], Done: [] }
    filtered.forEach((assignment) => {
      const status = grouped[assignment.status] ? assignment.status : 'Todo'
      grouped[status].push(assignment)
    })
    const priorityOrder = { High: 0, Medium: 1, Low: 2 }
    Object.values(grouped).forEach((items) => items.sort((a, b) => {
      return (priorityOrder[a.priority] ?? 1) - (priorityOrder[b.priority] ?? 1)
        || (safeDate(a.dueDate)?.getTime() ?? 0) - (safeDate(b.dueDate)?.getTime() ?? 0)
    }))
    return grouped
  }, [filtered])

  function openAdd(defaultStatus = 'Todo') {
    setEditAssignment(null)
    setForm({
      ...emptyForm,
      subjectId: subjects[0]?.id || '',
      status: defaultStatus,
      dueDate: format(new Date(Date.now() + 7 * 86400000), 'yyyy-MM-dd'),
    })
    setFormOpen(true)
  }

  function openEdit(assignment) {
    setEditAssignment(assignment)
    setForm({
      title: assignment.title || '',
      description: assignment.description || '',
      subjectId: assignment.subjectId || '',
      dueDate: assignment.dueDate || '',
      priority: assignment.priority || 'Medium',
      status: assignment.status || 'Todo',
    })
    setFormOpen(true)
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (!form.title.trim() || !form.dueDate) {
      toast.error('Please enter an assignment title and due date.')
      return
    }
    if (editAssignment) {
      updateAssignment(editAssignment.id, { ...form, title: form.title.trim() })
      setDetailsAssignment((current) => current?.id === editAssignment.id
        ? { ...current, ...form, title: form.title.trim() }
        : current)
      toast.success('Assignment updated!')
    } else {
      addAssignment({ ...form, title: form.title.trim() })
      toast.success('Assignment added!')
    }
    setFormOpen(false)
  }

  function handleStatusChange(assignment, newStatus) {
    if (assignment.status === newStatus) return
    moveAssignment(assignment.id, newStatus)
    setDetailsAssignment((current) => current?.id === assignment.id
      ? { ...current, status: newStatus }
      : current)
    const section = SECTIONS.find((item) => item.id === newStatus)
    toast.success(newStatus === 'Done' ? 'Assignment marked as completed!' : `Moved to ${section?.title || newStatus}`)
  }

  function handleDelete(assignment) {
    deleteAssignment(assignment.id)
    setDetailsAssignment(null)
    toast.success('Assignment deleted.')
  }

  function deadlineLabel(value, status) {
    if (!value) return 'No due date'
    const date = safeDate(value)
    if (!date) return `Due ${value}`
    if (status !== 'Done' && isPast(date) && !isToday(date)) return 'Overdue'
    if (isToday(date)) return 'Due today'
    if (isTomorrow(date)) return 'Due tomorrow'
    return `Due ${format(date, 'MMM d, yyyy')}`
  }

  function deadlineVariant(value, status) {
    if (status === 'Done') return 'success'
    const date = safeDate(value)
    if (date && isPast(date) && !isToday(date)) return 'danger'
    if (date && (isToday(date) || isTomorrow(date))) return 'warning'
    return 'default'
  }

  function priorityVariant(priority) {
    if (priority === 'High') return 'danger'
    if (priority === 'Low') return 'success'
    return 'warning'
  }

  const currentDetails = detailsAssignment
    ? assignments.find((item) => item.id === detailsAssignment.id) || detailsAssignment
    : null
  const detailSubject = currentDetails
    ? subjects.find((subject) => subject.id === currentDetails.subjectId)
    : null

  return (
    <div className="page-container mx-auto max-w-7xl space-y-6 pb-20 md:pb-12">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="page-title text-2xl font-extrabold tracking-tight sm:text-3xl">Assignments</h1>
          <p className="page-subtitle mt-1 text-sm text-gray-500 dark:text-gray-400">
            Keep track of coursework, deadlines, and submissions.
          </p>
        </div>
        <button onClick={() => openAdd('Todo')} className="btn-primary flex items-center gap-2 self-start shadow-sm sm:self-auto">
          <Plus size={17} /> Add Assignment
        </button>
      </div>

      <div className="card flex flex-wrap items-center gap-3 p-3.5">
        <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gray-400">
          <Filter size={14} /><span>Filter:</span>
        </div>
        <select
          aria-label="Filter by subject"
          className="input-field w-auto min-w-[160px] py-2 text-sm"
          value={filterSubject}
          onChange={(event) => setFilterSubject(event.target.value)}
        >
          <option value="">All Subjects</option>
          {subjects.map((subject) => <option key={subject.id} value={subject.id}>{subject.name}</option>)}
        </select>
        <select
          aria-label="Filter by priority"
          className="input-field w-auto min-w-[145px] py-2 text-sm"
          value={filterPriority}
          onChange={(event) => setFilterPriority(event.target.value)}
        >
          <option value="">All Priorities</option>
          <option value="High">High Priority</option>
          <option value="Medium">Medium Priority</option>
          <option value="Low">Low Priority</option>
        </select>
        {(filterSubject || filterPriority) && (
          <button
            onClick={() => { setFilterSubject(''); setFilterPriority('') }}
            className="ml-auto text-xs font-semibold text-primary-600 hover:underline dark:text-primary-400"
          >
            Clear filters
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 items-start gap-5 md:grid-cols-3">
        {SECTIONS.map((section) => {
          const SectionIcon = section.icon
          const items = groupedData[section.id] || []
          return (
            <section
              key={section.id}
              className={`min-w-0 overflow-hidden rounded-2xl border ${section.border} ${section.panel} shadow-sm`}
            >
              <div className={`flex items-center justify-between gap-3 border-b ${section.border} px-4 py-4`}>
                <div className="flex min-w-0 items-center gap-3">
                  <div className={`rounded-xl p-2.5 ${section.heading}`}>
                    <SectionIcon size={19} />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-base font-extrabold text-gray-900 dark:text-white">{section.title}</h2>
                    <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">{section.subtitle}</p>
                  </div>
                </div>
                <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${section.heading}`}>{items.length}</span>
              </div>

              <div className="space-y-3 p-3 sm:p-4">
                {items.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-gray-300/80 px-3 py-8 text-center dark:border-gray-700">
                    <SectionIcon size={23} className="mx-auto mb-2 text-gray-400" />
                    <p className="text-sm font-semibold text-gray-500 dark:text-gray-400">No assignments here</p>
                  </div>
                ) : items.map((assignment) => {
                  const subject = subjects.find((item) => item.id === assignment.subjectId)
                  const isDone = assignment.status === 'Done'
                  return (
                    <article
                      key={assignment.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => setDetailsAssignment(assignment)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault()
                          setDetailsAssignment(assignment)
                        }
                      }}
                      className="group cursor-pointer rounded-xl border border-gray-200 bg-white p-3.5 shadow-sm transition hover:-translate-y-0.5 hover:border-gray-300 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 dark:border-gray-700 dark:bg-gray-900/80 dark:hover:border-gray-600"
                      aria-label={`Open assignment: ${assignment.title}`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`mt-0.5 h-2.5 w-2.5 shrink-0 rounded-full ${section.dot}`} />
                        <div className="min-w-0 flex-1">
                          <h3 className="break-words text-sm font-bold leading-5 text-gray-900 dark:text-gray-100">
                            {assignment.title || 'Untitled assignment'}
                          </h3>
                          <p className="mt-1.5 flex items-start gap-1.5 text-xs leading-5 text-gray-500 dark:text-gray-400">
                            {subject && <span className="mt-1 h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: subject.color || '#9ca3af' }} />}
                            <span className="break-words">{subject?.name || 'No subject selected'}</span>
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation()
                            handleStatusChange(assignment, isDone ? 'Todo' : 'Done')
                          }}
                          onKeyDown={(event) => event.stopPropagation()}
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
                            isDone
                              ? 'border-emerald-500 bg-emerald-500 text-white hover:bg-emerald-600'
                              : 'border-gray-300 bg-white text-transparent hover:border-emerald-500 hover:bg-emerald-50 hover:text-emerald-600 dark:border-gray-600 dark:bg-gray-800 dark:hover:bg-emerald-950'
                          }`}
                          title={isDone ? 'Mark as pending' : 'Mark as completed'}
                          aria-label={isDone ? `Mark ${assignment.title} as pending` : `Mark ${assignment.title} as completed`}
                        >
                          <Check size={17} strokeWidth={3} />
                        </button>
                      </div>
                      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-gray-100 pt-2.5 dark:border-gray-800">
                        <span className="text-xs text-gray-500 dark:text-gray-400">{deadlineLabel(assignment.dueDate, assignment.status)}</span>
                        <span className="ml-auto"><Badge variant={priorityVariant(assignment.priority)}>{assignment.priority || 'Medium'}</Badge></span>
                      </div>
                    </article>
                  )
                })}
                <button
                  type="button"
                  onClick={() => openAdd(section.id)}
                  className={`flex w-full items-center justify-center gap-2 rounded-xl border border-dashed px-3 py-2.5 text-sm font-semibold transition ${section.button} border-current/20`}
                >
                  <Plus size={15} /> Add to {section.title}
                </button>
              </div>
            </section>
          )
        })}
      </div>

      <Modal
        isOpen={Boolean(currentDetails)}
        onClose={() => setDetailsAssignment(null)}
        title="Assignment Details"
      >
        {currentDetails && (
          <div className="space-y-5">
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-gray-400">Assignment title</p>
              <h2 className="break-words text-xl font-extrabold text-gray-900 dark:text-white">{currentDetails.title}</h2>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-gray-50 p-3.5 dark:bg-gray-800/70">
                <p className="mb-1 text-xs text-gray-500 dark:text-gray-400">Subject</p>
                <p className="break-words text-sm font-semibold text-gray-900 dark:text-white">{detailSubject?.name || 'No subject selected'}</p>
                {detailSubject?.code && <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{detailSubject.code}</p>}
              </div>
              <div className="rounded-xl bg-gray-50 p-3.5 dark:bg-gray-800/70">
                <p className="mb-1 text-xs text-gray-500 dark:text-gray-400">Due date</p>
                <p className="text-sm font-semibold text-gray-900 dark:text-white">
                  {safeDate(currentDetails.dueDate) ? format(safeDate(currentDetails.dueDate), 'EEEE, MMM d, yyyy') : 'Not set'}
                </p>
                <div className="mt-1"><Badge variant={deadlineVariant(currentDetails.dueDate, currentDetails.status)}>{deadlineLabel(currentDetails.dueDate, currentDetails.status)}</Badge></div>
              </div>
              <div className="rounded-xl bg-gray-50 p-3.5 dark:bg-gray-800/70">
                <p className="mb-1 text-xs text-gray-500 dark:text-gray-400">Priority</p>
                <Badge variant={priorityVariant(currentDetails.priority)}>{currentDetails.priority || 'Medium'}</Badge>
              </div>
              <div className="rounded-xl bg-gray-50 p-3.5 dark:bg-gray-800/70">
                <p className="mb-1 text-xs text-gray-500 dark:text-gray-400">Status</p>
                <p className="text-sm font-semibold text-gray-900 dark:text-white">{SECTIONS.find((section) => section.id === currentDetails.status)?.title || 'Pending'}</p>
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-gray-400">Notes & instructions</p>
              <div className="min-h-20 whitespace-pre-wrap break-words rounded-xl border border-gray-200 bg-white p-4 text-sm leading-6 text-gray-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300">
                {currentDetails.description?.trim() || 'No notes or instructions have been added yet.'}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-200 pt-4 dark:border-gray-700">
              <button
                type="button"
                onClick={() => openEdit(currentDetails)}
                className="btn-secondary flex items-center gap-2"
              >
                <Edit2 size={15} /> Edit
              </button>
              <div className="flex flex-wrap gap-2">
                {SECTIONS.filter((section) => section.id !== currentDetails.status).map((section) => (
                  <button
                    key={section.id}
                    type="button"
                    onClick={() => handleStatusChange(currentDetails, section.id)}
                    className="btn-secondary flex items-center gap-1.5"
                  >
                    <ArrowRightLeft size={14} /> {section.title}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => handleDelete(currentDetails)}
                  className="flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 dark:border-red-900 dark:hover:bg-red-950/40"
                >
                  <Trash2 size={15} /> Delete
                </button>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editAssignment ? 'Edit Assignment' : 'Add Assignment'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label" htmlFor="assignment-title">Assignment title</label>
            <input
              id="assignment-title"
              className="input-field"
              placeholder="e.g. Matrix Operations Worksheet"
              value={form.title}
              onChange={(event) => setForm({ ...form, title: event.target.value })}
              required
              autoFocus
            />
          </div>

          <div>
            <label className="label" htmlFor="assignment-subject">Subject</label>
            <select
              id="assignment-subject"
              className="input-field"
              value={form.subjectId}
              onChange={(event) => setForm({ ...form, subjectId: event.target.value })}
            >
              <option value="">No subject selected</option>
              {subjects.map((subject) => (
                <option key={subject.id} value={subject.id}>{subject.name}{subject.code ? ` (${subject.code})` : ''}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="assignment-due-date">Due date</label>
              <input
                id="assignment-due-date"
                type="date"
                className="input-field"
                value={form.dueDate}
                onChange={(event) => setForm({ ...form, dueDate: event.target.value })}
                required
              />
            </div>
            <div>
              <label className="label" htmlFor="assignment-priority">Priority</label>
              <select
                id="assignment-priority"
                className="input-field"
                value={form.priority}
                onChange={(event) => setForm({ ...form, priority: event.target.value })}
              >
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
          </div>

          <div>
            <label className="label" htmlFor="assignment-status">Status</label>
            <select
              id="assignment-status"
              className="input-field"
              value={form.status}
              onChange={(event) => setForm({ ...form, status: event.target.value })}
            >
              <option value="Todo">Pending</option>
              <option value="InProgress">In Progress</option>
              <option value="Done">Completed</option>
            </select>
          </div>

          <div>
            <label className="label" htmlFor="assignment-description">Notes & instructions (optional)</label>
            <textarea
              id="assignment-description"
              className="input-field h-28 resize-y"
              placeholder="Write requirements, page limits, submission instructions, or your own notes..."
              value={form.description}
              onChange={(event) => setForm({ ...form, description: event.target.value })}
            />
          </div>

          <div className="flex justify-end gap-2 border-t border-gray-200 pt-3 dark:border-gray-700">
            <button type="button" onClick={() => setFormOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">{editAssignment ? 'Save Changes' : 'Add Assignment'}</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
