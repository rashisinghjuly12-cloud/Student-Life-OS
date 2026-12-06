import { useState, useMemo } from 'react'
import { format } from 'date-fns'
import { Plus, Edit3, Trash2, Clock } from 'lucide-react'
import toast from 'react-hot-toast'
import useStore from '../store/useStore'
import Modal from '../components/ui/Modal'

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const HOURS = Array.from({ length: 13 }, (_, i) => i + 8) // 8 AM to 8 PM

const typeStyles = {
  Lecture:  'bg-primary-100 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400',
  Lab:      'bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-400',
  Tutorial: 'bg-amber-100 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400',
  Seminar:  'bg-cyan-100 dark:bg-cyan-900/20 text-cyan-700 dark:text-cyan-400',
}

const emptyForm = { subjectId: '', day: 'Monday', startTime: '09:00', endTime: '10:00', room: '', type: 'Lecture' }

export default function Timetable() {
  const { subjects, timetable, addSlot, updateSlot, deleteSlot } = useStore()
  const [modalOpen, setModalOpen] = useState(false)
  const [editSlot, setEditSlot] = useState(null)
  const [form, setForm] = useState(emptyForm)

  const todayName = format(new Date(), 'EEEE')

  const slotsByDay = useMemo(() => {
    const map = {}
    DAYS.forEach((d) => { map[d] = [] })
    timetable.forEach((slot) => {
      if (map[slot.day]) map[slot.day].push(slot)
    })
    Object.values(map).forEach((arr) => arr.sort((a, b) => a.startTime.localeCompare(b.startTime)))
    return map
  }, [timetable])

  const getSubject = (id) => subjects.find((s) => s.id === id)

  function openAdd() {
    setEditSlot(null)
    setForm({ ...emptyForm, subjectId: subjects[0]?.id || '' })
    setModalOpen(true)
  }

  function openEdit(slot) {
    setEditSlot(slot)
    setForm({ subjectId: slot.subjectId, day: slot.day, startTime: slot.startTime, endTime: slot.endTime, room: slot.room, type: slot.type })
    setModalOpen(true)
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!form.subjectId || !form.room) { toast.error('Fill all fields'); return }
    if (form.startTime >= form.endTime) { toast.error('End time must be after start time'); return }
    if (editSlot) {
      updateSlot(editSlot.id, form)
      toast.success('Class updated!')
    } else {
      addSlot(form)
      toast.success('Class added!')
    }
    setModalOpen(false)
  }

  function handleDelete(id) {
    deleteSlot(id)
    toast.success('Class removed!')
  }

  function isCurrentSlot(slot) {
    if (slot.day !== todayName) return false
    const now = new Date()
    const [sh, sm] = slot.startTime.split(':').map(Number)
    const [eh, em] = slot.endTime.split(':').map(Number)
    const start = new Date(); start.setHours(sh, sm, 0)
    const end = new Date(); end.setHours(eh, em, 0)
    return now >= start && now <= end
  }

  return (
    <div className="page-container pb-20 md:pb-6">
      <div className="page-header">
        <div>
          <h1 className="page-title">Timetable</h1>
          <p className="page-subtitle">Your weekly class schedule</p>
        </div>
        <button onClick={openAdd} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> Add Class
        </button>
      </div>

      {/* Weekly Grid */}
      <div className="overflow-x-auto -mx-4 px-4 md:mx-0 md:px-0">
        <div className="grid grid-cols-6 gap-3 min-w-[720px]">
          {DAYS.map((day) => {
            const isToday = day === todayName
            const slots = slotsByDay[day]
            return (
              <div key={day} className="flex flex-col">
                {/* Day header */}
                <div className={`text-center py-2.5 rounded-xl mb-2 text-sm font-bold border transition-colors ${
                  isToday
                    ? 'bg-primary-600 text-white border-primary-600 shadow-xs'
                    : 'bg-gray-100/90 dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300'
                }`}>
                  {day.slice(0, 3)}
                  {isToday && <span className="block text-xs font-semibold opacity-90">Today</span>}
                </div>

                {/* Slots */}
                <div className="space-y-2 flex-1">
                  {slots.length === 0 ? (
                    <div className="p-4 border-2 border-dashed border-gray-200 dark:border-gray-700/80 rounded-xl text-center">
                      <p className="text-xs text-gray-400 dark:text-gray-500 font-medium">No classes</p>
                    </div>
                  ) : (
                    slots.map((slot) => {
                      const sub = getSubject(slot.subjectId)
                      const current = isCurrentSlot(slot)
                      return (
                        <div
                          key={slot.id}
                          onClick={() => openEdit(slot)}
                          className={`p-3 rounded-xl border-l-4 border-t border-r border-b cursor-pointer transition-all hover:shadow-md group focus:outline-none focus-visible:ring-2 ${
                            current
                              ? 'ring-2 ring-primary-500 bg-primary-50 dark:bg-primary-900/30 border-primary-200 dark:border-primary-800'
                              : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 shadow-2xs hover:border-gray-300 dark:hover:border-gray-600'
                          }`}
                          style={{ borderLeftColor: sub?.color || '#888' }}
                        >
                          <div className="flex items-start justify-between">
                            <p className="text-xs font-extrabold text-gray-900 dark:text-white leading-tight">{sub?.name || 'Unknown'}</p>
                            <button
                              onClick={(e) => { e.stopPropagation(); handleDelete(slot.id) }}
                              className="opacity-0 group-hover:opacity-100 p-1 rounded-md border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-400 hover:text-red-500 hover:border-red-300 transition-all cursor-pointer"
                              title="Delete Class"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                          <div className="mt-1.5 flex items-center gap-1 text-gray-500 dark:text-gray-400">
                            <Clock size={11} />
                            <span className="text-xs font-semibold">{slot.startTime}–{slot.endTime}</span>
                          </div>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 font-medium">{slot.room}</p>
                          <span className={`inline-block mt-2 text-[11px] px-2 py-0.5 rounded-md font-bold ${typeStyles[slot.type] || typeStyles.Lecture}`}>{slot.type}</span>
                          {current && <span className="block mt-1.5 text-xs text-primary-600 dark:text-primary-400 font-extrabold animate-pulse">● Happening Now</span>}
                        </div>
                      )
                    })
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Add/Edit Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editSlot ? 'Edit Class' : 'Add Class'}>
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
              <label className="label">Day</label>
              <select className="input-field" value={form.day} onChange={(e) => setForm({ ...form, day: e.target.value })}>
                {DAYS.map((d) => <option key={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Type</label>
              <select className="input-field" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                <option>Lecture</option>
                <option>Lab</option>
                <option>Tutorial</option>
                <option>Seminar</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Start Time</label>
              <input type="time" className="input-field" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} required />
            </div>
            <div>
              <label className="label">End Time</label>
              <input type="time" className="input-field" value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} required />
            </div>
          </div>
          <div>
            <label className="label">Room / Venue</label>
            <input className="input-field" value={form.room} onChange={(e) => setForm({ ...form, room: e.target.value })} placeholder="e.g. CS-101" required />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary flex-1">Cancel</button>
            {editSlot && (
              <button type="button" onClick={() => { handleDelete(editSlot.id); setModalOpen(false) }} className="bg-red-500 hover:bg-red-600 text-white font-medium py-2 px-4 rounded-xl transition-all active:scale-95">Delete</button>
            )}
            <button type="submit" className="btn-primary flex-1">{editSlot ? 'Update' : 'Add Class'}</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
