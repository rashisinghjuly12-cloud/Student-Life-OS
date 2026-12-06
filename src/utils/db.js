// IndexedDB helper for Student Life OS
// Safely stores large files (PDFs, custom wallpapers, memory photos) without overflowing localStorage

const DB_NAME = 'student_life_os_db'
const DB_VERSION = 1
const STORES = ['wallpapers', 'documents', 'photos']

let dbPromise = null

export function getDB() {
  if (dbPromise) return dbPromise

  dbPromise = new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      console.warn('IndexedDB is not supported in this environment.')
      resolve(null)
      return
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION)

    request.onupgradeneeded = (event) => {
      const db = event.target.result
      STORES.forEach((storeName) => {
        if (!db.objectStoreNames.contains(storeName)) {
          db.createObjectStore(storeName, { keyPath: 'id' })
        }
      })
    }

    request.onsuccess = () => {
      resolve(request.result)
    }

    request.onerror = () => {
      console.error('IndexedDB open error:', request.error)
      resolve(null)
    }
  })

  return dbPromise
}

export async function setDBItem(storeName, item) {
  try {
    const db = await getDB()
    if (!db) return null
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite')
      const store = tx.objectStore(storeName)
      const req = store.put(item)
      req.onsuccess = () => resolve(item)
      req.onerror = () => reject(req.error)
    })
  } catch (err) {
    console.error(`Error saving to ${storeName}:`, err)
    return null
  }
}

export async function getDBItem(storeName, id) {
  try {
    const db = await getDB()
    if (!db) return null
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readonly')
      const store = tx.objectStore(storeName)
      const req = store.get(id)
      req.onsuccess = () => resolve(req.result || null)
      req.onerror = () => reject(req.error)
    })
  } catch (err) {
    console.error(`Error fetching from ${storeName}:`, err)
    return null
  }
}

export async function getAllDBItems(storeName) {
  try {
    const db = await getDB()
    if (!db) return []
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readonly')
      const store = tx.objectStore(storeName)
      const req = store.getAll()
      req.onsuccess = () => resolve(req.result || [])
      req.onerror = () => reject(req.error)
    })
  } catch (err) {
    console.error(`Error getting all from ${storeName}:`, err)
    return []
  }
}

export async function deleteDBItem(storeName, id) {
  try {
    const db = await getDB()
    if (!db) return false
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite')
      const store = tx.objectStore(storeName)
      const req = store.delete(id)
      req.onsuccess = () => resolve(true)
      req.onerror = () => reject(req.error)
    })
  } catch (err) {
    console.error(`Error deleting from ${storeName}:`, err)
    return false
  }
}
