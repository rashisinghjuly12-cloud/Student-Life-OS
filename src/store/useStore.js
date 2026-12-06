import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { PRESETS, COLOR_PALETTES } from '../theme/themeData'

// ─── Default sample data ────────────────────────────────────────────────────

const defaultSubjects = [
  { id: 's1', name: 'Mathematics I', code: 'MA101', credits: 4, professor: 'Dr. Sharma', color: '#7c3aed', attendance: { attended: 18, total: 22 } },
  { id: 's2', name: 'Physics', code: 'PH101', credits: 4, professor: 'Dr. Patel', color: '#06b6d4', attendance: { attended: 20, total: 24 } },
  { id: 's3', name: 'Programming in C', code: 'CS101', credits: 3, professor: 'Prof. Gupta', color: '#10b981', attendance: { attended: 15, total: 18 } },
  { id: 's4', name: 'Engineering Drawing', code: 'ME101', credits: 2, professor: 'Prof. Singh', color: '#f59e0b', attendance: { attended: 10, total: 14 } },
  { id: 's5', name: 'Communication Skills', code: 'HS101', credits: 2, professor: 'Dr. Rao', color: '#ef4444', attendance: { attended: 12, total: 16 } },
]

const defaultTimetable = [
  { id: 't1', subjectId: 's3', day: 'Monday', startTime: '09:00', endTime: '10:00', room: 'CS-101', type: 'Lecture' },
  { id: 't2', subjectId: 's1', day: 'Monday', startTime: '10:00', endTime: '11:00', room: 'LH-3', type: 'Lecture' },
  { id: 't3', subjectId: 's2', day: 'Monday', startTime: '11:00', endTime: '12:00', room: 'PH-Lab', type: 'Lecture' },
  { id: 't4', subjectId: 's3', day: 'Tuesday', startTime: '09:00', endTime: '10:00', room: 'CS-101', type: 'Lecture' },
  { id: 't5', subjectId: 's4', day: 'Tuesday', startTime: '10:00', endTime: '12:00', room: 'Draw-Hall', type: 'Lab' },
  { id: 't6', subjectId: 's1', day: 'Wednesday', startTime: '09:00', endTime: '10:00', room: 'LH-3', type: 'Tutorial' },
  { id: 't7', subjectId: 's2', day: 'Wednesday', startTime: '14:00', endTime: '17:00', room: 'PH-Lab', type: 'Lab' },
  { id: 't8', subjectId: 's5', day: 'Thursday', startTime: '11:00', endTime: '12:00', room: 'LH-5', type: 'Lecture' },
  { id: 't9', subjectId: 's3', day: 'Thursday', startTime: '14:00', endTime: '17:00', room: 'CS-Lab', type: 'Lab' },
  { id: 't10', subjectId: 's1', day: 'Friday', startTime: '09:00', endTime: '10:00', room: 'LH-3', type: 'Lecture' },
  { id: 't11', subjectId: 's5', day: 'Friday', startTime: '10:00', endTime: '11:00', room: 'LH-5', type: 'Lecture' },
  { id: 't12', subjectId: 's2', day: 'Saturday', startTime: '09:00', endTime: '10:00', room: 'PH-202', type: 'Tutorial' },
]

const defaultAssignments = [
  { id: 'a1', title: 'Matrix Operations Assignment', subjectId: 's1', dueDate: new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0], priority: 'High', status: 'Todo', description: 'Solve problems 1-15 from Chapter 3' },
  { id: 'a2', title: 'C Programming Lab Report', subjectId: 's3', dueDate: new Date(Date.now() + 1 * 86400000).toISOString().split('T')[0], priority: 'High', status: 'InProgress', description: 'Document all programs from Experiment 4' },
  { id: 'a3', title: 'Physics Practical File', subjectId: 's2', dueDate: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0], priority: 'Medium', status: 'Todo', description: 'Complete all 10 experiment write-ups' },
  { id: 'a4', title: 'Engineering Drawing Sheets', subjectId: 's4', dueDate: new Date(Date.now() - 1 * 86400000).toISOString().split('T')[0], priority: 'High', status: 'Done', description: 'Sheets 5 and 6 - Isometric projections' },
  { id: 'a5', title: 'Communication Skills Presentation', subjectId: 's5', dueDate: new Date(Date.now() + 5 * 86400000).toISOString().split('T')[0], priority: 'Medium', status: 'InProgress', description: 'Group presentation on technical communication' },
]

const defaultExams = [
  { id: 'e1', subjectId: 's1', date: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0], time: '09:00', venue: 'Exam Hall A', type: 'Mid-term' },
  { id: 'e2', subjectId: 's2', date: new Date(Date.now() + 16 * 86400000).toISOString().split('T')[0], time: '11:00', venue: 'Exam Hall B', type: 'Mid-term' },
  { id: 'e3', subjectId: 's3', date: new Date(Date.now() + 18 * 86400000).toISOString().split('T')[0], time: '09:00', venue: 'CS Block', type: 'Mid-term' },
  { id: 'e4', subjectId: 's4', date: new Date(Date.now() + 20 * 86400000).toISOString().split('T')[0], time: '14:00', venue: 'Exam Hall A', type: 'Mid-term' },
  { id: 'e5', subjectId: 's5', date: new Date(Date.now() + 22 * 86400000).toISOString().split('T')[0], time: '11:00', venue: 'LH Block', type: 'Mid-term' },
]

const defaultNotes = [
  { id: 'n1', title: 'Eigenvalues & Eigenvectors', subjectId: 's1', content: 'An eigenvalue λ and eigenvector v of a matrix A satisfies: Av = λv\n\nKey points:\n- Eigenvalues are found from det(A - λI) = 0\n- Each eigenvalue has at least one eigenvector\n- For an n×n matrix, there are at most n distinct eigenvalues\n\nExample: A = [[2,1],[1,2]] → λ₁=3, λ₂=1', pinned: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 'n2', title: 'Pointers in C', subjectId: 's3', content: 'A pointer is a variable that stores the memory address of another variable.\n\nDeclaration: int *ptr;\nAssignment: ptr = &variable;\nDereference: *ptr gives the value at that address\n\nCommon uses:\n- Dynamic memory allocation (malloc, free)\n- Passing arrays to functions\n- Building data structures like linked lists', pinned: false, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 'n3', title: 'Newtons Laws of Motion', subjectId: 's2', content: "1st Law: An object at rest stays at rest, and an object in motion stays in motion at constant velocity unless acted upon by a net external force.\n\n2nd Law: F = ma (Force = mass × acceleration)\n\n3rd Law: For every action, there is an equal and opposite reaction.\n\nApplications:\n- Calculating tension in strings\n- Analyzing inclined plane problems\n- Projectile motion", pinned: false, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
]

const defaultSyllabi = {
  s1: [
    { id: 'sy1', topic: 'Unit 1: Matrices and Determinants', done: true },
    { id: 'sy2', topic: 'Unit 2: Eigenvalues and Eigenvectors', done: true },
    { id: 'sy3', topic: 'Unit 3: Differential Calculus & Taylor Series', done: false },
    { id: 'sy4', topic: 'Unit 4: Integral Calculus & Multiple Integrals', done: false },
    { id: 'sy5', topic: 'Unit 5: First Order Differential Equations', done: false },
    { id: 'sy6', topic: 'Unit 6: Laplace Transforms and Applications', done: false },
  ],
  s2: [
    { id: 'sy7', topic: 'Unit 1: Mechanics & Newton’s Laws', done: true },
    { id: 'sy8', topic: 'Unit 2: Work, Energy and Conservation Theorems', done: true },
    { id: 'sy9', topic: 'Unit 3: Rotational Dynamics & Moment of Inertia', done: false },
    { id: 'sy10', topic: 'Unit 4: Simple Harmonic Motion & Damped Oscillations', done: false },
    { id: 'sy11', topic: 'Unit 5: Wave Optics & Laser Physics', done: false },
  ],
  s3: [
    { id: 'sy12', topic: 'Unit 1: C Syntax, Variables & Operators', done: true },
    { id: 'sy13', topic: 'Unit 2: Control Flow (if-else, switch, loops)', done: true },
    { id: 'sy14', topic: 'Unit 3: Modular Programming & Recursion', done: true },
    { id: 'sy15', topic: 'Unit 4: Arrays, 2D Arrays & Strings', done: false },
    { id: 'sy16', topic: 'Unit 5: Pointers & Dynamic Memory Allocation', done: false },
    { id: 'sy17', topic: 'Unit 6: Structures, Unions & File I/O', done: false },
  ],
  s4: [
    { id: 'sy18', topic: 'Unit 1: Drawing Instruments & Lettering Standards', done: true },
    { id: 'sy19', topic: 'Unit 2: Conic Sections & Cycloids', done: true },
    { id: 'sy20', topic: 'Unit 3: Orthographic Projections of Points & Lines', done: false },
    { id: 'sy21', topic: 'Unit 4: Isometric Projections & CAD Basics', done: false },
  ],
  s5: [
    { id: 'sy22', topic: 'Unit 1: Phonetics & Active Listening', done: true },
    { id: 'sy23', topic: 'Unit 2: Technical Reading Comprehension', done: true },
    { id: 'sy24', topic: 'Unit 3: Professional Email & Resume Writing', done: false },
    { id: 'sy25', topic: 'Unit 4: Group Discussion & Presentation Skills', done: false },
  ],
}

// Default Documents / Study Materials
const defaultDocuments = [
  {
    id: 'doc-1',
    title: 'Matrices & Eigenvalues Quick Formula Sheet',
    subjectId: 's1',
    semester: '1st Semester',
    unit: 'Unit 2: Eigenvalues and Eigenvectors',
    category: 'Formula sheets',
    description: 'Summary of characteristic equations, Cayley-Hamilton theorem, and diagonalisation rules.',
    tags: ['Formulas', 'Exam Prep', 'Calculus'],
    uploadDate: '2026-10-15',
    fileType: 'pdf',
    fileName: 'Matrices_Formula_Sheet.pdf',
    fileSize: '1.4 MB',
    isFavorite: true,
    fileContent: 'Calculus and Matrix formula summary for B.Tech CSE Semester 1...',
  },
  {
    id: 'doc-2',
    title: 'C Programming Pointers Master Handout',
    subjectId: 's3',
    semester: '1st Semester',
    unit: 'Unit 5: Pointers & Dynamic Memory Allocation',
    category: 'Lecture notes',
    description: 'Prof. Gupta’s comprehensive lecture notes covering pointers arithmetic, arrays of pointers, and malloc/calloc.',
    tags: ['C', 'Pointers', 'Memory', 'CS101'],
    uploadDate: '2026-10-18',
    fileType: 'pdf',
    fileName: 'CS101_Pointers_Lecture_Notes.pdf',
    fileSize: '2.8 MB',
    isFavorite: true,
    fileContent: 'Comprehensive guide to pointers, address-of operator, dereferencing and malloc...',
  },
  {
    id: 'doc-3',
    title: 'Physics Wave Optics PYQs (2020-2025)',
    subjectId: 's2',
    semester: '1st Semester',
    unit: 'Unit 5: Wave Optics & Laser Physics',
    category: 'Previous-year question papers',
    description: 'Previous 5 years of university mid-term and semester questions on interference and diffraction.',
    tags: ['PYQs', 'Physics', 'Important'],
    uploadDate: '2026-10-10',
    fileType: 'pdf',
    fileName: 'Physics_Optics_PYQ_Collection.pdf',
    fileSize: '3.1 MB',
    isFavorite: false,
    fileContent: 'Collection of 5-year university exam questions with step-by-step solutions...',
  },
  {
    id: 'doc-4',
    title: 'Isometric Projections BIS Cheat Sheet',
    subjectId: 's4',
    semester: '1st Semester',
    unit: 'Unit 4: Isometric Projections & CAD Basics',
    category: 'Reference books',
    description: 'BIS SP46 standards for first-angle and third-angle projection symbols and dimensioning.',
    tags: ['Drawing', 'Graphics', 'BIS'],
    uploadDate: '2026-10-12',
    fileType: 'image',
    fileName: 'Isometric_Projection_Guide.png',
    fileSize: '850 KB',
    isFavorite: false,
    fileContent: 'https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'doc-5',
    title: 'Resume & SOP Guidelines for Tech Internships',
    subjectId: 's5',
    semester: '1st Semester',
    unit: 'Unit 3: Professional Email & Resume Writing',
    category: 'Class notes',
    description: 'Key templates and actionable vocabulary for first-year technical resume building.',
    tags: ['Resume', 'Communication', 'Placement'],
    uploadDate: '2026-10-19',
    fileType: 'txt',
    fileName: 'Technical_Resume_Checklist.txt',
    fileSize: '24 KB',
    isFavorite: true,
    fileContent: `B.Tech CSE - Technical Resume Checklist:
1. Header: Name, College Email, GitHub profile, LinkedIn, Portfolio.
2. Education: B.Tech Computer Science (2024-2028), CGPA/SGPA, 12th & 10th score.
3. Technical Skills: Languages (C++, C, Python, JavaScript), Web (HTML/CSS, React), Tools (Git, Linux).
4. Academic Projects: Student Life OS, DSA Implementations.
5. Achievements & Hackathons.`,
  },
]

// Default Photo Frames / Study Desk Memories
const defaultPhotoFrames = [
  {
    id: 'pf-1',
    title: 'First Day at University Campus',
    caption: 'Beginning the engineering journey! 🚀',
    imageUrl: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=800&q=80',
    date: '2026-08-16',
    style: 'polaroid',
    isPinned: true,
  },
  {
    id: 'pf-2',
    title: 'Night Hackathon Project Sprint',
    caption: 'Coffee + Code + Teammates = Magic ☕💻',
    imageUrl: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=800&q=80',
    date: '2026-09-24',
    style: 'acrylic',
    isPinned: true,
  },
  {
    id: 'pf-3',
    title: 'Dream Tech Goal — Keep Pushing',
    caption: 'Consistently code 2 hours every day ✨',
    imageUrl: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=80',
    date: '2026-10-01',
    style: 'neon',
    isPinned: false,
  },
]

// Default Appearance settings
const defaultAppearance = {
  themeMode: 'light', // 'light' | 'dark' | 'system'
  paletteId: 'purple-midnight',
  customColors: null,
  wallpaperId: 'w-nature-mountains',
  customWallpaper: null,
  wallpaperOpacity: 18,
  wallpaperBlur: 2,
  wallpaperPosition: 'cover',
  fontFamily: 'Inter',
  fontSize: 'md', // 'sm' | 'md' | 'lg'
  sidebarStyle: 'standard', // 'standard' | 'compact'
  cardStyle: 'rounded', // 'standard' | 'rounded' | 'elevated' | 'glass'
  cardSpacing: 'comfortable', // 'comfortable' | 'compact'
  reducedMotion: false,
  favoriteWallpapers: ['w-nature-mountains', 'w-space-nebula', 'w-study-library-hall'],
  savedAppearances: [],
}

// ─── Zustand Store ────────────────────────────────────────────────────────────

const useStore = create(
  persist(
    (set, get) => ({
      // ── First-time Setup Wizard State ─────────────────────────────────────
      hasCompletedSetup: true,
      isSetupModalOpen: false,
      openSetupModal: () => set({ isSetupModalOpen: true }),
      closeSetupModal: () => set({ isSetupModalOpen: false }),
      setHasCompletedSetup: (val) => set({ hasCompletedSetup: val }),

      // ── User Profile ──────────────────────────────────────────────────────
      profile: {
        name: 'Student',
        course: 'B.Tech CSE',
        semester: '1st Semester',
        college: 'My University',
        rollNo: '2024CSE001',
      },
      setProfile: (profile) => set({ profile }),

      // Complete setup action
      completeSetup: ({ name, college, semester, selectedSubjects, presetId }) => {
        const updates = {}
        const currProfile = get().profile
        updates.profile = {
          ...currProfile,
          name: name?.trim() || currProfile.name || 'Student',
          college: college?.trim() || currProfile.college || 'My University',
          semester: semester || currProfile.semester || '1st Semester',
        }

        if (selectedSubjects && selectedSubjects.length > 0) {
          // Map to full subject schema with default attendance
          updates.subjects = selectedSubjects.map((s, idx) => ({
            id: s.id || `s${Date.now()}_${idx}`,
            name: s.name,
            code: s.code || `SUB${idx + 1}01`,
            credits: Number(s.credits) || 3,
            professor: s.professor || 'Course Instructor',
            color: s.color || '#7c3aed',
            attendance: s.attendance || { attended: 0, total: 0 },
          }))
        }

        updates.hasCompletedSetup = true
        updates.isSetupModalOpen = false

        set(updates)

        // Apply appearance preset if provided
        if (presetId) {
          get().applyPreset(presetId)
        }
      },

      // ── Theme (backward compatible + integrated with appearance) ─────────
      theme: 'light', // 'light' | 'dark'
      toggleTheme: () => {
        const next = get().theme === 'light' ? 'dark' : 'light'
        set((s) => ({
          theme: next,
          appearance: { ...s.appearance, themeMode: next },
        }))
      },
      setTheme: (theme) =>
        set((s) => ({
          theme,
          appearance: { ...s.appearance, themeMode: theme },
        })),

      // ── Appearance Studio Engine ──────────────────────────────────────────
      appearance: defaultAppearance,
      updateAppearance: (partial) =>
        set((s) => {
          const nextAppearance = { ...s.appearance, ...partial }
          // Synchronize legacy theme with appearance.themeMode
          let nextTheme = s.theme
          if (partial.themeMode && partial.themeMode !== 'system') {
            nextTheme = partial.themeMode
          }
          return { appearance: nextAppearance, theme: nextTheme }
        }),

      applyPreset: (presetId) => {
        const found = PRESETS.find((p) => p.id === presetId)
        if (!found) return
        set((s) => ({
          theme: found.themeMode || s.theme,
          appearance: {
            ...s.appearance,
            paletteId: found.paletteId,
            wallpaperId: found.wallpaperId,
            fontFamily: found.fontFamily,
            cardStyle: found.cardStyle,
            wallpaperOpacity: found.wallpaperOpacity ?? s.appearance.wallpaperOpacity,
            wallpaperBlur: found.wallpaperBlur ?? s.appearance.wallpaperBlur,
            themeMode: found.themeMode || s.appearance.themeMode,
          },
        }))
      },

      saveCustomAppearance: (name) => {
        const curr = get().appearance
        const newPreset = {
          id: `saved-${Date.now()}`,
          name: name || `My Theme ${curr.savedAppearances.length + 1}`,
          createdAt: new Date().toISOString(),
          paletteId: curr.paletteId,
          customColors: curr.customColors,
          wallpaperId: curr.wallpaperId,
          customWallpaper: curr.customWallpaper,
          wallpaperOpacity: curr.wallpaperOpacity,
          wallpaperBlur: curr.wallpaperBlur,
          wallpaperPosition: curr.wallpaperPosition,
          fontFamily: curr.fontFamily,
          fontSize: curr.fontSize,
          cardStyle: curr.cardStyle,
          sidebarStyle: curr.sidebarStyle,
          themeMode: curr.themeMode,
        }
        set((s) => ({
          appearance: {
            ...s.appearance,
            savedAppearances: [newPreset, ...s.appearance.savedAppearances],
          },
        }))
        return newPreset
      },

      deleteSavedAppearance: (id) =>
        set((s) => ({
          appearance: {
            ...s.appearance,
            savedAppearances: s.appearance.savedAppearances.filter((p) => p.id !== id),
          },
        })),

      toggleFavoriteWallpaper: (id) =>
        set((s) => {
          const favs = s.appearance.favoriteWallpapers || []
          const nextFavs = favs.includes(id)
            ? favs.filter((f) => f !== id)
            : [...favs, id]
          return { appearance: { ...s.appearance, favoriteWallpapers: nextFavs } }
        }),

      resetAppearance: () =>
        set({
          appearance: defaultAppearance,
          theme: 'light',
        }),

      // ── Documents & Study Materials ───────────────────────────────────────
      documents: defaultDocuments,
      addDocument: (doc) =>
        set((s) => ({
          documents: [
            {
              ...doc,
              id: doc.id || `doc-${Date.now()}`,
              uploadDate: doc.uploadDate || new Date().toISOString().split('T')[0],
              isFavorite: doc.isFavorite ?? false,
            },
            ...s.documents,
          ],
        })),
      updateDocument: (id, updates) =>
        set((s) => ({
          documents: s.documents.map((d) => (d.id === id ? { ...d, ...updates } : d)),
        })),
      deleteDocument: (id) =>
        set((s) => ({
          documents: s.documents.filter((d) => d.id !== id),
        })),
      toggleFavoriteDocument: (id) =>
        set((s) => ({
          documents: s.documents.map((d) =>
            d.id === id ? { ...d, isFavorite: !d.isFavorite } : d
          ),
        })),

      // ── Photo Frames & Study Desk Memories ────────────────────────────────
      photoFrames: defaultPhotoFrames,
      addPhotoFrame: (photo) =>
        set((s) => ({
          photoFrames: [
            {
              ...photo,
              id: photo.id || `pf-${Date.now()}`,
              date: photo.date || new Date().toISOString().split('T')[0],
              style: photo.style || 'polaroid',
              isPinned: photo.isPinned ?? false,
            },
            ...s.photoFrames,
          ],
        })),
      updatePhotoFrame: (id, updates) =>
        set((s) => ({
          photoFrames: s.photoFrames.map((p) => (p.id === id ? { ...p, ...updates } : p)),
        })),
      deletePhotoFrame: (id) =>
        set((s) => ({
          photoFrames: s.photoFrames.filter((p) => p.id !== id),
        })),
      togglePinPhotoFrame: (id) =>
        set((s) => ({
          photoFrames: s.photoFrames.map((p) =>
            p.id === id ? { ...p, isPinned: !p.isPinned } : p
          ),
        })),

      // ── Subjects ──────────────────────────────────────────────────────────
      subjects: defaultSubjects,
      setSubjects: (subjects) => set({ subjects }),
      addSubject: (subject) =>
        set((s) => ({ subjects: [...s.subjects, { ...subject, id: `s${Date.now()}` }] })),
      updateSubject: (id, updates) =>
        set((s) => ({ subjects: s.subjects.map((sub) => (sub.id === id ? { ...sub, ...updates } : sub)) })),
      deleteSubject: (id) =>
        set((s) => ({ subjects: s.subjects.filter((sub) => sub.id !== id) })),
      updateAttendance: (subjectId, attended, total) =>
        set((s) => ({
          subjects: s.subjects.map((sub) =>
            sub.id === subjectId ? { ...sub, attendance: { attended, total } } : sub
          ),
        })),

      // ── Syllabus ──────────────────────────────────────────────────────────
      syllabi: defaultSyllabi,
      addSyllabusTopic: (subjectId, topic) =>
        set((s) => ({
          syllabi: {
            ...s.syllabi,
            [subjectId]: [
              ...(s.syllabi[subjectId] || []),
              { id: `sy${Date.now()}`, topic, done: false },
            ],
          },
        })),
      toggleSyllabusTopic: (subjectId, topicId) =>
        set((s) => ({
          syllabi: {
            ...s.syllabi,
            [subjectId]: s.syllabi[subjectId].map((t) =>
              t.id === topicId ? { ...t, done: !t.done } : t
            ),
          },
        })),
      deleteSyllabusTopic: (subjectId, topicId) =>
        set((s) => ({
          syllabi: {
            ...s.syllabi,
            [subjectId]: s.syllabi[subjectId].filter((t) => t.id !== topicId),
          },
        })),

      // ── Timetable ─────────────────────────────────────────────────────────
      timetable: defaultTimetable,
      addSlot: (slot) =>
        set((s) => ({ timetable: [...s.timetable, { ...slot, id: `t${Date.now()}` }] })),
      updateSlot: (id, updates) =>
        set((s) => ({ timetable: s.timetable.map((sl) => (sl.id === id ? { ...sl, ...updates } : sl)) })),
      deleteSlot: (id) =>
        set((s) => ({ timetable: s.timetable.filter((sl) => sl.id !== id) })),

      // ── Assignments ───────────────────────────────────────────────────────
      assignments: defaultAssignments,
      addAssignment: (assignment) =>
        set((s) => ({ assignments: [...s.assignments, { ...assignment, id: `a${Date.now()}` }] })),
      updateAssignment: (id, updates) =>
        set((s) => ({ assignments: s.assignments.map((a) => (a.id === id ? { ...a, ...updates } : a)) })),
      deleteAssignment: (id) =>
        set((s) => ({ assignments: s.assignments.filter((a) => a.id !== id) })),
      moveAssignment: (id, status) =>
        set((s) => ({ assignments: s.assignments.map((a) => (a.id === id ? { ...a, status } : a)) })),


      // ── Exams ─────────────────────────────────────────────────────────────
      exams: defaultExams,
      addExam: (exam) =>
        set((s) => ({ exams: [...s.exams, { ...exam, id: `e${Date.now()}` }] })),
      updateExam: (id, updates) =>
        set((s) => ({ exams: s.exams.map((e) => (e.id === id ? { ...e, ...updates } : e)) })),
      deleteExam: (id) =>
        set((s) => ({ exams: s.exams.filter((e) => e.id !== id) })),

      // ── GPA / Grades ──────────────────────────────────────────────────────
      grades: [],
      setGrades: (grades) => set({ grades }),
      addGrade: (grade) =>
        set((s) => ({ grades: [...s.grades, { ...grade, id: `g${Date.now()}` }] })),
      updateGrade: (id, updates) =>
        set((s) => ({ grades: s.grades.map((g) => (g.id === id ? { ...g, ...updates } : g)) })),
      deleteGrade: (id) =>
        set((s) => ({ grades: s.grades.filter((g) => g.id !== id) })),

      // ── Pomodoro ──────────────────────────────────────────────────────────
      pomodoroSettings: {
        workMinutes: 25,
        shortBreakMinutes: 5,
        longBreakMinutes: 15,
        sessionsBeforeLongBreak: 4,
      },
      setPomodoroSettings: (settings) => set({ pomodoroSettings: settings }),
      studySessions: [], // { date, minutes, subjectId }
      logStudySession: (session) =>
        set((s) => ({
          studySessions: [
            ...s.studySessions,
            { ...session, id: `ss${Date.now()}`, date: new Date().toISOString() },
          ],
        })),

      // ── Reset ──────────────────────────────────────────────────────────────
      resetAll: () =>
        set({
          subjects: defaultSubjects,
          timetable: defaultTimetable,
          assignments: defaultAssignments,
          notes: defaultNotes,
          exams: defaultExams,
          syllabi: defaultSyllabi,
          documents: defaultDocuments,
          photoFrames: defaultPhotoFrames,
          grades: [],
          studySessions: [],
          appearance: defaultAppearance,
          theme: 'light',
          profile: {
            name: 'Student',
            course: 'B.Tech CSE',
            semester: '1st Semester',
            college: 'My University',
            rollNo: '2024CSE001',
          },
        }),

      // ── Helpers ───────────────────────────────────────────────────────────
      getSubjectById: (id) => get().subjects.find((s) => s.id === id),
      getDocumentsBySubject: (subId) => get().documents.filter((d) => d.subjectId === subId),
      getDocumentsByUnit: (subId, unitName) =>
        get().documents.filter((d) => d.subjectId === subId && d.unit === unitName),
    }),
    {
      name: 'student-life-os-storage',
      version: 2,
    }
  )
)

export default useStore
