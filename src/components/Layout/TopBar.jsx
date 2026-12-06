import { useLocation, Link } from 'react-router-dom'
import { Sun, Moon, Laptop, Palette, GraduationCap, FolderArchive, Sparkles } from 'lucide-react'
import useStore from '../../store/useStore'

const pageTitles = {
  '/dashboard':   { title: 'Dashboard', subtitle: 'Academic command centre & study desk' },
  '/timetable':   { title: 'Timetable', subtitle: 'Your weekly class schedule & venues' },
  '/subjects':    { title: 'Subjects & Syllabus', subtitle: 'Track your courses, units, and materials' },
  '/documents':   { title: 'Documents & Materials', subtitle: 'Handouts, question papers, and study files' },
  '/assignments': { title: 'Assignments', subtitle: 'Kanban board for projects and submissions' },
  '/exams':       { title: 'Exam Planner', subtitle: 'Schedule, countdowns, and revision plans' },
  '/gpa':         { title: 'GPA Calculator', subtitle: 'Grade simulator & academic metrics' },
  '/pomodoro':    { title: 'Pomodoro Timer', subtitle: 'Focus sessions with study tracking' },
  '/appearance':  { title: 'Appearance Studio', subtitle: 'Wallpapers, colour palettes, fonts, and presets' },
  '/settings':    { title: 'Settings', subtitle: 'Preferences, profile, and backup' },
}

export default function TopBar() {
  const location = useLocation()
  const { theme, toggleTheme, appearance, profile, openSetupModal } = useStore((s) => ({
    theme: s.theme,
    toggleTheme: s.toggleTheme,
    appearance: s.appearance,
    profile: s.profile,
    openSetupModal: s.openSetupModal,
  }))

  const page = pageTitles[location.pathname] || { title: 'Student Life OS', subtitle: '' }

  return (
    <header
      className="border-b px-4 md:px-6 py-3 flex items-center justify-between shrink-0 transition-colors duration-200"
      style={{
        backgroundColor: 'var(--card-bg)',
        borderColor: 'var(--border-color)',
      }}
    >
      {/* Left title */}
      <div className="flex items-center gap-3">
        <div
          className="md:hidden w-8 h-8 rounded-lg flex items-center justify-center text-white"
          style={{ backgroundColor: 'var(--accent-color)' }}
        >
          <GraduationCap size={16} />
        </div>
        <div>
          <h1 className="font-bold text-base leading-tight">{page.title}</h1>
          <p className="text-xs opacity-60 hidden sm:block">{page.subtitle}</p>
        </div>
      </div>

      {/* Right controls */}
      <div className="flex items-center gap-2">
        {/* Setup Wizard shortcut */}
        <button
          onClick={openSetupModal}
          className="p-2 rounded-xl border border-gray-200 dark:border-gray-750 bg-gray-50/80 dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:bg-amber-50 dark:hover:bg-amber-950/30 hover:border-amber-300 dark:hover:border-amber-700 transition-all shadow-2xs hover:shadow-xs cursor-pointer focus-visible:ring-2"
          title="Open Setup Wizard"
        >
          <Sparkles size={17} className="text-amber-500" />
        </button>

        {/* Appearance Studio Shortcut */}
        <Link
          to="/appearance"
          className="p-2 rounded-xl border border-gray-200 dark:border-gray-750 bg-gray-50/80 dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:bg-primary-50 dark:hover:bg-primary-950/30 hover:border-primary-300 dark:hover:border-primary-700 hover:text-primary-600 dark:hover:text-primary-400 transition-all shadow-2xs hover:shadow-xs cursor-pointer focus-visible:ring-2"
          title="Open Appearance Studio"
        >
          <Palette size={17} />
        </Link>

        {/* Theme mode toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl border border-gray-200 dark:border-gray-750 bg-gray-50/80 dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-750 hover:border-gray-300 dark:hover:border-gray-650 transition-all shadow-2xs hover:shadow-xs cursor-pointer focus-visible:ring-2"
          title={`Current theme: ${theme}. Click to toggle.`}
        >
          {theme === 'dark' ? (
            <Sun size={17} className="text-amber-400" />
          ) : (
            <Moon size={17} className="text-primary-600" />
          )}
        </button>

        {/* Profile Avatar */}
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center text-white font-extrabold text-xs shadow-xs ring-2 ring-primary-500/20"
          style={{ backgroundColor: 'var(--accent-color)' }}
        >
          {profile.name.charAt(0).toUpperCase()}
        </div>
      </div>
    </header>
  )
}
