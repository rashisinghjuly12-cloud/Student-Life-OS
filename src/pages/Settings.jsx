import { useState } from 'react'
import {
  User, Moon, Sun, Download, Upload, Trash2, GraduationCap,
  RefreshCw, Palette, Sparkles, FolderArchive, Camera, ArrowRight
} from 'lucide-react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import useStore from '../store/useStore'
import { COLOR_PALETTES, WALLPAPERS } from '../theme/themeData'

export default function Settings() {
  const { profile, setProfile, theme, toggleTheme, appearance, resetAll, openSetupModal } = useStore()
  const [form, setForm] = useState({ ...profile })
  const [showResetConfirm, setShowResetConfirm] = useState(false)

  const activePalette =
    COLOR_PALETTES.find((p) => p.id === appearance?.paletteId) || COLOR_PALETTES[0]
  const activeWallpaper =
    WALLPAPERS.find((w) => w.id === appearance?.wallpaperId)

  function handleProfileSave(e) {
    e.preventDefault()
    setProfile(form)
    toast.success('Profile saved!')
  }

  function handleExport() {
    const state = useStore.getState()
    const data = {
      profile: state.profile,
      subjects: state.subjects,
      timetable: state.timetable,
      assignments: state.assignments,
      notes: state.notes,
      exams: state.exams,
      grades: state.grades,
      syllabi: state.syllabi,
      documents: state.documents,
      photoFrames: state.photoFrames,
      appearance: state.appearance,
      studySessions: state.studySessions,
      exportedAt: new Date().toISOString(),
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `student-life-os-backup-${new Date().toISOString().split('T')[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('All academic and appearance data exported successfully!')
  }

  function handleImport(e) {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target.result)
        const store = useStore.getState()
        if (data.profile) store.setProfile(data.profile)
        if (data.appearance) store.updateAppearance(data.appearance)
        if (data.subjects) store.subjects = data.subjects
        toast.success('Data imported! Please refresh the page to sync all views.')
      } catch {
        toast.error('Invalid backup file format')
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  function handleReset() {
    resetAll()
    setShowResetConfirm(false)
    toast.success('All data and appearance settings have been reset to defaults')
  }

  return (
    <div className="page-container pb-20 md:pb-6 max-w-2xl mx-auto space-y-5">
      <div className="page-header mb-4">
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="page-subtitle">Manage your profile, theme studio, and data storage</p>
        </div>
      </div>

      {/* Prominent Appearance Studio Banner */}
      <div className="card p-5 bg-gradient-to-br from-primary-600 to-primary-800 text-white border-0 shadow-md">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Sparkles size={18} className="text-primary-200" />
              <span className="text-xs uppercase font-bold tracking-wider text-primary-200">
                Personal Appearance Studio
              </span>
            </div>
            <h3 className="text-lg font-bold">Customise Your Entire Study Space</h3>
            <p className="text-xs text-primary-100 max-w-md leading-relaxed">
              Explore 16 presets, 11 wallpaper galleries (nature, space, minimal, cute), coordinated colour combinations, font adjustments, and card styles.
            </p>

            <div className="flex items-center gap-3 pt-2 text-xs text-primary-200">
              <span>Palette: <strong>{activePalette.name}</strong></span>
              <span>·</span>
              <span>Font: <strong>{appearance?.fontFamily || 'Inter'}</strong></span>
            </div>
          </div>

          <Link
            to="/appearance"
            className="px-4 py-2.5 rounded-xl bg-white text-primary-700 hover:bg-primary-50 font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all shrink-0 hover:scale-105 active:scale-95"
          >
            <Palette size={15} />
            <span>Open Studio</span>
            <ArrowRight size={13} />
          </Link>
        </div>
      </div>

      {/* Profile Card */}
      <div className="card p-5">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 dark:text-primary-400">
            <User size={20} />
          </div>
          <div>
            <h2 className="font-semibold text-gray-800 dark:text-gray-100">Student Profile</h2>
            <p className="text-xs text-gray-400">Personal details for timetable and academic metrics</p>
          </div>
        </div>

        <form onSubmit={handleProfileSave} className="space-y-3">
          <div className="flex items-center gap-4 mb-4">
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center text-white font-bold text-2xl shadow-sm"
              style={{ backgroundColor: 'var(--accent-color)' }}
            >
              {form.name.charAt(0).toUpperCase() || 'S'}
            </div>
            <div>
              <p className="font-bold text-base">{form.name || 'Your Name'}</p>
              <p className="text-xs text-gray-400">{form.course} · {form.rollNo}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="label">Full Name</label>
              <input
                className="input-field"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Your name"
                required
              />
            </div>
            <div>
              <label className="label">Roll Number</label>
              <input
                className="input-field"
                value={form.rollNo}
                onChange={(e) => setForm({ ...form, rollNo: e.target.value })}
                placeholder="e.g. 2024CSE001"
              />
            </div>
            <div>
              <label className="label">Course</label>
              <input
                className="input-field"
                value={form.course}
                onChange={(e) => setForm({ ...form, course: e.target.value })}
                placeholder="e.g. B.Tech CSE"
              />
            </div>
            <div>
              <label className="label">Semester</label>
              <select
                className="input-field"
                value={form.semester}
                onChange={(e) => setForm({ ...form, semester: e.target.value })}
              >
                {[
                  '1st Semester', '2nd Semester', '3rd Semester', '4th Semester',
                  '5th Semester', '6th Semester', '7th Semester', '8th Semester',
                ].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="label">College / University</label>
              <input
                className="input-field"
                value={form.college}
                onChange={(e) => setForm({ ...form, college: e.target.value })}
                placeholder="e.g. Indian Institute of Technology"
              />
            </div>
          </div>

          <button type="submit" className="btn-primary w-full mt-2">
            Save Profile Changes
          </button>
        </form>
      </div>

      {/* Quick Appearance & Theme Mode */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center text-amber-600">
              {theme === 'dark' ? <Moon size={20} /> : <Sun size={20} />}
            </div>
            <div>
              <h2 className="font-semibold text-gray-800 dark:text-gray-100">Quick Appearance</h2>
              <p className="text-xs text-gray-400">Toggle light / dark mode or open the full studio</p>
            </div>
          </div>
          <Link to="/appearance" className="text-xs text-primary-600 hover:underline">
            All Options →
          </Link>
        </div>

        <div className="flex items-center justify-between p-3.5 bg-gray-50 dark:bg-gray-800 rounded-xl">
          <div>
            <p className="font-semibold text-sm">Dark Theme</p>
            <p className="text-xs text-gray-400">Switch current application contrast</p>
          </div>
          <button
            onClick={toggleTheme}
            className={`relative w-12 h-6 rounded-full transition-colors duration-300 ${
              theme === 'dark' ? 'bg-primary-600' : 'bg-gray-300'
            }`}
          >
            <div
              className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-all duration-300 ${
                theme === 'dark' ? 'left-7' : 'left-1'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Setup Wizard Re-run */}
      <div className="card p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center text-purple-600 dark:text-purple-400 shrink-0">
              <Sparkles size={20} />
            </div>
            <div>
              <h2 className="font-semibold text-gray-800 dark:text-gray-100">Setup Wizard</h2>
              <p className="text-xs text-gray-400">Re-run the 4-step onboarding to update your semester, subjects, and theme</p>
            </div>
          </div>
          <button
            type="button"
            onClick={openSetupModal}
            className="btn-primary text-xs flex items-center justify-center gap-1.5 shrink-0"
          >
            <Sparkles size={14} />
            <span>Launch Wizard</span>
          </button>
        </div>
      </div>

      {/* Data Management */}
      <div className="card p-5">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-green-100 dark:bg-green-900/30 flex items-center justify-center text-green-600">
            <Download size={20} />
          </div>
          <div>
            <h2 className="font-semibold text-gray-800 dark:text-gray-100">Data & Storage Management</h2>
            <p className="text-xs text-gray-400">Local privacy-first storage with full backup & restore</p>
          </div>
        </div>

        <div className="space-y-3">
          <button
            onClick={handleExport}
            className="w-full flex items-center gap-3 p-3.5 bg-gray-50 dark:bg-gray-800 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700/60 transition-colors text-left"
          >
            <Download size={18} className="text-green-600 shrink-0" />
            <div>
              <p className="text-sm font-semibold">Export Complete Backup</p>
              <p className="text-xs text-gray-400">
                Download your subjects, documents metadata, notes, assignments, and themes in a single JSON file
              </p>
            </div>
          </button>

          <label className="w-full flex items-center gap-3 p-3.5 bg-gray-50 dark:bg-gray-800 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700/60 transition-colors cursor-pointer">
            <Upload size={18} className="text-blue-600 shrink-0" />
            <div>
              <p className="text-sm font-semibold">Import Backup File</p>
              <p className="text-xs text-gray-400">Restore your data from a previously downloaded JSON backup</p>
            </div>
            <input type="file" accept=".json" onChange={handleImport} className="hidden" />
          </label>

          {!showResetConfirm ? (
            <button
              onClick={() => setShowResetConfirm(true)}
              className="w-full flex items-center gap-3 p-3.5 bg-red-50 dark:bg-red-900/20 rounded-xl hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors text-left"
            >
              <RefreshCw size={18} className="text-red-600 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-red-700 dark:text-red-400">Reset All Data to Defaults</p>
                <p className="text-xs text-red-400">Restore fresh sample B.Tech courses, syllabus, and default appearance</p>
              </div>
            </button>
          ) : (
            <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-xl border border-red-200 dark:border-red-900/50">
              <p className="text-sm font-medium text-red-700 dark:text-red-400 mb-3">
                ⚠️ Are you sure? This will reset your courses, notes, and appearance back to defaults.
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => setShowResetConfirm(false)}
                  className="btn-secondary flex-1 text-sm"
                >
                  Cancel
                </button>
                <button
                  onClick={handleReset}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded-xl text-sm transition-all active:scale-95"
                >
                  Yes, Reset Everything
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* App Architecture Note */}
      <div className="card p-5">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center text-white"
            style={{ backgroundColor: 'var(--accent-color)' }}
          >
            <GraduationCap size={20} />
          </div>
          <div>
            <h2 className="font-semibold">Student Life OS v2.0</h2>
            <p className="text-xs text-gray-400">Personal Productivity & Academic Management Platform</p>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-gray-500 dark:text-gray-400">
          <div className="p-2.5 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <p className="font-bold text-gray-700 dark:text-gray-300">Binary Storage</p>
            <p>IndexedDB (PDFs, Wallpapers & Photos)</p>
          </div>
          <div className="p-2.5 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <p className="font-bold text-gray-700 dark:text-gray-300">Privacy First</p>
            <p>100% Offline, no external tracking</p>
          </div>
        </div>
      </div>
    </div>
  )
}
