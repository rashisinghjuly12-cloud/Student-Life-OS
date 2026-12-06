import { useEffect, useMemo } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import useStore from './store/useStore'
import { COLOR_PALETTES, WALLPAPERS, FONT_OPTIONS } from './theme/themeData'
import Sidebar from './components/Layout/Sidebar'
import TopBar from './components/Layout/TopBar'
import MobileNav from './components/Layout/MobileNav'
import Dashboard from './pages/Dashboard'
import Timetable from './pages/Timetable'
import Subjects from './pages/Subjects'
import Documents from './pages/Documents'
import Assignments from './pages/Assignments'
import ExamPlanner from './pages/ExamPlanner'
import GpaCalculator from './pages/GpaCalculator'
import PomodoroTimer from './pages/PomodoroTimer'
import AppearanceStudio from './pages/AppearanceStudio'
import Settings from './pages/Settings'
import WelcomeSetupModal from './components/Setup/WelcomeSetupModal'

export default function App() {
  const { theme, appearance } = useStore((s) => ({
    theme: s.theme,
    appearance: s.appearance,
  }))

  // 1. Theme mode (light / dark / system)
  useEffect(() => {
    const root = document.documentElement
    const mode = appearance?.themeMode || theme || 'light'

    if (mode === 'system') {
      const media = window.matchMedia('(prefers-color-scheme: dark)')
      const applySystemTheme = () => {
        if (media.matches) {
          root.classList.add('dark')
        } else {
          root.classList.remove('dark')
        }
      }
      applySystemTheme()
      media.addEventListener('change', applySystemTheme)
      return () => media.removeEventListener('change', applySystemTheme)
    } else if (mode === 'dark') {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
  }, [theme, appearance?.themeMode])

  // 2. CSS Custom Variables based on Palette
  useEffect(() => {
    const root = document.documentElement
    const palette =
      COLOR_PALETTES.find((p) => p.id === appearance?.paletteId) || COLOR_PALETTES[0]
    const isDark = root.classList.contains('dark')

    const colors = palette.colors

    root.style.setProperty('--app-bg', isDark ? colors.bgDark : colors.bgLight)
    root.style.setProperty('--card-bg', isDark ? colors.cardDark : colors.cardLight)
    root.style.setProperty('--sidebar-bg', isDark ? colors.sidebarDark : colors.sidebarLight)
    root.style.setProperty('--text-primary', isDark ? colors.textPrimaryDark : colors.textPrimaryLight)
    root.style.setProperty('--text-secondary', isDark ? colors.textSecondaryDark : colors.textSecondaryLight)
    root.style.setProperty('--accent-color', colors.accent)
    root.style.setProperty('--accent-hover', colors.accentHover)
    root.style.setProperty('--accent-light', colors.accentLight)
    root.style.setProperty('--border-color', isDark ? colors.borderDark : colors.borderLight)
  }, [appearance?.paletteId, theme, appearance?.themeMode])

  // 3. Current Wallpaper
  const activeWallpaper = useMemo(() => {
    if (appearance?.wallpaperId === 'custom' && appearance?.customWallpaper) {
      return { url: appearance.customWallpaper }
    }
    if (appearance?.wallpaperId === 'none') {
      return null
    }
    return WALLPAPERS.find((w) => w.id === appearance?.wallpaperId) || WALLPAPERS[0]
  }, [appearance?.wallpaperId, appearance?.customWallpaper])

  // 4. Current Font
  const activeFont = useMemo(() => {
    return (
      FONT_OPTIONS.find((f) => f.id === appearance?.fontFamily)?.family ||
      "'Inter', system-ui, sans-serif"
    )
  }, [appearance?.fontFamily])

  const fontSizeClass =
    appearance?.fontSize === 'sm'
      ? 'text-scale-sm'
      : appearance?.fontSize === 'lg'
      ? 'text-scale-lg'
      : 'text-scale-md'

  return (
    <div
      className={`min-h-screen relative overflow-hidden transition-colors duration-300 ${fontSizeClass} ${
        appearance?.reducedMotion ? 'reduce-motion' : ''
      }`}
      style={{
        fontFamily: activeFont,
        backgroundColor: 'var(--app-bg)',
        color: 'var(--text-primary)',
      }}
    >
      {/* Background Wallpaper Layer */}
      {activeWallpaper && (
        <div
          className="fixed inset-0 pointer-events-none z-0 transition-all duration-500 ease-in-out"
          style={{
            backgroundImage: `url(${activeWallpaper.url})`,
            backgroundSize: appearance?.wallpaperPosition || 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: appearance?.wallpaperPosition === 'repeat' ? 'repeat' : 'no-repeat',
            opacity: (appearance?.wallpaperOpacity ?? 18) / 100,
            filter: `blur(${appearance?.wallpaperBlur ?? 2}px)`,
          }}
        />
      )}

      {/* Main Application Container */}
      <BrowserRouter>
        <div className="flex h-screen overflow-hidden relative z-10">
          {/* Sidebar (Desktop) */}
          <Sidebar />

          {/* Main Content Area */}
          <div className="flex-1 flex flex-col overflow-hidden min-w-0">
            <TopBar />
            <main className="flex-1 overflow-y-auto">
              <Routes>
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/timetable" element={<Timetable />} />
                <Route path="/subjects" element={<Subjects />} />
                <Route path="/documents" element={<Documents />} />
                <Route path="/assignments" element={<Assignments />} />
                <Route path="/exams" element={<ExamPlanner />} />
                <Route path="/gpa" element={<GpaCalculator />} />
                <Route path="/pomodoro" element={<PomodoroTimer />} />
                <Route path="/appearance" element={<AppearanceStudio />} />
                <Route path="/settings" element={<Settings />} />
              </Routes>
            </main>
            {/* Mobile Bottom Navigation */}
            <MobileNav />
          </div>
        </div>
      </BrowserRouter>

      {/* First-Time Welcome and Setup Modal */}
      <WelcomeSetupModal />

      <Toaster
        position="top-right"
        toastOptions={{
          className: 'dark:bg-gray-800 dark:text-white',
          duration: 3000,
          style: {
            borderRadius: '12px',
            boxShadow: '0 4px 24px rgba(0,0,0,0.12)',
            fontFamily: activeFont,
          },
        }}
      />
    </div>
  )
}
