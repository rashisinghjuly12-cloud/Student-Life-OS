import { NavLink } from 'react-router-dom'
import { LayoutDashboard, CalendarDays, BookOpen, FolderArchive, CheckSquare, Palette } from 'lucide-react'

const mobileNav = [
  { to: '/dashboard',   icon: LayoutDashboard, label: 'Home' },
  { to: '/timetable',   icon: CalendarDays,    label: 'Schedule' },
  { to: '/subjects',    icon: BookOpen,        label: 'Academics' },
  { to: '/documents',   icon: FolderArchive,   label: 'Docs' },
  { to: '/assignments', icon: CheckSquare,     label: 'Tasks' },
  { to: '/appearance',  icon: Palette,         label: 'Style' },
]

export default function MobileNav() {
  return (
    <nav
      className="md:hidden fixed bottom-0 left-0 right-0 border-t flex z-40 transition-colors backdrop-blur-md"
      style={{
        backgroundColor: 'var(--card-bg)',
        borderColor: 'var(--border-color)',
      }}
    >
      {mobileNav.map(({ to, icon: Icon, label }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) =>
            `flex-1 flex flex-col items-center gap-0.5 py-2 text-[10px] font-medium transition-colors ${
              isActive
                ? 'font-bold'
                : 'opacity-50'
            }`
          }
          style={({ isActive }) => ({
            color: isActive ? 'var(--accent-color)' : 'var(--text-secondary)',
          })}
        >
          <Icon size={18} />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
