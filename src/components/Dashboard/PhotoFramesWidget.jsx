import { useState, useRef, useEffect } from 'react'
import {
  Camera, Plus, Trash2, Pin, ChevronLeft, ChevronRight,
  Sparkles, Upload, Sliders, Palette, ZoomIn, Eye, EyeOff, RotateCcw
} from 'lucide-react'
import toast from 'react-hot-toast'
import useStore from '../../store/useStore'
import { setDBItem, deleteDBItem } from '../../utils/db'
import Modal from '../ui/Modal'
import Badge from '../ui/Badge'

const FRAME_DESIGNS = [
  { id: 'wood-oak', name: 'Oak Wood', class: 'frame-wood-oak', desc: 'Warm natural timber bevel' },
  { id: 'wood-walnut', name: 'Dark Walnut', class: 'frame-wood-walnut', desc: 'Rich mahogany with brass trim' },
  { id: 'polaroid', name: 'Polaroid Tape', class: 'frame-polaroid', desc: 'Classic white snapshot with tape' },
  { id: 'acrylic', name: 'Modern Acrylic', class: 'frame-acrylic', desc: 'Clear glass bevel reflection' },
  { id: 'metal-silver', name: 'Brushed Silver', class: 'frame-metal-silver', desc: 'Sleek aluminum studio frame' },
  { id: 'noir', name: 'Minimalist Noir', class: 'frame-noir', desc: 'Deep matte black gallery profile' },
]

const DEPTH_OPTIONS = [
  { id: 'realistic', label: 'Realistic Desk Stand', class: 'desk-stand-shadow-realistic' },
  { id: 'deep', label: 'Deep 3D Shadow', class: 'desk-stand-shadow-deep' },
  { id: 'subtle', label: 'Subtle Shadow', class: 'desk-stand-shadow-subtle' },
]

const SIZE_OPTIONS = [
  { id: 'compact', label: 'Compact (240px)', widthClass: 'max-w-[240px]' },
  { id: 'standard', label: 'Standard (280px)', widthClass: 'max-w-[280px]' },
  { id: 'wide', label: 'Spacious (320px)', widthClass: 'max-w-[320px]' },
]

const DEFAULT_PREFS = {
  style: 'wood-oak',
  depth: 'realistic',
  size: 'standard',
  showCaption: true,
  zoom: 1,
  panX: 0,
  panY: 0,
}

export default function PhotoFramesWidget() {
  const { photoFrames, addPhotoFrame, deletePhotoFrame, updatePhotoFrame, togglePinPhotoFrame } = useStore()

  const [currentIndex, setCurrentIndex] = useState(0)
  const [modalOpen, setModalOpen] = useState(false)
  const [designModalOpen, setDesignModalOpen] = useState(false)
  const [cropModalOpen, setCropModalOpen] = useState(false)
  const [viewMode, setViewMode] = useState('desk') // 'desk' | 'gallery'

  // Preferences saved locally
  const [prefs, setPrefs] = useState(() => {
    try {
      const saved = localStorage.getItem('studentlife_photo_frame_prefs')
      return saved ? { ...DEFAULT_PREFS, ...JSON.parse(saved) } : DEFAULT_PREFS
    } catch {
      return DEFAULT_PREFS
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem('studentlife_photo_frame_prefs', JSON.stringify(prefs))
    } catch (e) {
      console.error(e)
    }
  }, [prefs])

  const [form, setForm] = useState({
    title: '',
    caption: '',
    style: prefs.style,
    imageUrl: '',
    isPinned: true,
  })
  const [uploadFile, setUploadFile] = useState(null)
  const fileInputRef = useRef(null)
  const replaceInputRef = useRef(null)

  const displayPhotos = photoFrames.length > 0 ? photoFrames : []
  const currentPhoto = displayPhotos[currentIndex] || displayPhotos[0]

  function nextPhoto() {
    if (displayPhotos.length <= 1) return
    setCurrentIndex((prev) => (prev + 1) % displayPhotos.length)
  }

  function prevPhoto() {
    if (displayPhotos.length <= 1) return
    setCurrentIndex((prev) => (prev - 1 + displayPhotos.length) % displayPhotos.length)
  }

  function handleFileSelected(e) {
    const file = e.target.files[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file.')
      return
    }

    setUploadFile(file)
    const reader = new FileReader()
    reader.onload = (ev) => {
      setForm((prev) => ({
        ...prev,
        imageUrl: ev.target.result,
        // NEVER display filename as title! Default to friendly clean title
        title: prev.title.trim() ? prev.title : 'Campus Memory',
      }))
    }
    reader.readAsDataURL(file)
  }

  async function handleAddPhotoSubmit(e) {
    e.preventDefault()
    if (!form.imageUrl) {
      toast.error('Please upload an image.')
      return
    }

    const photoId = `pf-${Date.now()}`
    try {
      if (uploadFile) {
        await setDBItem('photos', {
          id: photoId,
          content: form.imageUrl,
          title: form.title,
        })
      }

      addPhotoFrame({
        id: photoId,
        title: form.title.trim() || 'Campus Memory',
        caption: form.caption.trim(),
        style: form.style || prefs.style,
        imageUrl: form.imageUrl,
        date: new Date().toISOString().split('T')[0],
        isPinned: form.isPinned,
      })

      toast.success('Added new memory frame to your study desk!')
      setModalOpen(false)
      setForm({ title: '', caption: '', style: prefs.style, imageUrl: '', isPinned: true })
      setUploadFile(null)
      setCurrentIndex(displayPhotos.length)
    } catch (err) {
      console.error(err)
      toast.error('Could not save photo frame.')
    }
  }

  function handleReplacePhoto(e) {
    const file = e.target.files[0]
    if (!file || !currentPhoto) return

    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image.')
      return
    }

    const reader = new FileReader()
    reader.onload = async (ev) => {
      const newUrl = ev.target.result
      try {
        await setDBItem('photos', {
          id: currentPhoto.id,
          content: newUrl,
          title: currentPhoto.title,
        })
        if (updatePhotoFrame) {
          updatePhotoFrame(currentPhoto.id, { imageUrl: newUrl })
        }
        toast.success('Desk photo replaced successfully!')
      } catch (err) {
        toast.error('Could not replace photo.')
      }
    }
    reader.readAsDataURL(file)
  }

  function handleDeletePhoto(id) {
    deletePhotoFrame(id)
    deleteDBItem('photos', id)
    toast.success('Memory frame removed.')
    if (currentIndex > 0) setCurrentIndex(currentIndex - 1)
  }

  // Active frame style info
  const activeStyleConfig =
    FRAME_DESIGNS.find((f) => f.id === (currentPhoto?.style || prefs.style)) || FRAME_DESIGNS[0]
  const activeDepthConfig =
    DEPTH_OPTIONS.find((d) => d.id === prefs.depth) || DEPTH_OPTIONS[0]
  const activeSizeConfig =
    SIZE_OPTIONS.find((s) => s.id === prefs.size) || SIZE_OPTIONS[1]

  return (
    <div className="card p-5 relative overflow-hidden">
      {/* Hidden File Input for Quick Replace */}
      <input
        ref={replaceInputRef}
        type="file"
        accept="image/*"
        onChange={handleReplacePhoto}
        className="hidden"
      />

      {/* Widget Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400">
            <Camera size={16} />
          </div>
          <div>
            <h3 className="font-bold text-sm text-gray-900 dark:text-white">Study Desk Photo Frame</h3>
            <p className="text-[11px] text-gray-400">3D desk view & campus memories</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setDesignModalOpen(true)}
            className="p-1.5 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors text-xs flex items-center gap-1"
            title="Personalize Frame Design"
          >
            <Palette size={14} />
            <span className="hidden sm:inline font-semibold">Design</span>
          </button>
          <button
            onClick={() => setViewMode(viewMode === 'desk' ? 'gallery' : 'desk')}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors text-xs"
            title={viewMode === 'desk' ? 'View Grid Gallery' : 'View Single Desk Frame'}
          >
            {viewMode === 'desk' ? 'All' : 'Desk'}
          </button>
          <button
            onClick={() => setModalOpen(true)}
            className="p-1.5 rounded-lg bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 hover:bg-primary-100 transition-colors"
            title="Add New Photo Frame"
          >
            <Plus size={15} />
          </button>
        </div>
      </div>

      {/* Main Frame Container */}
      {displayPhotos.length === 0 ? (
        <div className="py-10 text-center space-y-2.5">
          <Camera size={36} className="mx-auto text-gray-300 dark:text-gray-600" />
          <p className="text-xs font-semibold text-gray-600 dark:text-gray-300">Your Study Desk Photo Frame is Empty</p>
          <p className="text-[11px] text-gray-400 max-w-xs mx-auto">
            Place a 3D desk frame with your favourite campus snapshot, friends, or dream vision board.
          </p>
          <button
            onClick={() => setModalOpen(true)}
            className="btn-primary text-xs py-1.5 px-4 mt-1"
          >
            Add Desk Photo
          </button>
        </div>
      ) : viewMode === 'desk' ? (
        /* 3D Realistic Desk Frame View */
        <div className="flex flex-col items-center py-2">
          <div className={`w-full ${activeSizeConfig.widthClass} photo-frame-3d-wrapper relative group select-none`}>
            {/* The 3D Standing Frame */}
            <div
              className={`photo-frame-3d overflow-hidden relative cursor-pointer ${activeStyleConfig.class}`}
            >
              {/* Polaroid Tape Sticker */}
              {(currentPhoto.style === 'polaroid' || prefs.style === 'polaroid') && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-16 h-5 bg-amber-100/90 dark:bg-amber-200/80 backdrop-blur-xs border border-amber-200/80 shadow-xs rotate-[-1deg] z-20 pointer-events-none rounded-xs opacity-90" />
              )}

              {/* Photo Image with Crop/Zoom & Positioning */}
              <div className="aspect-[4/3] w-full overflow-hidden rounded bg-gray-950 relative shadow-inner">
                <img
                  src={currentPhoto.imageUrl}
                  alt={currentPhoto.title}
                  className="w-full h-full object-cover transition-transform duration-300"
                  style={{
                    transform: `scale(${prefs.zoom}) translate(${prefs.panX}px, ${prefs.panY}px)`,
                  }}
                />

                {/* Quick Frame Action Overlay */}
                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1.5 z-30">
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      replaceInputRef.current?.click()
                    }}
                    className="p-1.5 rounded-full bg-black/60 hover:bg-black/80 text-white backdrop-blur-md shadow-md text-xs transition-colors"
                    title="Replace Photo"
                  >
                    <Upload size={12} />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      setCropModalOpen(true)
                    }}
                    className="p-1.5 rounded-full bg-black/60 hover:bg-black/80 text-white backdrop-blur-md shadow-md text-xs transition-colors"
                    title="Crop / Zoom Image"
                  >
                    <ZoomIn size={12} />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      togglePinPhotoFrame(currentPhoto.id)
                    }}
                    className={`p-1.5 rounded-full shadow-md text-xs transition-colors backdrop-blur-md ${
                      currentPhoto.isPinned
                        ? 'bg-amber-500 text-white'
                        : 'bg-black/60 text-white'
                    }`}
                    title="Pin to Desk"
                  >
                    <Pin size={12} />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      handleDeletePhoto(currentPhoto.id)
                    }}
                    className="p-1.5 rounded-full bg-black/60 hover:bg-red-600 text-white backdrop-blur-md shadow-md text-xs transition-colors"
                    title="Remove Photo"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>

              {/* Caption Section (Toggable) */}
              {prefs.showCaption && (
                <div className="pt-2 px-1 text-center">
                  <p className="text-xs font-bold truncate text-gray-800 dark:text-gray-100">
                    {currentPhoto.title}
                  </p>
                  {currentPhoto.caption && (
                    <p className="text-[11px] text-gray-500 dark:text-gray-400 italic line-clamp-1 mt-0.5">
                      "{currentPhoto.caption}"
                    </p>
                  )}
                  <span className="text-[10px] text-gray-400 block mt-1 font-mono">
                    {currentPhoto.date}
                  </span>
                </div>
              )}
            </div>

            {/* Realistic 3D Desk Stand Shadow Projection */}
            <div className={`w-full ${activeDepthConfig.class}`} />
          </div>

          {/* Navigation Dots & Arrows */}
          {displayPhotos.length > 1 && (
            <div className="flex items-center justify-between w-full max-w-[280px] mt-4 pt-2 border-t border-gray-100 dark:border-gray-800">
              <button
                onClick={prevPhoto}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
                title="Previous photo"
              >
                <ChevronLeft size={16} />
              </button>
              <div className="flex gap-1.5 items-center">
                {displayPhotos.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentIndex(i)}
                    className={`h-1.5 rounded-full transition-all ${
                      currentIndex === i ? 'bg-primary-600 w-3' : 'bg-gray-300 dark:bg-gray-700 w-1.5'
                    }`}
                    title={`View photo ${i + 1}`}
                  />
                ))}
              </div>
              <button
                onClick={nextPhoto}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
                title="Next photo"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </div>
      ) : (
        /* Gallery Grid View */
        <div className="grid grid-cols-2 gap-3 max-h-72 overflow-y-auto p-1">
          {displayPhotos.map((photo, i) => (
            <div
              key={photo.id}
              onClick={() => {
                setCurrentIndex(i)
                setViewMode('desk')
              }}
              className="group relative rounded-xl overflow-hidden cursor-pointer border border-gray-200 dark:border-gray-700 shadow-xs hover:shadow-md transition-all"
            >
              <img
                src={photo.imageUrl}
                alt={photo.title}
                className="w-full h-24 object-cover group-hover:scale-105 transition-transform"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex flex-col justify-end p-2 text-white">
                <p className="text-[11px] font-bold truncate">{photo.title}</p>
                <p className="text-[9px] text-gray-300 truncate">{photo.style}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── 1. PERSONALIZE DESIGN MODAL ────────────────────────────────────── */}
      <Modal
        isOpen={designModalOpen}
        onClose={() => setDesignModalOpen(false)}
        title="Personalize Photo Frame Design"
      >
        <div className="space-y-4">
          {/* Frame Style Selection */}
          <div>
            <label className="label text-xs font-semibold mb-1.5">Frame Style & Material</label>
            <div className="grid grid-cols-2 gap-2">
              {FRAME_DESIGNS.map((st) => (
                <button
                  key={st.id}
                  onClick={() => setPrefs((p) => ({ ...p, style: st.id }))}
                  className={`p-2.5 rounded-xl border text-left transition-all ${
                    prefs.style === st.id
                      ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30 ring-1 ring-primary-500'
                      : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
                  }`}
                >
                  <p className="text-xs font-bold text-gray-900 dark:text-white">{st.name}</p>
                  <p className="text-[10px] text-gray-400">{st.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* 3D Depth & Stand Shadow */}
          <div>
            <label className="label text-xs font-semibold mb-1.5">3D Perspective Depth</label>
            <div className="grid grid-cols-3 gap-2">
              {DEPTH_OPTIONS.map((d) => (
                <button
                  key={d.id}
                  onClick={() => setPrefs((p) => ({ ...p, depth: d.id }))}
                  className={`p-2 rounded-xl border text-center transition-all ${
                    prefs.depth === d.id
                      ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30 font-semibold'
                      : 'border-gray-200 dark:border-gray-700'
                  }`}
                >
                  <p className="text-xs">{d.label.split(' ')[0]}</p>
                  <span className="text-[10px] text-gray-400">{d.label.split(' ').slice(1).join(' ')}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Size */}
          <div>
            <label className="label text-xs font-semibold mb-1.5">Desk Frame Size</label>
            <div className="grid grid-cols-3 gap-2">
              {SIZE_OPTIONS.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setPrefs((p) => ({ ...p, size: s.id }))}
                  className={`p-2 rounded-xl border text-center transition-all ${
                    prefs.size === s.id
                      ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30 font-semibold'
                      : 'border-gray-200 dark:border-gray-700'
                  }`}
                >
                  <p className="text-xs">{s.label.split(' ')[0]}</p>
                  <span className="text-[10px] text-gray-400">{s.label.split(' ')[1]}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Caption Visibility Toggle */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-100 dark:border-gray-700/60">
            <div>
              <p className="text-xs font-semibold text-gray-800 dark:text-gray-200">Show Caption & Title</p>
              <p className="text-[11px] text-gray-400">Display memory title and notes beneath the photo</p>
            </div>
            <button
              onClick={() => setPrefs((p) => ({ ...p, showCaption: !p.showCaption }))}
              className={`p-2 rounded-xl transition-colors ${
                prefs.showCaption
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-200 dark:bg-gray-700 text-gray-500'
              }`}
            >
              {prefs.showCaption ? <Eye size={16} /> : <EyeOff size={16} />}
            </button>
          </div>

          <div className="flex justify-end pt-2">
            <button
              onClick={() => setDesignModalOpen(false)}
              className="btn-primary text-xs py-2 px-5"
            >
              Done & Save
            </button>
          </div>
        </div>
      </Modal>

      {/* ── 2. CROP & ZOOM MODAL ────────────────────────────────────────────── */}
      <Modal
        isOpen={cropModalOpen}
        onClose={() => setCropModalOpen(false)}
        title="Crop & Zoom Photo"
      >
        <div className="space-y-4">
          <div className="aspect-[4/3] w-full max-w-[280px] mx-auto overflow-hidden rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-950 relative">
            {currentPhoto && (
              <img
                src={currentPhoto.imageUrl}
                alt="Crop preview"
                className="w-full h-full object-cover transition-transform"
                style={{
                  transform: `scale(${prefs.zoom}) translate(${prefs.panX}px, ${prefs.panY}px)`,
                }}
              />
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="label text-xs font-semibold mb-0">Zoom Level</label>
              <span className="text-xs font-mono text-primary-600">{Math.round(prefs.zoom * 100)}%</span>
            </div>
            <input
              type="range"
              min="1"
              max="2.5"
              step="0.05"
              value={prefs.zoom}
              onChange={(e) => setPrefs((p) => ({ ...p, zoom: parseFloat(e.target.value) }))}
              className="w-full accent-primary-600"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label text-xs font-semibold mb-1">Pan Horizontal</label>
              <input
                type="range"
                min="-40"
                max="40"
                value={prefs.panX}
                onChange={(e) => setPrefs((p) => ({ ...p, panX: parseInt(e.target.value) }))}
                className="w-full accent-primary-600"
              />
            </div>
            <div>
              <label className="label text-xs font-semibold mb-1">Pan Vertical</label>
              <input
                type="range"
                min="-40"
                max="40"
                value={prefs.panY}
                onChange={(e) => setPrefs((p) => ({ ...p, panY: parseInt(e.target.value) }))}
                className="w-full accent-primary-600"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <button
              onClick={() => setPrefs((p) => ({ ...p, zoom: 1, panX: 0, panY: 0 }))}
              className="btn-secondary text-xs flex items-center gap-1"
            >
              <RotateCcw size={12} /> Reset
            </button>
            <button
              onClick={() => setCropModalOpen(false)}
              className="btn-primary text-xs py-2 px-4"
            >
              Apply Crop
            </button>
          </div>
        </div>
      </Modal>

      {/* ── 3. ADD PHOTO MODAL ──────────────────────────────────────────────── */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Add Study Desk Memory">
        <form onSubmit={handleAddPhotoSubmit} className="space-y-4">
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl p-5 text-center cursor-pointer hover:border-primary-500 transition-colors"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileSelected}
              className="hidden"
            />
            {form.imageUrl ? (
              <div className="space-y-2">
                <img
                  src={form.imageUrl}
                  alt="Preview"
                  className="max-h-36 mx-auto rounded-lg object-contain shadow-sm"
                />
                <p className="text-xs text-primary-600 font-semibold">Click to choose a different photo</p>
              </div>
            ) : (
              <div>
                <Upload size={24} className="mx-auto text-primary-500 mb-1" />
                <p className="text-xs font-semibold">Upload photo from device</p>
                <p className="text-[10px] text-gray-400 mt-0.5">
                  Campus friends, goal vision board, family, or study motivation
                </p>
              </div>
            )}
          </div>

          <div>
            <label className="label">Photo Title</label>
            <input
              className="input-field"
              placeholder="e.g. Campus Lawn Study, Project Team, Graduation Dream"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="label">Handwritten Caption / Note</label>
            <input
              className="input-field"
              placeholder="e.g. Big things take focus and perseverance ✨"
              value={form.caption}
              onChange={(e) => setForm({ ...form, caption: e.target.value })}
            />
          </div>

          <div>
            <label className="label">Frame Style</label>
            <div className="grid grid-cols-2 gap-2">
              {FRAME_DESIGNS.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setForm({ ...form, style: st.id })}
                  className={`p-2.5 rounded-xl border text-left transition-all ${
                    form.style === st.id
                      ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30 ring-1 ring-primary-500'
                      : 'border-gray-200 dark:border-gray-700'
                  }`}
                >
                  <p className="text-xs font-bold">{st.name}</p>
                  <p className="text-[10px] text-gray-400">{st.desc}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-2 justify-end pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Pin to Desk
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
