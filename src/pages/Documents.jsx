import { useMemo, useRef, useState } from 'react'
import {
  Folder, FolderPlus, FileText, File, Image as ImageIcon, Upload,
  Download, Eye, Trash2, Edit3, Heart, Search, Plus, ChevronDown,
  ChevronRight, X
} from 'lucide-react'
import toast from 'react-hot-toast'
import useStore from '../store/useStore'
import { setDBItem, getDBItem, deleteDBItem } from '../utils/db'
import Modal from '../components/ui/Modal'
import EmptyState from '../components/ui/EmptyState'

const CATEGORIES = [
  'Lecture notes', 'Class notes', 'Teacher-provided material',
  'Previous-year question papers', 'Assignments', 'Practical files',
  'Reference books', 'Formula sheets', 'Revision material', 'Other',
]
const emptyForm = {
  title: '', subjectId: '', semester: '1st Semester', unit: '',
  category: 'Lecture notes', description: '', tags: '',
  fileType: 'pdf', fileName: '', fileSize: '', fileContent: '',
}
const folderColors = [
  { name: 'Amber', value: '#D97706', pale: '#FEF3C7' },
  { name: 'Blue', value: '#2563EB', pale: '#DBEAFE' },
  { name: 'Violet', value: '#7C3AED', pale: '#EDE9FE' },
  { name: 'Teal', value: '#0F766E', pale: '#CCFBF1' },
  { name: 'Rose', value: '#E11D48', pale: '#FFE4E6' },
  { name: 'Green', value: '#15803D', pale: '#DCFCE7' },
]

export default function Documents() {
  const { subjects, syllabi, documents, addDocument, updateDocument, deleteDocument, toggleFavoriteDocument } = useStore()
  const [search, setSearch] = useState('')
  const [subjectFilter, setSubjectFilter] = useState('All')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [favoritesOnly, setFavoritesOnly] = useState(false)
  const [folders, setFolders] = useState(() => {
    try { return JSON.parse(localStorage.getItem('student-life-custom-folders') || '[]') }
    catch { return [] }
  })
  const [folderModal, setFolderModal] = useState(false)
  const [folderName, setFolderName] = useState('')
  const [folderSubject, setFolderSubject] = useState('All')
  const [folderColor, setFolderColor] = useState(folderColors[0].value)
  const [openFolders, setOpenFolders] = useState({})
  const [openDocs, setOpenDocs] = useState({})
  const [uploadOpen, setUploadOpen] = useState(false)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [activeDoc, setActiveDoc] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [uploadFile, setUploadFile] = useState(null)
  const [busy, setBusy] = useState(false)
  const fileRef = useRef(null)

  const saveFolders = (next) => {
    setFolders(next)
    localStorage.setItem('student-life-custom-folders', JSON.stringify(next))
  }
  const getSubject = (id) => subjects.find((s) => s.id === id)
  const getIcon = (type) => {
    if (type === 'pdf') return <FileText size={17} className="text-rose-600" />
    if (['image', 'png', 'jpg', 'jpeg', 'webp'].includes(type)) return <ImageIcon size={17} className="text-sky-600" />
    return <File size={17} className="text-blue-600" />
  }
  const filtered = useMemo(() => documents.filter((doc) => {
    const q = search.trim().toLowerCase()
    return (subjectFilter === 'All' || doc.subjectId === subjectFilter)
      && (categoryFilter === 'All' || doc.category === categoryFilter)
      && (!favoritesOnly || doc.isFavorite)
      && (!q || [doc.title, doc.description, doc.fileName, doc.unit, ...(doc.tags || [])]
        .some((value) => String(value || '').toLowerCase().includes(q)))
  }).sort((a, b) => (a.title || '').localeCompare(b.title || '')), [documents, search, subjectFilter, categoryFilter, favoritesOnly])

  const createFolder = (e) => {
    e.preventDefault()
    if (!folderName.trim()) return toast.error('Enter a folder name.')
    const next = [...folders, {
      id: `folder-${Date.now()}`, name: folderName.trim(),
      subjectId: folderSubject === 'All' ? '' : folderSubject,
      color: folderColor, createdAt: Date.now(),
    }]
    saveFolders(next)
    setOpenFolders((prev) => ({ ...prev, [next[next.length - 1].id]: true }))
    setFolderName('')
    setFolderSubject('All')
    setFolderModal(false)
    toast.success('Folder created.')
  }

  const openUpload = (subjectId = '') => {
    setForm({ ...emptyForm, subjectId: subjectId || subjects[0]?.id || '' })
    setUploadFile(null)
    setUploadOpen(true)
  }
  const chooseFile = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 25 * 1024 * 1024) return toast.error('Maximum file size is 25 MB.')
    const ext = file.name.split('.').pop().toLowerCase()
    const fileType = ext === 'pdf' ? 'pdf' : ['png', 'jpg', 'jpeg', 'webp'].includes(ext) ? 'image' : ['txt', 'md'].includes(ext) ? 'txt' : ['doc', 'docx'].includes(ext) ? 'docx' : 'other'
    const fileSize = file.size >= 1024 * 1024 ? `${(file.size / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(file.size / 1024))} KB`
    setUploadFile(file)
    setForm((prev) => ({ ...prev, title: prev.title || file.name.replace(/\.[^/.]+$/, ''), fileName: file.name, fileSize, fileType }))
  }
  const submitUpload = async (e) => {
    e.preventDefault()
    if (!form.title.trim()) return toast.error('Enter a document title.')
    if (!uploadFile && !form.fileContent) return toast.error('Choose a file first.')
    setBusy(true)
    const id = `doc-${Date.now()}`
    try {
      let content = form.fileContent
      if (uploadFile) {
        if (form.fileType === 'txt') content = await uploadFile.text()
        else content = await new Promise((resolve, reject) => {
          const reader = new FileReader()
          reader.onload = (event) => resolve(event.target.result)
          reader.onerror = reject
          reader.readAsDataURL(uploadFile)
        })
        await setDBItem('documents', { id, content, name: uploadFile.name, type: uploadFile.type })
      }
      addDocument({
        id, title: form.title.trim(), subjectId: form.subjectId, semester: form.semester,
        unit: form.unit.trim(), category: form.category, description: form.description,
        tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
        fileType: form.fileType, fileName: form.fileName || 'document.pdf',
        fileSize: form.fileSize || '', fileContent: content,
      })
      setUploadOpen(false)
      toast.success('Document added.')
    } catch (error) {
      console.error(error)
      toast.error('Could not save the file. Please try again.')
    } finally { setBusy(false) }
  }
  const openPreview = async (doc) => {
    let current = doc
    if (!current.fileContent) {
      try {
        const stored = await getDBItem('documents', current.id)
        if (stored?.content) current = { ...current, fileContent: stored.content }
      } catch (error) { console.error(error) }
    }
    setActiveDoc(current)
    setPreviewOpen(true)
  }
  const download = (doc) => {
    if (!doc?.fileContent) return toast.error('File content is unavailable. Try opening the document first.')
    const a = document.createElement('a')
    if (doc.fileContent.startsWith('data:')) a.href = doc.fileContent
    else a.href = URL.createObjectURL(new Blob([doc.fileContent], { type: 'text/plain;charset=utf-8' }))
    a.download = doc.fileName || `${doc.title}.${doc.fileType || 'txt'}`
    document.body.appendChild(a); a.click(); a.remove()
    if (!doc.fileContent.startsWith('data:')) URL.revokeObjectURL(a.href)
  }
  const startEdit = (doc) => {
    setActiveDoc(doc)
    setForm({
      title: doc.title || '', subjectId: doc.subjectId || '', semester: doc.semester || '1st Semester',
      unit: doc.unit || '', category: doc.category || 'Lecture notes', description: doc.description || '',
      tags: (doc.tags || []).join(', '), fileType: doc.fileType || 'pdf',
      fileName: doc.fileName || '', fileSize: doc.fileSize || '', fileContent: doc.fileContent || '',
    })
    setEditOpen(true)
  }
  const submitEdit = (e) => {
    e.preventDefault()
    if (!form.title.trim() || !activeDoc) return
    updateDocument(activeDoc.id, {
      title: form.title.trim(), subjectId: form.subjectId, semester: form.semester,
      unit: form.unit.trim(), category: form.category, description: form.description,
      tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
    })
    setEditOpen(false); toast.success('Document details updated.')
  }
  const confirmDelete = async () => {
    if (!activeDoc) return
    deleteDocument(activeDoc.id)
    try { await deleteDBItem('documents', activeDoc.id) } catch (error) { console.error(error) }
    setDeleteOpen(false); setPreviewOpen(false); toast.success('Document deleted.')
  }
  const renderDocRow = (doc) => (
    <div key={doc.id} className="border-b last:border-b-0 border-slate-100 dark:border-slate-700/70">
      <div className="flex items-center gap-3 px-3 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800">{getIcon(doc.fileType)}</span>
        <button onClick={() => setOpenDocs((prev) => ({ ...prev, [doc.id]: !prev[doc.id] }))} className="min-w-0 flex-1 text-left">
          <span className="block truncate text-sm font-semibold text-slate-800 dark:text-slate-100">{doc.title}</span>
          {openDocs[doc.id] && <span className="mt-1 block text-xs text-slate-500">{doc.fileName} {doc.fileSize ? `· ${doc.fileSize}` : ''}{doc.unit ? ` · ${doc.unit}` : ''}</span>}
        </button>
        <button onClick={() => toggleFavoriteDocument(doc.id)} className={`rounded-lg p-2 hover:bg-rose-50 ${doc.isFavorite ? 'text-rose-500' : 'text-slate-400'}`} title="Toggle favourite"><Heart size={16} fill={doc.isFavorite ? 'currentColor' : 'none'} /></button>
        <button onClick={() => openPreview(doc)} className="rounded-lg p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20" title="Open document"><Eye size={16} /></button>
        <button onClick={async () => { let d = doc; if (!d.fileContent) { const saved = await getDBItem('documents', d.id); if (saved?.content) d = { ...d, fileContent: saved.content } } download(d) }} className="rounded-lg p-2 text-emerald-700 hover:bg-emerald-50 dark:hover:bg-emerald-900/20" title="Download"><Download size={16} /></button>
        <button onClick={() => startEdit(doc)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700" title="Edit"><Edit3 size={15} /></button>
        <button onClick={() => { setActiveDoc(doc); setDeleteOpen(true) }} className="rounded-lg p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20" title="Delete"><Trash2 size={15} /></button>
      </div>
    </div>
  )

  const formFields = (editing = false) => (
    <>
      {!editing && <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-600 p-4 text-center">
        <input ref={fileRef} type="file" accept=".pdf,.png,.jpg,.jpeg,.webp,.txt,.md,.doc,.docx" className="hidden" onChange={chooseFile} />
        <button type="button" onClick={() => fileRef.current?.click()} className="mx-auto flex items-center gap-2 rounded-xl bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-700 hover:bg-blue-100 dark:bg-blue-900/30 dark:text-blue-300"><Upload size={17} />{uploadFile ? uploadFile.name : 'Choose a document'}</button>
        <p className="mt-2 text-xs text-slate-500">PDF, image, text or Word file · Maximum 25 MB</p>
      </div>}
      <label className="block text-sm font-medium">Document title<input required className="input-field mt-1" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Unit 1 lecture notes" /></label>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-sm font-medium">Subject<select required className="input-field mt-1" value={form.subjectId} onChange={(e) => setForm({ ...form, subjectId: e.target.value })}><option value="">Select subject</option>{subjects.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.code})</option>)}</select></label>
        <label className="block text-sm font-medium">Category<select className="input-field mt-1" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></label>
      </div>
      <label className="block text-sm font-medium">Topic / unit<input className="input-field mt-1" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} placeholder="e.g. Matrices, Unit 2" /></label>
      <label className="block text-sm font-medium">Short note (optional)<textarea rows="2" className="input-field mt-1" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="A short note about this document" /></label>
      <label className="block text-sm font-medium">Tags (comma separated)<input className="input-field mt-1" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="Exam, formula, revision" /></label>
    </>
  )

  const groupedBySubject = subjects.filter((s) => subjectFilter === 'All' || s.id === subjectFilter).map((subject) => ({
    id: subject.id, name: subject.name, color: subject.color || '#2563EB',
    docs: filtered.filter((doc) => doc.subjectId === subject.id),
  })).filter((group) => group.docs.length > 0)
  const generalDocs = filtered.filter((doc) => !subjects.some((s) => s.id === doc.subjectId))

  return (
    <div className="page-container mx-auto max-w-7xl space-y-6 pb-24 md:pb-12">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="rounded-2xl bg-amber-100 p-3 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300"><Folder size={24} /></div>
          <h1 className="page-title text-2xl font-bold">Documents &amp; Study Materials</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setFolderModal(true)} className="inline-flex items-center gap-2 rounded-xl border border-violet-200 bg-violet-50 px-4 py-2.5 text-sm font-semibold text-violet-800 hover:bg-violet-100 dark:border-violet-800 dark:bg-violet-950/50 dark:text-violet-200"><FolderPlus size={17} /> Create Folder</button>
          <button onClick={() => openUpload()} className="inline-flex items-center gap-2 rounded-xl bg-amber-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-amber-800"><Plus size={18} /> Add Document</button>
        </div>
      </header>

      <section className="card flex flex-col gap-3 p-4 md:flex-row md:items-center">
        <div className="relative min-w-0 flex-1"><Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input value={search} onChange={(e) => setSearch(e.target.value)} className="input-field pl-10" placeholder="Search document titles or topics..." /></div>
        <select className="input-field md:w-56" value={subjectFilter} onChange={(e) => setSubjectFilter(e.target.value)}><option value="All">All subjects</option>{subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
        <select className="input-field md:w-52" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}><option value="All">All categories</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
        <button onClick={() => setFavoritesOnly(!favoritesOnly)} className={`rounded-xl border px-3 py-2 text-sm ${favoritesOnly ? 'border-rose-300 bg-rose-50 text-rose-700' : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'}`}><Heart size={15} className="mr-1 inline" fill={favoritesOnly ? 'currentColor' : 'none'} />Favourites</button>
      </section>

      <div className="space-y-5">
        {folders.filter((folder) => !folder.subjectId || subjectFilter === 'All' || folder.subjectId === subjectFilter).map((folder) => {
          const folderDocs = filtered.filter((doc) => doc.customFolderId === folder.id)
          const isOpen = !!openFolders[folder.id]
          return <section key={folder.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-center gap-3 px-4 py-3" style={{ backgroundColor: `${folder.color}14`, borderLeft: `4px solid ${folder.color}` }}>
              <button onClick={() => setOpenFolders((p) => ({ ...p, [folder.id]: !p[folder.id] }))} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                <span className="rounded-xl p-2" style={{ backgroundColor: `${folder.color}22`, color: folder.color }}><Folder size={20} /></span>
                <span className="min-w-0"><span className="block truncate font-bold text-slate-800 dark:text-slate-100">{folder.name}</span><span className="text-xs text-slate-500">{folderDocs.length} documents{folder.subjectId ? ` · ${getSubject(folder.subjectId)?.name || ''}` : ''}</span></span>
                {isOpen ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
              </button>
              <button onClick={() => openUpload(folder.subjectId)} className="rounded-lg p-2 text-slate-600 hover:bg-white/80 dark:text-slate-300" title="Add a document"><Plus size={18} /></button>
              <button onClick={() => { if (window.confirm(`Delete folder "${folder.name}"? Documents themselves will be kept.`)) saveFolders(folders.filter((f) => f.id !== folder.id)) }} className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600" title="Delete folder"><Trash2 size={16} /></button>
            </div>
            {isOpen && <div>{folderDocs.length ? folderDocs.map(renderDocRow) : <p className="px-5 py-5 text-sm text-slate-500">This folder is empty. Use + to add a document.</p>}</div>}
          </section>
        })}

        {groupedBySubject.map((group) => {
          const isOpen = openFolders[`subject-${group.id}`] !== false
          return <section key={group.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <button onClick={() => setOpenFolders((p) => ({ ...p, [`subject-${group.id}`]: !isOpen }))} className="flex w-full items-center gap-3 px-4 py-3 text-left" style={{ backgroundColor: `${group.color}12`, borderLeft: `4px solid ${group.color}` }}>
              <span className="rounded-xl p-2" style={{ backgroundColor: `${group.color}20`, color: group.color }}><Folder size={20} /></span>
              <span className="min-w-0 flex-1"><span className="block font-bold text-slate-800 dark:text-slate-100">{group.name}</span><span className="text-xs text-slate-500">{group.docs.length} documents · grouped by topic</span></span>
              {isOpen ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
            </button>
            {isOpen && [...new Set(group.docs.map((d) => d.unit?.trim() || 'Other topics'))].map((topic) => {
              const topicDocs = group.docs.filter((d) => (d.unit?.trim() || 'Other topics') === topic)
              const key = `topic-${group.id}-${topic}`
              const topicOpen = openFolders[key] !== false
              return <div key={key} className="border-t border-slate-100 dark:border-slate-800">
                <button onClick={() => setOpenFolders((p) => ({ ...p, [key]: !topicOpen }))} className="flex w-full items-center gap-2 bg-slate-50/80 px-4 py-2.5 text-left dark:bg-slate-800/40">
                  {topicOpen ? <ChevronDown size={15} className="text-slate-500" /> : <ChevronRight size={15} className="text-slate-500" />}
                  <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">{topic}</span>
                  <span className="ml-auto rounded-full bg-slate-200 px-2 py-0.5 text-[11px] text-slate-600 dark:bg-slate-700 dark:text-slate-300">{topicDocs.length}</span>
                </button>
                {topicOpen && topicDocs.map(renderDocRow)}
              </div>
            })}
          </section>
        })}

        {generalDocs.length > 0 && <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900"><div className="flex items-center gap-3 bg-slate-50 px-4 py-3 dark:bg-slate-800"><Folder size={20} className="text-slate-500" /><span className="font-bold">General documents</span></div>{generalDocs.map(renderDocRow)}</section>}
        {filtered.length === 0 && folders.length === 0 && <EmptyState icon={Folder} title="No documents found" description="Add your first document or create a folder to start organising your study materials." action={<button onClick={() => openUpload()} className="btn-primary mt-2 inline-flex items-center gap-2"><Plus size={16} /> Add Document</button>} />}
      </div>

      <Modal isOpen={folderModal} onClose={() => setFolderModal(false)} title="Create a folder">
        <form onSubmit={createFolder} className="space-y-4">
          <label className="block text-sm font-medium">Folder name<input autoFocus required className="input-field mt-1" value={folderName} onChange={(e) => setFolderName(e.target.value)} placeholder="e.g. Mid-sem revision" /></label>
          <label className="block text-sm font-medium">Optional subject<select className="input-field mt-1" value={folderSubject} onChange={(e) => setFolderSubject(e.target.value)}><option value="All">No specific subject</option>{subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
          <div><p className="mb-2 text-sm font-medium">Folder colour</p><div className="flex flex-wrap gap-3">{folderColors.map((c) => <button type="button" key={c.value} title={c.name} onClick={() => setFolderColor(c.value)} className={`h-9 w-9 rounded-full border-4 ${folderColor === c.value ? 'border-slate-800 dark:border-white' : 'border-transparent'}`} style={{ backgroundColor: c.value }} />)}</div></div>
          <div className="flex justify-end gap-2"><button type="button" onClick={() => setFolderModal(false)} className="btn-secondary">Cancel</button><button type="submit" className="btn-primary inline-flex items-center gap-2"><FolderPlus size={16} />Create folder</button></div>
        </form>
      </Modal>

      <Modal isOpen={uploadOpen} onClose={() => setUploadOpen(false)} title="Add a document" size="lg">
        <form onSubmit={submitUpload} className="space-y-4">{formFields()}<div className="flex justify-end gap-2"><button type="button" onClick={() => setUploadOpen(false)} className="btn-secondary">Cancel</button><button disabled={busy} type="submit" className="btn-primary">{busy ? 'Saving…' : 'Save document'}</button></div></form>
      </Modal>

      <Modal isOpen={editOpen} onClose={() => setEditOpen(false)} title="Edit document" size="lg">
        <form onSubmit={submitEdit} className="space-y-4">{formFields(true)}<div className="flex justify-end gap-2"><button type="button" onClick={() => setEditOpen(false)} className="btn-secondary">Cancel</button><button type="submit" className="btn-primary">Save changes</button></div></form>
      </Modal>

      <Modal isOpen={previewOpen} onClose={() => setPreviewOpen(false)} title={activeDoc?.title || 'Document preview'} size="xl">
        {activeDoc && <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3 dark:border-slate-700"><div className="flex items-center gap-2">{getIcon(activeDoc.fileType)}<span className="text-xs text-slate-500">{activeDoc.fileName} {activeDoc.fileSize ? `· ${activeDoc.fileSize}` : ''}</span></div><button onClick={() => download(activeDoc)} className="btn-primary inline-flex items-center gap-2"><Download size={15} />Download</button></div>
          <div className="min-h-[300px] overflow-auto rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-950">
            {activeDoc.fileType === 'image' && activeDoc.fileContent?.startsWith('data:') && <img src={activeDoc.fileContent} alt={activeDoc.title} className="mx-auto max-h-[60vh] object-contain" />}
            {(activeDoc.fileType === 'txt' || activeDoc.fileType === 'md') && <pre className="whitespace-pre-wrap text-sm">{activeDoc.fileContent}</pre>}
            {activeDoc.fileType === 'pdf' && activeDoc.fileContent?.startsWith('data:') && <iframe title={activeDoc.title} src={activeDoc.fileContent} className="h-[60vh] w-full rounded-lg" />}
            {activeDoc.fileType === 'pdf' && !activeDoc.fileContent?.startsWith('data:') && <p className="p-8 text-center text-sm text-slate-600">Preview is unavailable for this file. Try downloading it.</p>}
            {!['image', 'txt', 'md', 'pdf'].includes(activeDoc.fileType) && <p className="p-8 text-center text-sm text-slate-600">This file type may need to be downloaded to open.</p>}
          </div>
        </div>}
      </Modal>

      <Modal isOpen={deleteOpen} onClose={() => setDeleteOpen(false)} title="Delete document">
        <div className="space-y-4"><p className="text-sm text-slate-600 dark:text-slate-300">Delete “{activeDoc?.title}”? This cannot be undone.</p><div className="flex justify-end gap-2"><button onClick={() => setDeleteOpen(false)} className="btn-secondary">Cancel</button><button onClick={confirmDelete} className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700">Delete document</button></div></div>
      </Modal>
    </div>
  )
}
