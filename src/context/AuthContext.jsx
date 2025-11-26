import { createContext, useContext, useState, useEffect } from 'react'
import { storage } from '../services/storage'

const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [currentProject, setCurrentProject] = useState(null)
  const [loading, setLoading] = useState(true)
  const [themeMode, setThemeMode] = useState('dark') // 'dark' or 'light'

  useEffect(() => {
    const session = storage.getSession()
    if (session) {
      setUser(session.user)
      if (session.projectId) {
        const project = storage.getProject(session.projectId)
        // Security Check: If project is "Branders", do NOT auto-load it.
        // Force user to re-select and enter key.
        if (project && !project.name.toLowerCase().includes('branders')) {
            setCurrentProject(project)
            // Apply theme
            if (project?.theme) {
                document.documentElement.style.setProperty('--color-primary', project.theme)
                document.documentElement.style.setProperty('--color-primary-light', project.theme + '80') 
            }
        }
      }
    }
    setLoading(false)
  }, [])

  const toggleTheme = () => {
    const newMode = themeMode === 'dark' ? 'light' : 'dark'
    setThemeMode(newMode)
    if (newMode === 'light') {
        document.documentElement.classList.add('light')
    } else {
        document.documentElement.classList.remove('light')
    }
  }

  const login = (email, password) => {
    const users = storage.getUsers()
    const foundUser = users.find(u => u.email === email && u.password === password)
    if (foundUser) {
      setUser(foundUser)
      storage.setSession({ user: foundUser, projectId: null })
      return true
    }
    return false
  }

  const register = (userData) => {
    const newUser = { ...userData, id: Date.now().toString() }
    storage.saveUser(newUser)
    
    // Check for legacy data migration
    if (storage.hasLegacyData()) {
        const project = {
            id: Date.now().toString() + '_legacy',
            ownerId: newUser.id,
            name: 'Branders (Legacy)',
            logo: '',
            theme: '#F0C300'
        }
        storage.saveProject(project)
        storage.migrateLegacyData(project.id)
        selectProject(project)
    }
    
    setUser(newUser)
    storage.setSession({ user: newUser, projectId: null })
    return true
  }

  const logout = () => {
    setUser(null)
    setCurrentProject(null)
    storage.setSession(null)
    // Reset theme
    document.documentElement.style.setProperty('--color-primary', '#F0C300')
    document.documentElement.classList.remove('light')
    setThemeMode('dark')
  }

  const selectProject = (project) => {
    setCurrentProject(project)
    storage.setSession({ user, projectId: project.id })
    if (project.theme) {
        document.documentElement.style.setProperty('--color-primary', project.theme)
        document.documentElement.style.setProperty('--color-primary-light', project.theme + '80') 
    }
  }
  
  const updateProject = (updates) => {
      if (!currentProject) return
      const updated = { ...currentProject, ...updates }
      storage.saveProject(updated)
      setCurrentProject(updated)
      if (updates.theme) {
        document.documentElement.style.setProperty('--color-primary', updates.theme)
        document.documentElement.style.setProperty('--color-primary-light', updates.theme + '80') 
      }
  }

  return (
    <AuthContext.Provider value={{ user, currentProject, login, register, logout, selectProject, updateProject, loading, themeMode, toggleTheme }}>
      {!loading && children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
