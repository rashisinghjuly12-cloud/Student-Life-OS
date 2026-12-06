import { useState, useEffect, useMemo, useRef } from 'react'
import {
  Palette, Image as ImageIcon, Type, Layout, Bookmark, Sparkles,
  Upload, Trash2, RotateCcw, Check, Heart, Sun, Moon, Laptop,
  Sliders, Search, ArrowRight, ShieldCheck, Undo2
} from 'lucide-react'
import toast from 'react-hot-toast'
import useStore from '../store/useStore'
import {
  COLOR_PALETTES,
  WALLPAPERS,
  WALLPAPER_CATEGORIES,
  FONT_OPTIONS,
  PRESETS
} from '../theme/themeData'
import { setDBItem, getDBItem, deleteDBItem } from '../utils/db'
import Modal from '../components/ui/Modal'
import Badge from '../components/ui/Badge'

export default function AppearanceStudio() {
  const {
    appearance,
    updateAppearance,
    applyPreset,
    saveCustomAppearance,
    deleteSavedAppearance,
    toggleFavoriteWallpaper,
    resetAppearance,
    profile,
  } = useStore()

  // Active sub-tab
  const [activeTab, setActiveTab] = useState('presets') // 'presets' | 'wallpapers' | 'colors' | 'typography' | 'layout' | 'saved'

  // Working copy state for "Undo Unsaved Changes" & draft preview
  const [draft, setDraft] = useState({ ...appearance })
  const [savedModalOpen, setSavedModalOpen] = useState(false)
  const [tuningModalOpen, setTuningModalOpen] = useState(false)
  const [selectedWallpaperForTuning, setSelectedWallpaperForTuning] = useState(null)
  const [newPresetName, setNewPresetName] = useState('')
  const [wallpaperSearch, setWallpaperSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [showOnlyFavorites, setShowOnlyFavorites] = useState(false)
  const fileInputRef = useRef(null)

  // Sync draft whenever store's appearance changes from external
  useEffect(() => {
    setDraft({ ...appearance })
  }, [appearance])

  // Computed palettes and active elements
  const currentPalette = useMemo(() => {
    return COLOR_PALETTES.find((p) => p.id === draft.paletteId) || COLOR_PALETTES[0]
  }, [draft.paletteId])

  const currentWallpaper = useMemo(() => {
    if (draft.wallpaperId === 'custom' && draft.customWallpaper) {
      return {
        id: 'custom',
        title: 'Custom Uploaded Wallpaper',
        url: draft.customWallpaper,
        fallbackGradient: 'linear-gradient(135deg, #1e1b4b, #3b82f6)',
      }
    }
    if (draft.wallpaperId === 'none') {
      return null
    }
    return WALLPAPERS.find((w) => w.id === draft.wallpaperId) || WALLPAPERS[0]
  }, [draft.wallpaperId, draft.customWallpaper])

  // Filtered wallpapers
  const filteredWallpapers = useMemo(() => {
    return WALLPAPERS.filter((w) => {
      const matchCat = selectedCategory === 'All' || w.category === selectedCategory
      const matchSearch =
        !wallpaperSearch ||
        w.title.toLowerCase().includes(wallpaperSearch.toLowerCase()) ||
        w.category.toLowerCase().includes(wallpaperSearch.toLowerCase())
      const matchFav = !showOnlyFavorites || (draft.favoriteWallpapers || []).includes(w.id)
      return matchCat && matchSearch && matchFav
    })
  }, [selectedCategory, wallpaperSearch, showOnlyFavorites, draft.favoriteWallpapers])

  // Handle immediate live update
  function applyDraftDirectly(updates) {
    const next = { ...draft, ...updates }
    setDraft(next)
    updateAppearance(updates)
  }

  // Handle custom wallpaper upload with IndexedDB
  async function handleFileUpload(e) {
    const file = e.target.files[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file (PNG, JPG, WebP).')
      return
    }

    if (file.size > 15 * 1024 * 1024) {
      toast.error('Image size should be below 15MB.')
      return
    }

    const reader = new FileReader()
    reader.onload = async (event) => {
      const dataUrl = event.target.result
      try {
        await setDBItem('wallpapers', { id: 'active-custom', dataUrl, name: file.name })
        applyDraftDirectly({
          wallpaperId: 'custom',
          customWallpaper: dataUrl,
        })
        setSelectedWallpaperForTuning({ title: 'Custom Uploaded Wallpaper' })
        setTuningModalOpen(true)
        toast.success('Custom wallpaper applied and stored safely in IndexedDB!')
      } catch (err) {
        toast.error('Failed to save image in browser database.')
      }
    }
    reader.readAsDataURL(file)
  }

  function handleRemoveWallpaper() {
    applyDraftDirectly({ wallpaperId: 'none', customWallpaper: null })
    toast.success('Wallpaper removed. Using clean solid background.')
  }

  function handleSavePresetSubmit(e) {
    e.preventDefault()
    if (!newPresetName.trim()) {
      toast.error('Please enter a name for your preset')
      return
    }
    saveCustomAppearance(newPresetName.trim())
    toast.success(`Saved appearance "${newPresetName}"!`)
    setNewPresetName('')
    setSavedModalOpen(false)
  }

  function handleUndoChanges() {
    setDraft({ ...appearance })
    toast('Reverted unsaved draft adjustments', { icon: '↩️' })
  }

  function handleResetAll() {
    resetAppearance()
    toast.success('Reset appearance to default settings!')
  }

  return (
    <div className="page-container pb-24 md:pb-12 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400">
              <Palette size={22} />
            </div>
            <div>
              <h1 className="page-title text-2xl font-bold">Personal Appearance Studio</h1>
              <p className="page-subtitle text-sm">
                Tailor your study space with wallpapers, bespoke palettes, typography, and card styles
              </p>
            </div>
          </div>
        </div>

        {/* Global Action Bar */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setSavedModalOpen(true)}
            className="btn-secondary text-xs flex items-center gap-1.5"
            title="Save current look"
          >
            <Bookmark size={14} />
            <span>Save Appearance</span>
          </button>
          <button
            onClick={handleUndoChanges}
            className="btn-secondary text-xs flex items-center gap-1.5"
            title="Undo changes"
          >
            <Undo2 size={14} />
            <span>Undo</span>
          </button>
          <button
            onClick={handleResetAll}
            className="p-2 rounded-xl text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
            title="Reset to default appearance"
          >
            <RotateCcw size={16} />
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-gray-200 dark:border-gray-800">
        {[
          { id: 'presets', label: 'Presets & Themes', icon: Sparkles },
          { id: 'wallpapers', label: 'Wallpapers & Backgrounds', icon: ImageIcon },
          { id: 'colors', label: 'Colour Palettes', icon: Palette },
          { id: 'typography', label: 'Fonts & Typography', icon: Type },
          { id: 'layout', label: 'Layout & Cards', icon: Layout },
          {
            id: 'saved',
            label: `My Saved (${draft.savedAppearances?.length || 0})`,
            icon: Bookmark,
          },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
              activeTab === id
                ? 'bg-primary-600 text-white shadow-sm'
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
            }`}
          >
            <Icon size={16} />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* TAB 1: PRESETS */}
      {activeTab === 'presets' && (
        <div className="space-y-4 animate-fade-in">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold">Ready-to-Use Personalisation Presets</h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                One-click complete aesthetics pairing wallpapers, fonts, palettes, and card styles
              </p>
            </div>
            <button
              onClick={() => setSavedModalOpen(true)}
              className="btn-primary text-xs flex items-center gap-1.5"
            >
              <Bookmark size={14} />
              <span>Save As New Preset</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {PRESETS.map((preset) => {
              const pal = COLOR_PALETTES.find((p) => p.id === preset.paletteId) || COLOR_PALETTES[0]
              const wall = WALLPAPERS.find((w) => w.id === preset.wallpaperId)
              const isSelected =
                draft.paletteId === preset.paletteId &&
                draft.wallpaperId === preset.wallpaperId &&
                draft.fontFamily === preset.fontFamily &&
                draft.cardStyle === preset.cardStyle

              return (
                <div
                  key={preset.id}
                  onClick={() => {
                    applyPreset(preset.id)
                    toast.success(`Applied "${preset.name}" preset!`)
                  }}
                  className={`card overflow-hidden cursor-pointer group hover:shadow-lg transition-all border-2 ${
                    isSelected
                      ? 'border-primary-500 ring-2 ring-primary-500/20'
                      : 'border-transparent hover:border-gray-200 dark:hover:border-gray-700'
                  }`}
                >
                  {/* Thumbnail Banner */}
                  <div className="h-28 relative overflow-hidden bg-gray-900">
                    {wall ? (
                      <img
                        src={wall.thumb}
                        alt={preset.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        onError={(e) => {
                          e.target.style.display = 'none'
                          e.target.parentNode.style.background = wall.fallbackGradient
                        }}
                      />
                    ) : (
                      <div
                        className="w-full h-full"
                        style={{ background: pal.preview[0] || '#111827' }}
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-white">
                      <span className="font-bold text-sm drop-shadow">{preset.name}</span>
                      {isSelected && (
                        <span className="bg-primary-500 text-white p-1 rounded-full text-xs">
                          <Check size={12} />
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Body */}
                  <div className="p-3.5 space-y-2">
                    <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2">
                      {preset.tagline}
                    </p>
                    <div className="flex items-center gap-1.5 pt-1">
                      {pal.preview.map((hex, i) => (
                        <div
                          key={i}
                          className="w-4 h-4 rounded-full border border-black/10 shadow-xs"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                      <span className="text-xs text-gray-400 ml-auto font-mono">
                        {preset.fontFamily.split(' ')[0]}
                      </span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* TAB 2: WALLPAPERS */}
      {activeTab === 'wallpapers' && (
        <div className="space-y-5 animate-fade-in">
          {/* Controls bar */}
          <div className="card p-4 space-y-3">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              {/* Search */}
              <div className="relative flex-1 max-w-md">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search wallpapers (mountains, library, space, neon...)"
                  className="input-field pl-9"
                  value={wallpaperSearch}
                  onChange={(e) => setWallpaperSearch(e.target.value)}
                />
              </div>

              {/* Upload & Solid options */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="btn-primary text-xs flex items-center gap-1.5"
                >
                  <Upload size={14} />
                  <span>Upload Wallpaper</span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />

                <button
                  onClick={handleRemoveWallpaper}
                  className="btn-secondary text-xs flex items-center gap-1.5"
                  title="Remove wallpaper and use clean background"
                >
                  <RotateCcw size={14} />
                  <span>Solid Background</span>
                </button>

                <button
                  onClick={() => {
                    setSelectedWallpaperForTuning(currentWallpaper)
                    setTuningModalOpen(true)
                  }}
                  className="btn-secondary text-xs flex items-center gap-1.5"
                  title="Adjust Opacity, Blur, and Scale"
                >
                  <Sliders size={14} />
                  <span>Adjust Settings</span>
                </button>

                <button
                  onClick={() => setShowOnlyFavorites(!showOnlyFavorites)}
                  className={`p-2 rounded-xl border text-xs flex items-center gap-1 transition-colors ${
                    showOnlyFavorites
                      ? 'border-red-400 bg-red-50 dark:bg-red-900/20 text-red-600'
                      : 'border-gray-200 dark:border-gray-700 text-gray-500'
                  }`}
                  title="Show Favorites"
                >
                  <Heart size={15} fill={showOnlyFavorites ? 'currentColor' : 'none'} />
                </button>
              </div>
            </div>

            {/* Category pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
              {WALLPAPER_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors ${
                    selectedCategory === cat
                      ? 'bg-primary-600 text-white font-medium'
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Wallpaper Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {filteredWallpapers.map((wall) => {
              const isSelected = draft.wallpaperId === wall.id
              const isFav = (draft.favoriteWallpapers || []).includes(wall.id)

              return (
                <div
                  key={wall.id}
                  onClick={() => {
                    applyDraftDirectly({ wallpaperId: wall.id, customWallpaper: null })
                    setSelectedWallpaperForTuning(wall)
                    setTuningModalOpen(true)
                    toast.success(`Wallpaper set to ${wall.title}`)
                  }}
                  className={`card overflow-hidden cursor-pointer group relative transition-all border-2 ${
                    isSelected
                      ? 'border-primary-500 ring-2 ring-primary-500/20'
                      : 'border-transparent hover:border-gray-300 dark:hover:border-gray-700'
                  }`}
                >
                  <div className="aspect-[4/3] bg-gray-900 relative overflow-hidden">
                    <img
                      src={wall.thumb}
                      alt={wall.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      onError={(e) => {
                        e.target.style.display = 'none'
                        e.target.parentNode.style.background = wall.fallbackGradient
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                    {/* Favorite button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        toggleFavoriteWallpaper(wall.id)
                      }}
                      className="absolute top-2 right-2 p-1.5 rounded-full bg-black/40 text-white hover:text-red-400 transition-colors"
                      title={isFav ? 'Unfavorite' : 'Favorite'}
                    >
                      <Heart size={13} fill={isFav ? '#ef4444' : 'none'} color={isFav ? '#ef4444' : 'white'} />
                    </button>

                    {isSelected && (
                      <div className="absolute bottom-2 right-2 bg-primary-600 text-white p-1 rounded-full shadow">
                        <Check size={12} />
                      </div>
                    )}
                  </div>
                  <div className="p-2">
                    <p className="text-xs font-medium truncate">{wall.title}</p>
                    <p className="text-[10px] text-gray-400 truncate">{wall.category}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* TAB 3: COLOUR COMBINATIONS */}
      {activeTab === 'colors' && (
        <div className="space-y-5 animate-fade-in">
          <div>
            <h2 className="text-lg font-bold">Coordinated Colour Combinations</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Harmonious palettes styling backgrounds, cards, typography, interactive states, and borders together
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {COLOR_PALETTES.map((palette) => {
              const isSelected = draft.paletteId === palette.id
              return (
                <div
                  key={palette.id}
                  onClick={() => {
                    applyDraftDirectly({ paletteId: palette.id, customColors: null })
                    toast.success(`Applied ${palette.name} palette!`)
                  }}
                  className={`card p-4 cursor-pointer hover:shadow-md transition-all border-2 ${
                    isSelected
                      ? 'border-primary-500 ring-2 ring-primary-500/20'
                      : 'border-transparent hover:border-gray-200 dark:hover:border-gray-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <h4 className="font-semibold text-sm">{palette.name}</h4>
                      <p className="text-xs text-gray-400 line-clamp-1">{palette.description}</p>
                    </div>
                    {isSelected && (
                      <span className="p-1 rounded-full bg-primary-600 text-white">
                        <Check size={12} />
                      </span>
                    )}
                  </div>

                  {/* Swatches */}
                  <div className="grid grid-cols-4 gap-1.5 h-12 rounded-xl overflow-hidden p-1 bg-gray-100 dark:bg-gray-800">
                    {palette.preview.map((hex, i) => (
                      <div
                        key={i}
                        className="rounded-lg h-full transition-transform hover:scale-105"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>

                  {/* Preview miniature button */}
                  <div className="flex items-center justify-between mt-3 pt-2 border-t border-gray-100 dark:border-gray-800 text-xs">
                    <span className="text-gray-400">Accent:</span>
                    <span
                      className="font-mono font-bold px-2 py-0.5 rounded text-white"
                      style={{ backgroundColor: palette.colors.accent }}
                    >
                      {palette.colors.accent}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Theme Mode Toggle (Light / Dark / System) */}
          <div className="card p-5">
            <h3 className="font-semibold text-sm mb-3">Color Mode Preference</h3>
            <div className="grid grid-cols-3 gap-3 max-w-md">
              {[
                { id: 'light', label: 'Light Mode', icon: Sun },
                { id: 'dark', label: 'Dark Mode', icon: Moon },
                { id: 'system', label: 'System Default', icon: Laptop },
              ].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => {
                    applyDraftDirectly({ themeMode: id })
                    toast.success(`Theme set to ${label}`)
                  }}
                  className={`p-3 rounded-xl border flex flex-col items-center gap-2 transition-all ${
                    draft.themeMode === id
                      ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 font-bold'
                      : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
                  }`}
                >
                  <Icon size={18} />
                  <span className="text-xs">{label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: FONTS & TYPOGRAPHY */}
      {activeTab === 'typography' && (
        <div className="space-y-5 animate-fade-in">
          <div>
            <h2 className="text-lg font-bold">Typography & Font Styling</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Curated reading styles tested for academic readability, diagrams, and code snippets
            </p>
          </div>

          {/* Font Size Adjuster */}
          <div className="card p-4 flex items-center justify-between flex-wrap gap-3">
            <div>
              <p className="font-semibold text-sm">Interface Text Size</p>
              <p className="text-xs text-gray-400">Scales all headings, notes, tables, and buttons</p>
            </div>
            <div className="flex items-center gap-2">
              {[
                { id: 'sm', label: 'Small' },
                { id: 'md', label: 'Default' },
                { id: 'lg', label: 'Large' },
              ].map(({ id, label }) => (
                <button
                  key={id}
                  onClick={() => {
                    applyDraftDirectly({ fontSize: id })
                    toast.success(`Font size: ${label}`)
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                    draft.fontSize === id
                      ? 'bg-primary-600 text-white font-bold'
                      : 'btn-secondary'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Font Family Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {FONT_OPTIONS.map((font) => {
              const isSelected = draft.fontFamily === font.id
              return (
                <div
                  key={font.id}
                  onClick={() => {
                    applyDraftDirectly({ fontFamily: font.id })
                    toast.success(`Font changed to ${font.name}`)
                  }}
                  className={`card p-5 cursor-pointer hover:shadow-md transition-all border-2 ${
                    isSelected
                      ? 'border-primary-500 ring-2 ring-primary-500/20'
                      : 'border-transparent hover:border-gray-200 dark:hover:border-gray-700'
                  }`}
                  style={{ fontFamily: font.family }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <h4 className="font-bold text-base">{font.name}</h4>
                      <Badge variant="default" className="text-[10px] mt-0.5">
                        {font.category}
                      </Badge>
                    </div>
                    {isSelected && (
                      <span className="p-1 rounded-full bg-primary-600 text-white">
                        <Check size={14} />
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-400 mb-3">{font.description}</p>
                  <div className="p-3 bg-gray-50 dark:bg-gray-800/60 rounded-xl text-sm border border-gray-100 dark:border-gray-700 leading-relaxed">
                    "{font.sample}"
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* TAB 5: LAYOUT & CARDS */}
      {activeTab === 'layout' && (
        <div className="space-y-5 animate-fade-in">
          <div>
            <h2 className="text-lg font-bold">Layout, Cards & Spacing</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Customize dashboard elevation, sidebar behavior, and motion preferences
            </p>
          </div>

          {/* Card Styles */}
          <div className="card p-5 space-y-3">
            <h3 className="font-semibold text-sm">Card Elevation & Style</h3>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              {[
                { id: 'standard', label: 'Standard', desc: 'Classic rounded-2xl with clean border' },
                { id: 'rounded', label: 'Extra Rounded', desc: 'Soft rounded-3xl smooth corners' },
                { id: 'elevated', label: 'Subtly Elevated', desc: 'Gentle floating depth shadow' },
                { id: 'glass', label: 'Translucent Glass', desc: 'Frosted blur backdrop-filter' },
              ].map(({ id, label, desc }) => (
                <button
                  key={id}
                  onClick={() => {
                    applyDraftDirectly({ cardStyle: id })
                    toast.success(`Card style: ${label}`)
                  }}
                  className={`p-3.5 rounded-2xl border text-left flex flex-col justify-between transition-all ${
                    draft.cardStyle === id
                      ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30 font-semibold'
                      : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800'
                  }`}
                >
                  <p className="text-sm font-bold">{label}</p>
                  <p className="text-xs text-gray-400 mt-1">{desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Sidebar & Accessibility */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Sidebar Style */}
            <div className="card p-5 space-y-3">
              <h3 className="font-semibold text-sm">Sidebar Layout</h3>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { id: 'standard', label: 'Standard Width', desc: 'Full labels & profile' },
                  { id: 'compact', label: 'Compact Slim', desc: 'Space-saving slim icon bar' },
                ].map(({ id, label, desc }) => (
                  <button
                    key={id}
                    onClick={() => {
                      applyDraftDirectly({ sidebarStyle: id })
                      toast.success(`Sidebar: ${label}`)
                    }}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      draft.sidebarStyle === id
                        ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30 font-semibold'
                        : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800'
                    }`}
                  >
                    <p className="text-xs font-bold">{label}</p>
                    <p className="text-[11px] text-gray-400 mt-0.5">{desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Reduced Motion & Spacing */}
            <div className="card p-5 space-y-3">
              <h3 className="font-semibold text-sm">Comfort & Accessibility</h3>
              <div className="space-y-2">
                <label className="flex items-center justify-between p-2.5 rounded-xl bg-gray-50 dark:bg-gray-800 cursor-pointer">
                  <div>
                    <p className="text-xs font-bold">Reduced Motion</p>
                    <p className="text-[11px] text-gray-400">Disable smooth transitions & animations</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={draft.reducedMotion || false}
                    onChange={(e) => applyDraftDirectly({ reducedMotion: e.target.checked })}
                    className="w-4 h-4 accent-primary-600 rounded"
                  />
                </label>

                <label className="flex items-center justify-between p-2.5 rounded-xl bg-gray-50 dark:bg-gray-800 cursor-pointer">
                  <div>
                    <p className="text-xs font-bold">Compact Card Spacing</p>
                    <p className="text-[11px] text-gray-400">Denser layout for small laptop screens</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={draft.cardSpacing === 'compact'}
                    onChange={(e) =>
                      applyDraftDirectly({ cardSpacing: e.target.checked ? 'compact' : 'comfortable' })
                    }
                    className="w-4 h-4 accent-primary-600 rounded"
                  />
                </label>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: MY SAVED APPEARANCES */}
      {activeTab === 'saved' && (
        <div className="space-y-4 animate-fade-in">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold">My Saved Appearances</h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Your custom created themes, like "Exam Mode" or "Midnight Study"
              </p>
            </div>
            <button
              onClick={() => setSavedModalOpen(true)}
              className="btn-primary text-xs flex items-center gap-1.5"
            >
              <Bookmark size={14} />
              <span>Save Current Theme</span>
            </button>
          </div>

          {!draft.savedAppearances || draft.savedAppearances.length === 0 ? (
            <div className="card p-10 text-center">
              <Bookmark size={36} className="text-gray-300 mx-auto mb-2" />
              <h4 className="font-semibold text-gray-700 dark:text-gray-300">No saved appearances yet</h4>
              <p className="text-xs text-gray-400 max-w-sm mx-auto mt-1 mb-4">
                Tweak your wallpaper, palette, and fonts, then click "Save Current Theme" to save your custom aesthetic!
              </p>
              <button
                onClick={() => setSavedModalOpen(true)}
                className="btn-primary text-xs mx-auto"
              >
                Save My First Look
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {draft.savedAppearances.map((saved) => (
                <div key={saved.id} className="card p-4 space-y-3 relative group">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-bold text-sm">{saved.name}</h4>
                      <p className="text-[11px] text-gray-400">
                        Saved on {new Date(saved.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        deleteSavedAppearance(saved.id)
                        toast.success('Deleted saved appearance')
                      }}
                      className="p-1 rounded text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <Badge variant="primary">{saved.paletteId}</Badge>
                    <Badge variant="default">{saved.fontFamily}</Badge>
                  </div>

                  <button
                    onClick={() => {
                      applyDraftDirectly(saved)
                      toast.success(`Applied "${saved.name}"!`)
                    }}
                    className="btn-primary w-full text-xs py-1.5 flex items-center justify-center gap-1.5"
                  >
                    <Check size={13} />
                    <span>Apply This Look</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Save Modal */}
      <Modal
        isOpen={savedModalOpen}
        onClose={() => setSavedModalOpen(false)}
        title="Save Current Appearance"
      >
        <form onSubmit={handleSavePresetSubmit} className="space-y-4">
          <div>
            <label className="label">Appearance Name</label>
            <input
              type="text"
              placeholder="e.g. My Exam Mode, Midnight Focus, Cozy Autumn..."
              className="input-field"
              value={newPresetName}
              onChange={(e) => setNewPresetName(e.target.value)}
              autoFocus
              required
            />
            <p className="text-xs text-gray-400 mt-1">
              Saves your current wallpaper, palette, fonts, and card styling.
            </p>
          </div>
          <div className="flex gap-2 justify-end pt-2">
            <button
              type="button"
              onClick={() => setSavedModalOpen(false)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Save Appearance
            </button>
          </div>
        </form>
      </Modal>

      {/* Wallpaper Tuning Settings Popup */}
      <Modal
        isOpen={tuningModalOpen}
        onClose={() => setTuningModalOpen(false)}
        title="Wallpaper Display Settings"
      >
        <div className="space-y-4">
          <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-100 dark:border-gray-700/60 flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">
              Active: <strong>{selectedWallpaperForTuning?.title || currentWallpaper?.title || 'Selected Wallpaper'}</strong>
            </span>
            <Badge variant="primary">Adjusting Live</Badge>
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="label text-xs font-semibold mb-0">Overlay Opacity</label>
                <span className="text-xs font-mono font-bold text-primary-600">{draft.wallpaperOpacity}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="80"
                value={draft.wallpaperOpacity}
                onChange={(e) => applyDraftDirectly({ wallpaperOpacity: Number(e.target.value) })}
                className="w-full accent-primary-600"
              />
              <p className="text-[11px] text-gray-400 mt-1">
                Subtle overlay preserves strong contrast and text readability.
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="label text-xs font-semibold mb-0">Background Blur</label>
                <span className="text-xs font-mono font-bold text-primary-600">{draft.wallpaperBlur}px</span>
              </div>
              <input
                type="range"
                min="0"
                max="16"
                value={draft.wallpaperBlur}
                onChange={(e) => applyDraftDirectly({ wallpaperBlur: Number(e.target.value) })}
                className="w-full accent-primary-600"
              />
              <p className="text-[11px] text-gray-400 mt-1">
                Softens wallpaper background to keep your dashboard clean.
              </p>
            </div>

            <div>
              <label className="label text-xs font-semibold mb-1.5">Position & Scale</label>
              <select
                className="input-field text-xs py-2"
                value={draft.wallpaperPosition}
                onChange={(e) => applyDraftDirectly({ wallpaperPosition: e.target.value })}
              >
                <option value="cover">Cover (Fill Screen)</option>
                <option value="contain">Contain (Fit in screen)</option>
                <option value="center">Center Natural</option>
                <option value="repeat">Tile Pattern</option>
              </select>
            </div>
          </div>

          <div className="flex gap-2 justify-end pt-3 border-t border-gray-100 dark:border-gray-800">
            <button
              type="button"
              onClick={() => setTuningModalOpen(false)}
              className="btn-primary text-xs py-2 px-5"
            >
              Done & Apply
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
