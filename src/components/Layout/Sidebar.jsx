import { NavLink } from 'react-router-dom'
import useStore from '../../store/useStore'
import {
  LayoutDashboard, CalendarDays, BookOpen, CheckSquare,
  BookMarked, BarChart3, Timer, Settings, GraduationCap,
  Palette, FolderArchive
} from 'lucide-react'

const navItems = [
  { to: '/dashboard',   icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/timetable',   icon: CalendarDays,    label: 'Timetable' },
  { to: '/subjects',    icon: BookOpen,        label: 'Subjects' },
  { to: '/documents',   icon: FolderArchive,   label: 'Documents' },
  { to: '/assignments', icon: CheckSquare,     label: 'Assignments' },
  { to: '/exams',       icon: BookMarked,      label: 'Exam Planner' },
  { to: '/gpa',         icon: BarChart3,       label: 'GPA Calculator' },
  { to: '/pomodoro',    icon: Timer,           label: 'Pomodoro' },
  { to: '/appearance',  icon: Palette,         label: 'Appearance' },
  { to: '/settings',    icon: Settings,        label: 'Settings' },
]

export default function Sidebar() {
  const { profile, appearance } = useStore((s) => ({
    profile: s.profile,
    appearance: s.appearance,
  }))

  const isCompact = appearance?.sidebarStyle === 'compact'

  return (
    <aside
      className={`hidden md:flex flex-col border-r h-screen shrink-0 transition-all duration-300 relative z-30 ${
        isCompact ? 'w-20' : 'w-60'
      }`}
      style={{
        backgroundColor: 'var(--sidebar-bg)',
        borderColor: 'var(--border-color)',
      }}
    >
      {/* Logo */}
      <div className={`flex items-center gap-3 px-4 py-5 border-b ${isCompact ? 'justify-center' : ''}`}
           style={{ borderColor: 'var(--border-color)' }}>
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-sm"
          style={{ backgroundColor: 'var(--accent-color)' }}
        >
          <GraduationCap size={20} className="text-white" />
        </div>
        {!isCompact && (
          <div className="min-w-0">
            <p className="font-bold text-sm leading-tight truncate">Student Life OS</p>
            <p className="text-xs opacity-60 truncate">{profile.semester}</p>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-2 py-4 space-y-1">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            title={isCompact ? label : undefined}
            className={({ isActive }) =>
              `nav-item group relative ${isCompact ? 'justify-center px-2 py-3' : 'px-3.5 py-2.5'} ${
                isActive ? 'nav-item-active shadow-xs' : 'hover:border-gray-200/90 dark:hover:border-gray-700/60'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && !isCompact && (
                  <span
                    className="absolute -left-2 top-2.5 bottom-2.5 w-1 rounded-r-full"
                    style={{ backgroundColor: 'var(--accent-color)' }}
                  />
                )}
                <Icon size={18} className={`shrink-0 transition-transform group-hover:scale-105 ${isActive ? 'text-current' : 'text-gray-500 dark:text-gray-400 group-hover:text-gray-900 dark:group-hover:text-white'}`} />
                {!isCompact && <span className="truncate">{label}</span>}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Profile footer */}
      <div className="px-3 py-3 border-t" style={{ borderColor: 'var(--border-color)' }}>
        <div className={`flex items-center gap-3 px-1 py-1 ${isCompact ? 'justify-center' : ''}`}>
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-xs shrink-0 shadow-xs"
            style={{ backgroundColor: 'var(--accent-color)' }}
          >
            {profile.name.charAt(0).toUpperCase()}
          </div>
          {!isCompact && (
            <div className="min-w-0">
              <p className="text-xs font-semibold truncate">{profile.name}</p>
              <p className="text-[11px] opacity-60 truncate">{profile.course}</p>
            </div>
          )}
        </div>
      </div>
    </aside>
  )
}
