import { useState, useEffect, useMemo } from 'react'
import {
  GraduationCap, Sparkles, BookOpen, Check, ArrowRight, ArrowLeft,
  Plus, Trash2, Edit3, X, Palette, School, Calendar, CheckSquare,
  Compass, Layers
} from 'lucide-react'
import toast from 'react-hot-toast'
import useStore from '../../store/useStore'
import { SEMESTER_SUBJECT_TEMPLATES } from '../../data/semesterSubjects'
import { PRESETS } from '../../theme/themeData'

const SEMESTERS = [
  '1st Semester', '2nd Semester', '3rd Semester', '4th Semester',
  '5th Semester', '6th Semester', '7th Semester', '8th Semester'
]

const COLOR_OPTIONS = [
  '#7c3aed', '#06b6d4', '#10b981', '#f59e0b', '#ef4444',
  '#ec4899', '#8b5cf6', '#3b82f6', '#14b8a6', '#f97316'
]

// The 4 prominent presets requested
const FEATURED_PRESETS = [
  { id: 'soft-academia', name: 'Soft Academia', desc: 'Warm library vibes, Lora editorial serif', badge: 'Cozy & Scholarly' },
  { id: 'minimalist', name: 'Minimalist', desc: 'Monochrome sandstone, clean Plus Jakarta Sans', badge: 'Zero Clutter' },
  { id: 'nature-calm', name: 'Nature Calm', desc: 'Pine greens, warm parchment, fresh study vibe', badge: 'Peaceful Focus' },
  { id: 'pastel-dream', name: 'Pastel Dream', desc: 'Soft lavender, dreamy skies, rounded font', badge: 'Cute & Gentle' },
]

export default function WelcomeSetupModal() {
  const {
    hasCompletedSetup,
    isSetupModalOpen,
    closeSetupModal,
    completeSetup,
    profile,
    subjects: existingSubjects,
    applyPreset,
  } = useStore()

  // Open modal if setup not completed or if explicitly opened
  const isOpen = !hasCompletedSetup || isSetupModalOpen

  const [step, setStep] = useState(1) // 1: Welcome, 2: Academic Info, 3: Subjects, 4: Personalize

  // Step 2 state: Academic Info
  const [name, setName] = useState(profile.name === 'Student' ? '' : (profile.name || ''))
  const [college, setCollege] = useState(profile.college === 'My University' ? '' : (profile.college || ''))
  const [semester, setSemester] = useState(profile.semester || '1st Semester')

  // Step 3 state: Subjects list with selection status
  const [subjectList, setSubjectList] = useState([])
  const [editingIndex, setEditingIndex] = useState(null)
  const [editForm, setEditForm] = useState({ name: '', code: '', credits: 3, color: '#7c3aed' })
  const [showAddForm, setShowAddForm] = useState(false)
  const [newSubject, setNewSubject] = useState({ name: '', code: '', credits: 3, color: '#7c3aed' })

  // Step 4 state: Selected preset
  const [selectedPresetId, setSelectedPresetId] = useState('soft-academia')

  // Sync subjects when semester changes or on mount
  useEffect(() => {
    const templates = SEMESTER_SUBJECT_TEMPLATES[semester] || SEMESTER_SUBJECT_TEMPLATES['1st Semester']
    // Initialize with template items, all checked by default
    setSubjectList(
      templates.map((tpl, i) => ({
        id: `setup-sub-${i}-${Date.now()}`,
        name: tpl.name,
        code: tpl.code,
        credits: tpl.credits,
        color: tpl.color,
        selected: true,
      }))
    )
  }, [semester])

  if (!isOpen) return null

  // Helper to toggle subject selection
  function toggleSubjectSelection(index) {
    setSubjectList((prev) =>
      prev.map((s, i) => (i === index ? { ...s, selected: !s.selected } : s))
    )
  }

  // Add custom subject
  function handleAddSubject(e) {
    e.preventDefault()
    if (!newSubject.name.trim()) {
      toast.error('Please enter a subject name')
      return
    }
    const added = {
      id: `custom-sub-${Date.now()}`,
      name: newSubject.name.trim(),
      code: newSubject.code.trim() || `CS${subjectList.length + 1}01`,
      credits: Number(newSubject.credits) || 3,
      color: newSubject.color || '#7c3aed',
      selected: true,
    }
    setSubjectList([...subjectList, added])
    setNewSubject({ name: '', code: '', credits: 3, color: '#7c3aed' })
    setShowAddForm(false)
    toast.success(`Added ${added.name}!`)
  }

  // Save edited subject
  function handleSaveEdit(index) {
    if (!editForm.name.trim()) return
    setSubjectList((prev) =>
      prev.map((s, i) =>
        i === index
          ? {
              ...s,
              name: editForm.name.trim(),
              code: editForm.code.trim() || s.code,
              credits: Number(editForm.credits) || 3,
              color: editForm.color,
            }
          : s
      )
    )
    setEditingIndex(null)
    toast.success('Subject updated!')
  }

  // Remove subject
  function handleRemoveSubject(index) {
    setSubjectList((prev) => prev.filter((_, i) => i !== index))
  }

  // Finish setup
  function handleFinish(skipSubjects = false) {
    const finalSubjects = skipSubjects
      ? existingSubjects // Keep existing sample data if user skips subject selection
      : subjectList
          .filter((s) => s.selected)
          .map((s) => ({
            name: s.name,
            code: s.code,
            credits: s.credits,
            color: s.color,
            professor: 'Faculty Instructor',
            attendance: { attended: 0, total: 0 },
          }))

    completeSetup({
      name: name || 'Student',
      college: college || 'My University',
      semester: semester,
      selectedSubjects: finalSubjects.length > 0 ? finalSubjects : existingSubjects,
      presetId: selectedPresetId,
    })

    toast.success(`🎉 Workspace ready! Welcome, ${name || 'Student'}!`, { duration: 4000 })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-md animate-fade-in overflow-y-auto">
      <div className="card w-full max-w-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow-2xl rounded-3xl overflow-hidden my-auto">
        {/* Progress bar header */}
        <div className="px-6 pt-5 pb-3 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-primary-600 flex items-center justify-center text-white shadow-sm">
              <GraduationCap size={18} />
            </div>
            <div>
              <p className="font-bold text-sm leading-tight text-gray-900 dark:text-white">Student Life OS</p>
              <p className="text-[11px] text-gray-400">Step {step} of 4</p>
            </div>
          </div>

          {/* Dots Indicator */}
          <div className="flex items-center gap-1.5">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className={`h-2 rounded-full transition-all duration-300 ${
                  step === i
                    ? 'w-6 bg-primary-600'
                    : step > i
                    ? 'w-2 bg-primary-400'
                    : 'w-2 bg-gray-200 dark:bg-gray-700'
                }`}
              />
            ))}
          </div>
        </div>

        {/* STEP 1: WELCOME */}
        {step === 1 && (
          <div className="p-6 sm:p-8 space-y-6 text-center animate-fade-in">
            <div className="relative mx-auto w-20 h-20 rounded-3xl bg-gradient-to-tr from-primary-600 to-primary-400 flex items-center justify-center text-white shadow-xl shadow-primary-500/20">
              <GraduationCap size={40} />
              <div className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-amber-400 flex items-center justify-center text-black text-xs font-bold shadow-xs">
                ✨
              </div>
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white">
                Welcome to Student Life OS
              </h2>
              <p className="text-base text-gray-600 dark:text-gray-300 max-w-md mx-auto">
                "Let's personalise your academic workspace."
              </p>
            </div>

            {/* Feature pills */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-w-lg mx-auto text-left text-xs">
              <div className="p-3 rounded-2xl bg-gray-50 dark:bg-gray-800/60 border border-gray-100 dark:border-gray-800 flex items-center gap-2">
                <Calendar size={16} className="text-primary-500 shrink-0" />
                <span className="font-medium text-gray-700 dark:text-gray-300">Timetable & Schedule</span>
              </div>
              <div className="p-3 rounded-2xl bg-gray-50 dark:bg-gray-800/60 border border-gray-100 dark:border-gray-800 flex items-center gap-2">
                <BookOpen size={16} className="text-emerald-500 shrink-0" />
                <span className="font-medium text-gray-700 dark:text-gray-300">Syllabus & Docs</span>
              </div>
              <div className="p-3 rounded-2xl bg-gray-50 dark:bg-gray-800/60 border border-gray-100 dark:border-gray-800 flex items-center gap-2 col-span-2 sm:col-span-1">
                <Palette size={16} className="text-amber-500 shrink-0" />
                <span className="font-medium text-gray-700 dark:text-gray-300">16 Custom Themes</span>
              </div>
            </div>

            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                onClick={() => setStep(2)}
                className="btn-primary w-full sm:w-auto px-8 py-3 text-sm font-semibold flex items-center justify-center gap-2 shadow-lg shadow-primary-500/25 hover:shadow-primary-500/40"
              >
                <span>Get Started</span>
                <ArrowRight size={16} />
              </button>

              <button
                onClick={() => {
                  useStore.getState().setHasCompletedSetup(true)
                  closeSetupModal()
                  toast('Loaded workspace with default demo setup')
                }}
                className="text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors py-2"
              >
                Skip setup & explore demo
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: BASIC ACADEMIC INFORMATION */}
        {step === 2 && (
          <div className="p-6 sm:p-8 space-y-6 animate-fade-in">
            <div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">Basic Academic Information</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                Help us format your schedule and personalized daily dashboard greeting.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="label">
                  Student Name or Preferred Display Name <span className="text-xs text-gray-400 font-normal">(Optional)</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Alex, Priya, or your nickname"
                  className="input-field text-sm py-2.5"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoFocus
                />
              </div>

              <div>
                <label className="label">
                  College or University Name <span className="text-xs text-gray-400 font-normal">(Optional)</span>
                </label>
                <div className="relative">
                  <School size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="e.g. Delhi Technological University, IIT, My College"
                    className="input-field pl-9 text-sm py-2.5"
                    value={college}
                    onChange={(e) => setCollege(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="label">Current Semester</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {SEMESTERS.map((sem) => (
                    <button
                      key={sem}
                      type="button"
                      onClick={() => setSemester(sem)}
                      className={`p-3 rounded-2xl border text-center transition-all ${
                        semester === sem
                          ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 font-bold shadow-xs ring-2 ring-primary-500/20'
                          : 'border-gray-200 dark:border-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
                      }`}
                    >
                      <p className="text-xs">{sem}</p>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-gray-100 dark:border-gray-800">
              <button
                onClick={() => setStep(1)}
                className="btn-secondary text-xs flex items-center gap-1.5"
              >
                <ArrowLeft size={14} /> Back
              </button>
              <button
                onClick={() => setStep(3)}
                className="btn-primary text-xs px-5 py-2.5 flex items-center gap-1.5 font-semibold"
              >
                <span>Continue to Subjects</span>
                <ArrowRight size={14} />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: SELECT SUBJECTS */}
        {step === 3 && (
          <div className="p-6 sm:p-8 space-y-5 animate-fade-in">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">Select Your Subjects</h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Subjects suggested for <strong>{semester}</strong>. Check the courses you take, edit details, or add custom ones.
                </p>
              </div>
              <button
                onClick={() => setShowAddForm(!showAddForm)}
                className="btn-secondary text-xs flex items-center gap-1 shrink-0"
              >
                <Plus size={14} /> Add Custom
              </button>
            </div>

            {/* Inline Add Custom Subject Form */}
            {showAddForm && (
              <form onSubmit={handleAddSubject} className="p-4 rounded-2xl bg-primary-50/60 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800 space-y-3 animate-fade-in">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-primary-700 dark:text-primary-300">Add New Subject</p>
                  <button type="button" onClick={() => setShowAddForm(false)} className="text-gray-400 hover:text-gray-600">
                    <X size={14} />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    className="input-field text-xs sm:col-span-2"
                    placeholder="Subject Name (e.g. Artificial Intelligence)"
                    value={newSubject.name}
                    onChange={(e) => setNewSubject({ ...newSubject, name: e.target.value })}
                    required
                  />
                  <input
                    className="input-field text-xs"
                    placeholder="Code (e.g. CS301)"
                    value={newSubject.code}
                    onChange={(e) => setNewSubject({ ...newSubject, code: e.target.value })}
                  />
                </div>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] text-gray-500">Color:</span>
                    <div className="flex gap-1">
                      {COLOR_OPTIONS.slice(0, 5).map((c) => (
                        <div
                          key={c}
                          onClick={() => setNewSubject({ ...newSubject, color: c })}
                          className={`w-5 h-5 rounded-full cursor-pointer transition-transform ${
                            newSubject.color === c ? 'scale-125 ring-2 ring-primary-500' : 'hover:scale-110'
                          }`}
                          style={{ backgroundColor: c }}
                        />
                      ))}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => setShowAddForm(false)} className="btn-secondary text-xs py-1 px-3">
                      Cancel
                    </button>
                    <button type="submit" className="btn-primary text-xs py-1 px-3">
                      Add Subject
                    </button>
                  </div>
                </div>
              </form>
            )}

            {/* Subject List with Checkboxes */}
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {subjectList.map((sub, index) => {
                const isEditing = editingIndex === index

                return isEditing ? (
                  <div key={sub.id || index} className="p-3 rounded-2xl bg-gray-50 dark:bg-gray-800 border border-primary-500 space-y-2">
                    <div className="grid grid-cols-3 gap-2">
                      <input
                        className="input-field text-xs col-span-2"
                        value={editForm.name}
                        onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                        placeholder="Subject Name"
                      />
                      <input
                        className="input-field text-xs"
                        value={editForm.code}
                        onChange={(e) => setEditForm({ ...editForm, code: e.target.value })}
                        placeholder="Code"
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-500">Credits:</span>
                        <input
                          type="number"
                          min="1"
                          max="8"
                          className="input-field w-16 text-xs py-1 text-center"
                          value={editForm.credits}
                          onChange={(e) => setEditForm({ ...editForm, credits: Number(e.target.value) })}
                        />
                      </div>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => setEditingIndex(null)}
                          className="btn-secondary text-xs py-1 px-2.5"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSaveEdit(index)}
                          className="btn-primary text-xs py-1 px-2.5"
                        >
                          Save
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div
                    key={sub.id || index}
                    onClick={() => toggleSubjectSelection(index)}
                    className={`flex items-center justify-between p-3 rounded-2xl border cursor-pointer transition-all ${
                      sub.selected
                        ? 'border-primary-500 bg-primary-50/40 dark:bg-primary-900/20 shadow-xs'
                        : 'border-gray-200 dark:border-gray-800 opacity-60 hover:opacity-90'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {/* Checkbox */}
                      <div
                        className={`w-5 h-5 rounded-lg border flex items-center justify-center transition-colors shrink-0 ${
                          sub.selected
                            ? 'bg-primary-600 border-primary-600 text-white'
                            : 'border-gray-300 dark:border-gray-600'
                        }`}
                      >
                        {sub.selected && <Check size={13} strokeWidth={3} />}
                      </div>

                      {/* Color dot */}
                      <div
                        className="w-3 h-3 rounded-full shrink-0 shadow-xs"
                        style={{ backgroundColor: sub.color }}
                      />

                      <div className="min-w-0">
                        <p className={`text-sm font-semibold truncate ${sub.selected ? 'text-gray-900 dark:text-white' : 'text-gray-500'}`}>
                          {sub.name}
                        </p>
                        <p className="text-[11px] text-gray-400">
                          {sub.code} · {sub.credits} Credits
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0 ml-2" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingIndex(index)
                          setEditForm({ name: sub.name, code: sub.code, credits: sub.credits, color: sub.color })
                        }}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-primary-600 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                        title="Edit Subject"
                      >
                        <Edit3 size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveSubject(index)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                        title="Remove Subject"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                )
              })}

              {subjectList.length === 0 && (
                <div className="py-8 text-center text-gray-400 border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-2xl">
                  <BookOpen size={28} className="mx-auto mb-2 opacity-40" />
                  <p className="text-xs">No subjects in list. Click "Add Custom" to enter your courses.</p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between text-xs text-gray-500">
              <span>{subjectList.filter((s) => s.selected).length} of {subjectList.length} subjects selected</span>
              <button
                type="button"
                onClick={() => {
                  const allSelected = subjectList.every((s) => s.selected)
                  setSubjectList(subjectList.map((s) => ({ ...s, selected: !allSelected })))
                }}
                className="text-primary-600 hover:underline"
              >
                {subjectList.every((s) => s.selected) ? 'Deselect All' : 'Select All'}
              </button>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-gray-100 dark:border-gray-800">
              <button
                onClick={() => setStep(2)}
                className="btn-secondary text-xs flex items-center gap-1.5"
              >
                <ArrowLeft size={14} /> Back
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setStep(4)}
                  className="text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 px-2 py-1"
                >
                  Set up subjects later
                </button>
                <button
                  onClick={() => setStep(4)}
                  className="btn-primary text-xs px-5 py-2.5 flex items-center gap-1.5 font-semibold"
                >
                  <span>Continue</span>
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: PERSONALISE THE WORKSPACE */}
        {step === 4 && (
          <div className="p-6 sm:p-8 space-y-5 animate-fade-in">
            <div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">Personalise Your Workspace</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                Choose an initial look and feel for your academic command centre. Preview the actual workspace below before applying.
              </p>
            </div>

            {/* 4 Featured Presets */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {FEATURED_PRESETS.map((preset) => {
                const isSelected = selectedPresetId === preset.id

                return (
                  <div
                    key={preset.id}
                    onClick={() => {
                      setSelectedPresetId(preset.id)
                      applyPreset(preset.id) // Live apply preview!
                    }}
                    className={`card p-3 cursor-pointer relative transition-all border-2 flex flex-col justify-between ${
                      isSelected
                        ? 'border-primary-500 bg-primary-50/20 dark:bg-primary-900/20 ring-2 ring-primary-500/20 shadow-md scale-[1.02]'
                        : 'border-gray-200 dark:border-gray-800 hover:border-gray-300 dark:hover:border-gray-700'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300">
                          {preset.badge}
                        </span>
                        {isSelected && (
                          <div className="w-4 h-4 rounded-full bg-primary-600 text-white flex items-center justify-center">
                            <Check size={10} strokeWidth={3} />
                          </div>
                        )}
                      </div>

                      <h4 className="font-bold text-sm text-gray-900 dark:text-white">{preset.name}</h4>
                      <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5 leading-snug">
                        {preset.desc}
                      </p>
                    </div>

                    <div className="pt-2 mt-2 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between text-[10px] text-gray-400 font-mono">
                      <span>{preset.id === 'soft-academia' ? 'Lora' : preset.id === 'pastel-dream' ? 'Quicksand' : 'Jakarta'}</span>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* ── Visual Demo / Mockup of Actual Workspace ────────────────── */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                <span className="font-semibold text-gray-700 dark:text-gray-300">Live Workspace Mockup</span>
                <span className="text-[11px]">Previewing: {FEATURED_PRESETS.find(p => p.id === selectedPresetId)?.name}</span>
              </div>

              <div className="rounded-2xl border border-gray-200 dark:border-gray-700/80 p-3 bg-gray-50 dark:bg-gray-950 overflow-hidden shadow-inner">
                {/* Mock Browser / Window Header */}
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-gray-200 dark:border-gray-800 text-[10px]">
                  <div className="flex items-center gap-1.5">
                    <span className="text-gray-500 dark:text-gray-400 font-semibold text-[10px]">Student Life OS — Dashboard</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-400">
                    <span>{semester}</span>
                    <div className="w-4 h-4 rounded-full bg-primary-600 text-white flex items-center justify-center font-bold text-[8px]">
                      {(name || 'S').charAt(0)}
                    </div>
                  </div>
                </div>

                {/* Mock Workspace Content Grid */}
                <div className="grid grid-cols-12 gap-2 text-[10px]">
                  {/* Mock Mini Sidebar */}
                  <div className="col-span-3 rounded-xl bg-white/70 dark:bg-gray-900/70 p-2 border border-gray-100 dark:border-gray-800 space-y-1.5">
                    <div className="h-2 w-14 bg-primary-500 rounded" />
                    <div className="space-y-1 pt-1">
                      <div className="h-3 rounded bg-primary-100 dark:bg-primary-900/40 text-primary-600 px-1 font-semibold flex items-center">
                        Dashboard
                      </div>
                      <div className="h-3 rounded bg-transparent px-1 text-gray-400 flex items-center">
                        Timetable
                      </div>
                      <div className="h-3 rounded bg-transparent px-1 text-gray-400 flex items-center">
                        Subjects
                      </div>
                      <div className="h-3 rounded bg-transparent px-1 text-gray-400 flex items-center">
                        Tasks
                      </div>
                    </div>
                  </div>

                  {/* Mock Main Dashboard View */}
                  <div className="col-span-9 space-y-2">
                    {/* Mock Hero Greeting Banner */}
                    <div className="p-2.5 rounded-xl bg-gradient-to-r from-primary-600 to-primary-800 text-white shadow-xs flex items-center justify-between">
                      <div>
                        <p className="font-bold text-xs">Good morning, {name || 'Student'}!</p>
                        <p className="text-[9px] opacity-80">{subjectList.filter(s => s.selected).length} courses enrolled</p>
                      </div>
                      <div className="px-2 py-0.5 rounded-lg bg-white/20 text-[9px] font-medium">
                        Semester 1
                      </div>
                    </div>

                    {/* Mock Widgets Row */}
                    <div className="grid grid-cols-2 gap-2">
                      {/* Schedule Mock */}
                      <div className="p-2 rounded-xl bg-white/80 dark:bg-gray-900/80 border border-gray-100 dark:border-gray-800 space-y-1">
                        <p className="font-bold text-[9px] text-gray-700 dark:text-gray-300">Today's Class</p>
                        <div className="p-1 rounded bg-primary-50 dark:bg-primary-900/20 border-l-2 border-primary-500">
                          <p className="font-semibold text-gray-900 dark:text-gray-200">{subjectList[0]?.name || 'Mathematics I'}</p>
                          <p className="text-gray-400 text-[8px]">09:00 - 10:00 · LH-3</p>
                        </div>
                      </div>

                      {/* Photo Frame & Task Mock */}
                      <div className="p-2 rounded-xl bg-white/80 dark:bg-gray-900/80 border border-gray-100 dark:border-gray-800 space-y-1">
                        <p className="font-bold text-[9px] text-gray-700 dark:text-gray-300">Desk Frame & Task</p>
                        <div className="flex items-center gap-1.5 p-1 rounded bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-300">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                          <span className="truncate">Matrix Assignment Due</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Summary info (without "Ready to launch 🚀") */}
            <div className="p-3 rounded-2xl bg-gray-50 dark:bg-gray-800/60 border border-gray-100 dark:border-gray-800 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-primary-600 text-white flex items-center justify-center font-bold text-xs">
                  {(name || 'S').charAt(0)}
                </div>
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white">{name || 'Student'}</p>
                  <p className="text-gray-400">{semester} · {subjectList.filter((s) => s.selected).length} Subjects Selected</p>
                </div>
              </div>
              <span className="text-xs text-gray-500 font-medium">Ready</span>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-gray-100 dark:border-gray-800">
              <button
                onClick={() => setStep(3)}
                className="btn-secondary text-xs flex items-center gap-1.5"
              >
                <ArrowLeft size={14} /> Back
              </button>

              <button
                onClick={() => handleFinish(false)}
                className="btn-primary text-xs px-6 py-3 flex items-center gap-2 font-bold shadow-lg shadow-primary-500/25 hover:shadow-primary-500/40"
              >
                <Sparkles size={16} />
                <span>Complete Setup & Enter Workspace</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
