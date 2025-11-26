const STORAGE_KEYS = {
  USERS: 'saas_users',
  PROJECTS: 'saas_projects',
  CURRENT_SESSION: 'saas_session',
  // Legacy keys for migration
  LEGACY_PROSPECTS: 'branders_prospects',
  LEGACY_SALES: 'branders_sales',
  LEGACY_PAYMENTS: 'branders_payments'
}

export const storage = {
  // --- Auth & Session ---
  getUsers: () => JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]'),
  
  saveUser: (user) => {
    const users = storage.getUsers()
    const index = users.findIndex(u => u.id === user.id)
    if (index >= 0) users[index] = user
    else users.push(user)
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users))
  },

  getSession: () => JSON.parse(localStorage.getItem(STORAGE_KEYS.CURRENT_SESSION) || 'null'),
  
  setSession: (session) => {
    if (session) localStorage.setItem(STORAGE_KEYS.CURRENT_SESSION, JSON.stringify(session))
    else localStorage.removeItem(STORAGE_KEYS.CURRENT_SESSION)
  },

  // --- Projects ---
  getProjects: (userId) => {
    const allProjects = JSON.parse(localStorage.getItem(STORAGE_KEYS.PROJECTS) || '[]')
    return allProjects.filter(p => p.ownerId === userId)
  },

  getProject: (projectId) => {
    const allProjects = JSON.parse(localStorage.getItem(STORAGE_KEYS.PROJECTS) || '[]')
    return allProjects.find(p => p.id === projectId)
  },

  saveProject: (project) => {
    const allProjects = JSON.parse(localStorage.getItem(STORAGE_KEYS.PROJECTS) || '[]')
    const index = allProjects.findIndex(p => p.id === project.id)
    if (index >= 0) allProjects[index] = project
    else allProjects.push(project)
    localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(allProjects))
  },

  // --- Scoped Data Access (Low Level) ---
  getData: (projectId, collection) => {
    const key = `project_${projectId}_${collection}`
    return JSON.parse(localStorage.getItem(key) || '[]')
  },

  saveData: (projectId, collection, item) => {
    const key = `project_${projectId}_${collection}`
    const items = storage.getData(projectId, collection)
    const index = items.findIndex(i => i.id === item.id)
    if (index >= 0) items[index] = item
    else items.push(item)
    localStorage.setItem(key, JSON.stringify(items))
  },

  deleteData: (projectId, collection, itemId) => {
    const key = `project_${projectId}_${collection}`
    const items = storage.getData(projectId, collection).filter(i => i.id !== itemId)
    localStorage.setItem(key, JSON.stringify(items))
  },

  // --- Helper Methods (Auto-detect Project) ---
  _getCurrentProjectId: () => {
    const session = JSON.parse(localStorage.getItem(STORAGE_KEYS.CURRENT_SESSION) || 'null')
    return session?.projectId
  },

  getProspects: () => {
    const pid = storage._getCurrentProjectId()
    return pid ? storage.getData(pid, 'prospects') : []
  },
  saveProspect: (item) => {
    const pid = storage._getCurrentProjectId()
    if (pid) storage.saveData(pid, 'prospects', item)
  },
  deleteProspect: (id) => {
    const pid = storage._getCurrentProjectId()
    if (pid) storage.deleteData(pid, 'prospects', id)
  },

  getSales: () => {
    const pid = storage._getCurrentProjectId()
    return pid ? storage.getData(pid, 'sales') : []
  },
  createSale: (item) => {
    const pid = storage._getCurrentProjectId()
    if (pid) storage.saveData(pid, 'sales', item)
  },
  deleteSale: (id) => {
    const pid = storage._getCurrentProjectId()
    if (pid) {
        storage.deleteData(pid, 'sales', id)
        // Cascade delete payments
        const payments = storage.getData(pid, 'payments')
        const newPayments = payments.filter(p => p.saleId !== id)
        localStorage.setItem(`project_${pid}_payments`, JSON.stringify(newPayments))
    }
  },

  getPayments: () => {
    const pid = storage._getCurrentProjectId()
    return pid ? storage.getData(pid, 'payments') : []
  },
  savePayment: (item) => {
    const pid = storage._getCurrentProjectId()
    if (pid) storage.saveData(pid, 'payments', item)
  },
  deletePayment: (id) => {
    const pid = storage._getCurrentProjectId()
    if (pid) storage.deleteData(pid, 'payments', id)
  },

  // --- Migration ---
  hasLegacyData: () => {
    return !!localStorage.getItem(STORAGE_KEYS.LEGACY_PROSPECTS)
  },

  migrateLegacyData: (newProjectId) => {
    const prospects = JSON.parse(localStorage.getItem(STORAGE_KEYS.LEGACY_PROSPECTS) || '[]')
    const sales = JSON.parse(localStorage.getItem(STORAGE_KEYS.LEGACY_SALES) || '[]')
    const payments = JSON.parse(localStorage.getItem(STORAGE_KEYS.LEGACY_PAYMENTS) || '[]')

    localStorage.setItem(`project_${newProjectId}_prospects`, JSON.stringify(prospects))
    localStorage.setItem(`project_${newProjectId}_sales`, JSON.stringify(sales))
    localStorage.setItem(`project_${newProjectId}_payments`, JSON.stringify(payments))

    // Clear legacy
    localStorage.removeItem(STORAGE_KEYS.LEGACY_PROSPECTS)
    localStorage.removeItem(STORAGE_KEYS.LEGACY_SALES)
    localStorage.removeItem(STORAGE_KEYS.LEGACY_PAYMENTS)
  }
}
