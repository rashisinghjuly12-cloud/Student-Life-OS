import { useState } from 'react'
import {
  Plus, Edit3, Trash2, BookOpen, ChevronRight, Check, X,
  FolderArchive, FileText, Paperclip
} from 'lucide-react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import useStore from '../store/useStore'
import Modal from '../components/ui/Modal'
import EmptyState from '../components/ui/EmptyState'

const COLOR_OPTIONS = [
  '#7c3aed', '#06b6d4', '#10b981', '#f59e0b', '#ef4444',
  '#ec4899', '#8b5cf6', '#3b82f6', '#14b8a6', '#f97316'
]

const emptySubjectForm = { name: '', code: '', professor: '', credits: 3, color: COLOR_OPTIONS[0] }

export default function Subjects() {
  const {
    subjects,
    addSubject,
    updateSubject,
    deleteSubject,
    syllabi,
    addSyllabusTopic,
    toggleSyllabusTopic,
    deleteSyllabusTopic,
    documents,
    addDocument,
  } = useStore()

  const [addModalOpen, setAddModalOpen] = useState(false)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [syllabusModalOpen, setSyllabusModalOpen] = useState(false)
  const [selectedSubject, setSelectedSubject] = useState(null)
  const [form, setForm] = useState(emptySubjectForm)
  const [newTopic, setNewTopic] = useState('')
  const [syllabusActiveTab, setSyllabusActiveTab] = useState('topics')
  const [expandedTopicDocs, setExpandedTopicDocs] = useState(null)
  const [attachModalOpen, setAttachModalOpen] = useState(false)
  const [attachForm, setAttachForm] = useState({ title: '', unit: '', category: 'Lecture notes' })

  function openAdd() {
    setForm(emptySubjectForm)
    setAddModalOpen(true)
  }

  function openEdit(sub) {
    setSelectedSubject(sub)
    setForm({ name: sub.name, code: sub.code, professor: sub.professor, credits: sub.credits, color: sub.color })
    setEditModalOpen(true)
  }

  function openSyllabus(sub) {
    setSelectedSubject(sub)
    setSyllabusActiveTab('topics')
    setExpandedTopicDocs(null)
    setSyllabusModalOpen(true)
  }

  function handleAddSubmit(e) {
    e.preventDefault()
    if (!form.name.trim() || !form.code.trim()) {
      toast.error('Fill in subject name and code')
      return
    }
    addSubject({ ...form })
    toast.success('Subject added!')
    setAddModalOpen(false)
  }

  function handleEditSubmit(e) {
    e.preventDefault()
    if (!form.name.trim() || !form.code.trim()) {
      toast.error('Fill in subject name and code')
      return
    }
    updateSubject(selectedSubject.id, form)
    toast.success('Subject updated!')
    setEditModalOpen(false)
  }

  function handleAddTopic(e) {
    e.preventDefault()
    if (!newTopic.trim()) return
    addSyllabusTopic(selectedSubject.id, newTopic.trim())
    setNewTopic('')
    toast.success('Topic added!')
  }

  function handleDeleteSubject(id) {
    if (!window.confirm('Delete this subject?')) return
    deleteSubject(id)
    toast.success('Subject deleted!')
  }

  function handleAttachDocSubmit(e) {
    e.preventDefault()
    if (!attachForm.title.trim()) return

    addDocument({
      title: attachForm.title.trim(),
      subjectId: selectedSubject.id,
      semester: '1st Semester',
      unit: attachForm.unit,
      category: attachForm.category,
      description: `Study document attached to ${selectedSubject.name} — ${attachForm.unit}`,
      tags: ['Syllabus', selectedSubject.code],
      fileType: 'pdf',
      fileName: `${attachForm.title.trim().replace(/\s+/g, '_')}.pdf`,
      fileSize: '1.2 MB',
      fileContent: `Reference materials for ${attachForm.unit || selectedSubject.name}`,
    })

    toast.success(`Attached document${attachForm.unit ? ` to ${attachForm.unit}` : ''}!`)
    setAttachModalOpen(false)
    setAttachForm({ title: '', unit: '', category: 'Lecture notes' })
  }

  function SubjectFormFields() {
    return (
      <>
        <div>
          <label className="label">Subject Name</label>
          <input className="input-field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Mathematics I" required />
        </div>
        <div>
          <label className="label">Code</label>
          <input className="input-field" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder="e.g. MA101" required />
        </div>
        <div>
          <label className="label">Credits</label>
          <input type="number" min="1" max="8" className="input-field" value={form.credits} onChange={(e) => setForm({ ...form, credits: Number(e.target.value) })} />
        </div>
        <div>
          <label className="label">Professor</label>
          <input className="input-field" value={form.professor} onChange={(e) => setForm({ ...form, professor: e.target.value })} placeholder="e.g. Dr. Sharma" />
        </div>
        <div>
          <label className="label">Color</label>
          <div className="flex gap-2 flex-wrap">
            {COLOR_OPTIONS.map((c) => (
              <button key={c} type="button" onClick={() => setForm({ ...form, color: c })} className={`w-8 h-8 rounded-full transition-all ${form.color === c ? 'ring-2 ring-offset-2 ring-gray-400 dark:ring-offset-gray-800 scale-110' : 'hover:scale-105'}`} style={{ backgroundColor: c }} aria-label={`Choose ${c}`} />
            ))}
          </div>
        </div>
      </>
    )
  }

  return (
    <div className="page-container pb-20 md:pb-6">
      <div className="page-header">
        <div>
          <h1 className="page-title">Subjects</h1>
        </div>
        <div className="flex items-center gap-2">
          <Link to="/documents" className="btn-secondary text-xs flex items-center gap-1.5">
            <FolderArchive size={14} />
            <span className="hidden sm:inline">Documents ({documents.length})</span>
          </Link>
          <button onClick={openAdd} className="btn-primary flex items-center gap-2">
            <Plus size={16} /> Add Subject
          </button>
        </div>
      </div>

      {subjects.length === 0 ? (
        <EmptyState icon={BookOpen} title="No subjects yet" description="Add a subject to keep its study materials in one place." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {subjects.map((sub) => {
            const subDocs = documents.filter((d) => d.subjectId === sub.id)

            return (
              <div
                key={sub.id}
                className="card overflow-hidden border border-gray-200/90 dark:border-gray-700/80 shadow-sm hover:shadow-md transition-all flex flex-col"
              >
                <div className="h-1.5 w-full" style={{ backgroundColor: sub.color || COLOR_OPTIONS[0] }} />

                <div className="p-4 flex flex-col gap-4 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="font-bold text-gray-900 dark:text-white text-base break-words">
                        {sub.name}
                      </h3>
                      <p className="text-xs font-mono text-gray-500 dark:text-gray-400 mt-1">
                        {sub.code}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => openEdit(sub)}
                        className="p-2 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-500 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors"
                        title="Edit subject"
                        aria-label={`Edit ${sub.name}`}
                      >
                        <Edit3 size={15} />
                      </button>
                      <button
                        onClick={() => handleDeleteSubject(sub.id)}
                        className="p-2 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                        title="Delete subject"
                        aria-label={`Delete ${sub.name}`}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => openSyllabus(sub)}
                    className="w-full min-h-16 text-left p-3 rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50/70 dark:bg-indigo-950/30 hover:bg-indigo-100 dark:hover:bg-indigo-900/40 hover:border-indigo-400 transition-colors flex items-center justify-between gap-3"
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span className="w-9 h-9 rounded-lg bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 flex items-center justify-center shrink-0">
                        <BookOpen size={18} />
                      </span>
                      <span className="font-semibold text-sm text-gray-900 dark:text-white">
                        Study Materials
                      </span>
                    </span>
                    <span className="flex items-center gap-1 text-indigo-700 dark:text-indigo-300 shrink-0">
                      <span className="text-xs">{subDocs.length}</span>
                      <ChevronRight size={17} />
                    </span>
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Add Subject Modal */}
      <Modal isOpen={addModalOpen} onClose={() => setAddModalOpen(false)} title="Add Subject">
        <form onSubmit={handleAddSubmit} className="space-y-4">
          <SubjectFormFields />
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setAddModalOpen(false)} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" className="btn-primary flex-1">Add Subject</button>
          </div>
        </form>
      </Modal>

      {/* Edit Subject Modal */}
      <Modal isOpen={editModalOpen} onClose={() => setEditModalOpen(false)} title="Edit Subject">
        <form onSubmit={handleEditSubmit} className="space-y-4">
          <SubjectFormFields />
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setEditModalOpen(false)} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" className="btn-primary flex-1">Save Changes</button>
          </div>
        </form>
      </Modal>

      {/* Study Materials Modal */}
      <Modal isOpen={syllabusModalOpen} onClose={() => setSyllabusModalOpen(false)} title={selectedSubject?.name || 'Study Materials'} size="lg">
        {selectedSubject && (() => {
          const topics = syllabi[selectedSubject.id] || []
          const doneCount = topics.filter((t) => t.done).length
          const pct = topics.length > 0 ? Math.round((doneCount / topics.length) * 100) : 0
          const subDocs = documents.filter((d) => d.subjectId === selectedSubject.id)

          return (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">Syllabus</span>
                <span className="text-xs text-gray-500">{doneCount}/{topics.length} completed ({pct}%)</span>
              </div>

              <div className="h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                <div className="h-full bg-primary-500 rounded-full transition-all" style={{ width: `${pct}%` }} />
              </div>

              <div className="flex items-center gap-2 p-1 bg-gray-100 dark:bg-gray-800 rounded-xl">
                <button type="button" onClick={() => setSyllabusActiveTab('topics')} className={`flex-1 flex items-center justify-center gap-2 text-xs font-semibold py-2 px-3 rounded-lg ${syllabusActiveTab === 'topics' ? 'bg-white dark:bg-gray-700 text-primary-600 shadow-sm' : 'text-gray-600 dark:text-gray-400'}`}>
                  <BookOpen size={14} /> Units & Topics ({topics.length})
                </button>
                <button type="button" onClick={() => setSyllabusActiveTab('materials')} className={`flex-1 flex items-center justify-center gap-2 text-xs font-semibold py-2 px-3 rounded-lg ${syllabusActiveTab === 'materials' ? 'bg-white dark:bg-gray-700 text-primary-600 shadow-sm' : 'text-gray-600 dark:text-gray-400'}`}>
                  <FolderArchive size={14} /> Materials ({subDocs.length})
                </button>
              </div>

              {syllabusActiveTab === 'topics' && (
                <div className="space-y-3">
                  <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                    {topics.map((topic) => {
                      const topicDocs = subDocs.filter((d) => d.unit === topic.topic)
                      const isExpanded = expandedTopicDocs === topic.id

                      return (
                        <div key={topic.id} className="space-y-1">
                          <div className={`flex items-center gap-3 p-3 rounded-xl border ${topic.done ? 'bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/50' : 'bg-gray-50 dark:bg-gray-800/50 border-gray-200 dark:border-gray-700'}`}>
                            <button type="button" onClick={() => toggleSyllabusTopic(selectedSubject.id, topic.id)} className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 ${topic.done ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-gray-300 dark:border-gray-500'}`} aria-label={`Mark ${topic.topic} ${topic.done ? 'incomplete' : 'complete'}`}>
                              {topic.done && <Check size={12} />}
                            </button>
                            <span className={`flex-1 text-sm ${topic.done ? 'text-gray-400 line-through' : 'text-gray-800 dark:text-gray-200 font-medium'}`}>
                              {topic.topic}
                            </span>

                            {topicDocs.length > 0 ? (
                              <button type="button" onClick={() => setExpandedTopicDocs(isExpanded ? null : topic.id)} className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300">
                                <Paperclip size={12} /> {topicDocs.length} files
                              </button>
                            ) : (
                              <button type="button" onClick={() => { setAttachForm({ title: '', unit: topic.topic, category: 'Lecture notes' }); setAttachModalOpen(true) }} className="p-1.5 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-500 hover:text-primary-600" title="Attach study file">
                                <Paperclip size={13} />
                              </button>
                            )}

                            <button type="button" onClick={() => deleteSyllabusTopic(selectedSubject.id, topic.id)} className="p-1.5 rounded-lg text-gray-400 hover:text-red-500" title="Delete topic">
                              <X size={13} />
                            </button>
                          </div>

                          {isExpanded && topicDocs.length > 0 && (
                            <div className="pl-8 pr-2 py-1.5 space-y-1 bg-primary-50/50 dark:bg-primary-900/10 rounded-xl text-xs">
                              {topicDocs.map((td) => (
                                <div key={td.id} className="flex items-center justify-between p-2 rounded-lg bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 gap-2">
                                  <div className="flex items-center gap-1.5 min-w-0">
                                    <FileText size={13} className="text-red-500 shrink-0" />
                                    <span className="font-medium truncate">{td.title}</span>
                                    <span className="text-[10px] text-gray-400">({td.fileSize})</span>
                                  </div>
                                  <Link to="/documents" className="text-primary-600 hover:underline text-xs shrink-0">Open</Link>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )
                    })}
                    {topics.length === 0 && <p className="text-sm text-gray-400 text-center py-4">No syllabus units yet.</p>}
                  </div>

                  <form onSubmit={handleAddTopic} className="flex gap-2">
                    <input className="input-field flex-1" value={newTopic} onChange={(e) => setNewTopic(e.target.value)} placeholder="Add a unit or topic..." />
                    <button type="submit" className="btn-primary px-3" aria-label="Add unit"><Plus size={16} /></button>
                  </form>
                </div>
              )}

              {syllabusActiveTab === 'materials' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500">Materials for {selectedSubject.name}</span>
                    <button type="button" onClick={() => { setAttachForm({ title: '', unit: '', category: 'Lecture notes' }); setAttachModalOpen(true) }} className="btn-primary text-xs py-1.5 px-2.5 flex items-center gap-1">
                      <Plus size={12} /> Add Material
                    </button>
                  </div>

                  {subDocs.length === 0 ? (
                    <div className="py-8 text-center text-gray-400">
                      <FolderArchive size={30} className="mx-auto mb-2 opacity-50" />
                      <p className="text-xs">No study materials added yet.</p>
                      <button type="button" onClick={() => { setAttachForm({ title: '', unit: '', category: 'Lecture notes' }); setAttachModalOpen(true) }} className="btn-secondary text-xs mt-2">Add First Material</button>
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {subDocs.map((doc) => (
                        <div key={doc.id} className="p-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 flex items-center justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <p className="font-semibold text-sm text-gray-800 dark:text-gray-200 truncate">{doc.title}</p>
                            <p className="text-xs text-gray-400">{doc.category} · {doc.unit || 'General'} · {doc.fileSize}</p>
                          </div>
                          <Link to="/documents" className="btn-secondary text-xs py-1 px-2 shrink-0">Open</Link>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )
        })()}
      </Modal>

      {/* Attach Study Material Modal */}
      <Modal isOpen={attachModalOpen} onClose={() => setAttachModalOpen(false)} title="Add Study Material">
        <form onSubmit={handleAttachDocSubmit} className="space-y-4">
          <div>
            <label className="label">Material Name</label>
            <input className="input-field" placeholder="e.g. Unit Notes, Previous Year Questions" value={attachForm.title} onChange={(e) => setAttachForm({ ...attachForm, title: e.target.value })} required />
          </div>
          <div>
            <label className="label">Unit (optional)</label>
            <input className="input-field" value={attachForm.unit} onChange={(e) => setAttachForm({ ...attachForm, unit: e.target.value })} placeholder="e.g. Unit 1" />
          </div>
          <div>
            <label className="label">Category</label>
            <select className="input-field" value={attachForm.category} onChange={(e) => setAttachForm({ ...attachForm, category: e.target.value })}>
              <option>Lecture notes</option>
              <option>Class notes</option>
              <option>Teacher-provided material</option>
              <option>Previous-year question papers</option>
              <option>Formula sheets</option>
              <option>Revision material</option>
            </select>
          </div>
          <div className="flex gap-2 justify-end pt-2">
            <button type="button" onClick={() => setAttachModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">Save Material</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
