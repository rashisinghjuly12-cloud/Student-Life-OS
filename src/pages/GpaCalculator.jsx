import { useState, useMemo } from 'react'
import { BarChart3, Plus, Trash2, TrendingUp, AlertCircle } from 'lucide-react'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import toast from 'react-hot-toast'
import useStore from '../store/useStore'
import Modal from '../components/ui/Modal'
import Badge from '../components/ui/Badge'
import EmptyState from '../components/ui/EmptyState'

const gradePoints = {
  'O': 10, 'A+': 9, 'A': 8, 'B+': 7, 'B': 6, 'C': 5, 'P': 4, 'F': 0,
}

const COLORS = ['#7c3aed', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#3b82f6', '#f97316']

function getGradeFromMarks(marks, max = 100) {
  const pct = (marks / max) * 100
  if (pct >= 90) return 'O'
  if (pct >= 80) return 'A+'
  if (pct >= 70) return 'A'
  if (pct >= 60) return 'B+'
  if (pct >= 50) return 'B'
  if (pct >= 45) return 'C'
  if (pct >= 40) return 'P'
  return 'F'
}

function getGradeVariant(grade) {
  if (grade === 'O' || grade === 'A+') return 'success'
  if (grade === 'A' || grade === 'B+') return 'primary'
  if (grade === 'B' || grade === 'C') return 'warning'
  if (grade === 'P') return 'default'
  return 'danger'
}

export default function GpaCalculator() {
  const { subjects, grades, addGrade, updateGrade, deleteGrade } = useStore()
  const [modalOpen, setModalOpen] = useState(false)
  const [editGrade, setEditGrade] = useState(null)
  const [whatIfMarks, setWhatIfMarks] = useState('')
  const [whatIfCredits, setWhatIfCredits] = useState('3')
  const [form, setForm] = useState({ subjectId: '', marks: '', maxMarks: '100', examType: 'Final' })

  const getSubject = (id) => subjects.find((s) => s.id === id)

  const sgpa = useMemo(() => {
    if (!grades.length) return null
    let totalPoints = 0
    let totalCredits = 0
    grades.forEach((g) => {
      const grade = getGradeFromMarks(Number(g.marks), Number(g.maxMarks))
      const gp = gradePoints[grade] ?? 0
      const credits = Number(g.credits) || (getSubject(g.subjectId)?.credits ?? 3)
      totalPoints += gp * credits
      totalCredits += credits
    })
    return totalCredits > 0 ? (totalPoints / totalCredits).toFixed(2) : null
  }, [grades, subjects])

  const gradeDistribution = useMemo(() => {
    const dist = {}
    grades.forEach((g) => {
      const grade = getGradeFromMarks(Number(g.marks), Number(g.maxMarks))
      dist[grade] = (dist[grade] || 0) + 1
    })
    return Object.entries(dist).map(([name, value]) => ({ name, value }))
  }, [grades])

  const whatIfSGPA = useMemo(() => {
    if (!whatIfMarks || !whatIfCredits) return null
    const grade = getGradeFromMarks(Number(whatIfMarks), 100)
    const gp = gradePoints[grade] ?? 0
    const newCredits = Number(whatIfCredits)
    let totalPoints = newCredits * gp
    let totalCredits = newCredits
    grades.forEach((g) => {
      const gr = getGradeFromMarks(Number(g.marks), Number(g.maxMarks))
      const gpoint = gradePoints[gr] ?? 0
      const c = Number(g.credits) || (getSubject(g.subjectId)?.credits ?? 3)
      totalPoints += gpoint * c
      totalCredits += c
    })
    return (totalPoints / totalCredits).toFixed(2)
  }, [whatIfMarks, whatIfCredits, grades, subjects])

  function openAdd() {
    setEditGrade(null)
    setForm({ subjectId: subjects[0]?.id || '', marks: '', maxMarks: '100', examType: 'Final' })
    setModalOpen(true)
  }

  function openEdit(g) {
    setEditGrade(g)
    setForm({ subjectId: g.subjectId, marks: g.marks, maxMarks: g.maxMarks, examType: g.examType })
    setModalOpen(true)
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!form.subjectId || !form.marks) { toast.error('Fill all fields'); return }
    const sub = getSubject(form.subjectId)
    const payload = { ...form, credits: sub?.credits ?? 3 }
    if (editGrade) {
      updateGrade(editGrade.id, payload)
      toast.success('Grade updated!')
    } else {
      addGrade(payload)
      toast.success('Grade added!')
    }
    setModalOpen(false)
  }

  const sgpaColor = sgpa >= 8.5 ? 'text-green-600' : sgpa >= 7 ? 'text-primary-600' : sgpa >= 6 ? 'text-amber-600' : 'text-red-600'

  return (
    <div className="page-container pb-20 md:pb-6">
      <div className="page-header">
        <div>
          <h1 className="page-title">GPA Calculator</h1>
          <p className="page-subtitle">Track your academic performance</p>
        </div>
        <button onClick={openAdd} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> Add Grade
        </button>
      </div>

      {/* SGPA Hero */}
      {sgpa && (
        <div className="card p-6 bg-gradient-to-br from-primary-600 to-primary-800 border-0 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-primary-200 text-sm font-medium mb-1">Current SGPA</p>
              <p className="text-6xl font-bold">{sgpa}</p>
              <p className="text-primary-200 text-sm mt-1">
                {sgpa >= 9 ? '🎉 Outstanding!' : sgpa >= 8 ? '🌟 Excellent!' : sgpa >= 7 ? '👍 Good' : sgpa >= 6 ? '💪 Average' : '⚠️ Needs improvement'}
              </p>
            </div>
            <TrendingUp size={64} className="text-primary-400 opacity-50" />
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Grades Table */}
        <div className="card p-5">
          <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-4">Subject Grades</h3>
          {grades.length === 0 ? (
            <EmptyState
              icon={BarChart3}
              title="No grades yet"
              description="Add your subject marks to calculate SGPA"
            />
          ) : (
            <div className="space-y-2">
              {grades.map((g) => {
                const sub = getSubject(g.subjectId)
                const grade = getGradeFromMarks(Number(g.marks), Number(g.maxMarks))
                const pct = Math.round((Number(g.marks) / Number(g.maxMarks)) * 100)
                return (
                  <div key={g.id} className="flex items-center gap-3 p-3.5 rounded-xl bg-gray-50/90 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700/80 hover:border-gray-300 dark:hover:border-gray-600 hover:bg-gray-100/70 dark:hover:bg-gray-800 transition-colors shadow-2xs">
                    <div className="w-3 h-3 rounded-full shrink-0 shadow-2xs" style={{ backgroundColor: sub?.color || '#888' }} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-gray-900 dark:text-white truncate">{sub?.name || 'Unknown'}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <div className="flex-1 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                          <div className="h-full bg-primary-500 rounded-full" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">{g.marks}/{g.maxMarks}</span>
                      </div>
                    </div>
                    <Badge variant={getGradeVariant(grade)}>{grade}</Badge>
                    <span className="text-xs font-bold text-gray-500 dark:text-gray-400">{gradePoints[grade]} GP</span>
                    <div className="flex gap-1.5">
                      <button onClick={() => openEdit(g)} className="p-1.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-500 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 cursor-pointer" title="Edit Grade">
                        <BarChart3 size={13} />
                      </button>
                      <button onClick={() => { deleteGrade(g.id); toast.success('Removed!') }} className="p-1.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 cursor-pointer" title="Delete Grade">
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Right column */}
        <div className="space-y-5">
          {/* Pie chart */}
          {gradeDistribution.length > 0 && (
            <div className="card p-5">
              <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-3">Grade Distribution</h3>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={gradeDistribution} cx="50%" cy="50%" outerRadius={70} dataKey="value" label={({ name, value }) => `${name} (${value})`} labelLine={false}>
                    {gradeDistribution.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Grade scale reference */}
          <div className="card p-5">
            <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-3">Grading Scale</h3>
            <div className="grid grid-cols-2 gap-1.5">
              {Object.entries(gradePoints).map(([grade, gp]) => (
                <div key={grade} className="flex items-center justify-between px-3 py-1.5 bg-gray-50 dark:bg-gray-700/30 rounded-lg">
                  <Badge variant={getGradeVariant(grade)}>{grade}</Badge>
                  <span className="text-xs text-gray-500 dark:text-gray-400">{gp} Grade Points</span>
                </div>
              ))}
            </div>
          </div>

          {/* What-If Simulator */}
          <div className="card p-5">
            <div className="flex items-center gap-2 mb-3">
              <AlertCircle size={16} className="text-amber-500" />
              <h3 className="font-semibold text-gray-800 dark:text-gray-100">What-If Simulator</h3>
            </div>
            <p className="text-xs text-gray-400 mb-3">See how a new subject would affect your SGPA</p>
            <div className="space-y-2">
              <div>
                <label className="label">Marks (out of 100)</label>
                <input type="number" min="0" max="100" className="input-field" value={whatIfMarks} onChange={(e) => setWhatIfMarks(e.target.value)} placeholder="e.g. 85" />
              </div>
              <div>
                <label className="label">Credits</label>
                <input type="number" min="1" max="6" className="input-field" value={whatIfCredits} onChange={(e) => setWhatIfCredits(e.target.value)} />
              </div>
            </div>
            {whatIfSGPA && (
              <div className="mt-3 p-3 bg-primary-50 dark:bg-primary-900/20 rounded-xl text-center">
                <p className="text-xs text-primary-600 dark:text-primary-400 mb-1">Predicted SGPA</p>
                <p className="text-3xl font-bold text-primary-700 dark:text-primary-300">{whatIfSGPA}</p>
                {sgpa && (
                  <p className="text-xs text-gray-400 mt-1">
                    {whatIfSGPA > sgpa ? `▲ +${(whatIfSGPA - sgpa).toFixed(2)}` : `▼ ${(whatIfSGPA - sgpa).toFixed(2)}`} from current
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editGrade ? 'Edit Grade' : 'Add Grade'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Subject</label>
            <select className="input-field" value={form.subjectId} onChange={(e) => setForm({ ...form, subjectId: e.target.value })} required>
              <option value="">Select subject</option>
              {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Marks Obtained</label>
              <input type="number" min="0" className="input-field" value={form.marks} onChange={(e) => setForm({ ...form, marks: e.target.value })} required placeholder="e.g. 78" />
            </div>
            <div>
              <label className="label">Maximum Marks</label>
              <input type="number" min="1" className="input-field" value={form.maxMarks} onChange={(e) => setForm({ ...form, maxMarks: e.target.value })} required />
            </div>
          </div>
          <div>
            <label className="label">Exam Type</label>
            <select className="input-field" value={form.examType} onChange={(e) => setForm({ ...form, examType: e.target.value })}>
              <option>Mid-term</option>
              <option>Final</option>
              <option>Quiz</option>
              <option>Practical</option>
              <option>Assignment</option>
            </select>
          </div>
          {form.marks && form.maxMarks && (
            <div className="p-3 bg-gray-50 dark:bg-gray-700/30 rounded-xl text-center">
              <p className="text-xs text-gray-500 mb-1">Calculated Grade</p>
              <Badge variant={getGradeVariant(getGradeFromMarks(Number(form.marks), Number(form.maxMarks)))} className="text-base px-3 py-1">
                {getGradeFromMarks(Number(form.marks), Number(form.maxMarks))} — {gradePoints[getGradeFromMarks(Number(form.marks), Number(form.maxMarks))]} GP
              </Badge>
            </div>
          )}
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" className="btn-primary flex-1">{editGrade ? 'Update' : 'Add Grade'}</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
