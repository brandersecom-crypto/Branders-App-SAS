import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { storage } from '../services/storage'
import { useNavigate } from 'react-router-dom'
import { Plus, Folder, ArrowRight, LogOut } from 'lucide-react'

export default function ProjectSelect() {
  const { user, selectProject, logout } = useAuth()
  const [projects, setProjects] = useState([])
  const [showNewProject, setShowNewProject] = useState(false)
  const [newProjectName, setNewProjectName] = useState('')
  
  // Security Key State
  const [showKeyModal, setShowKeyModal] = useState(false)
  const [securityKey, setSecurityKey] = useState('')
  const [pendingProject, setPendingProject] = useState(null)
  const [keyError, setKeyError] = useState('')

  const navigate = useNavigate()

  useEffect(() => {
    if (user) {
      setProjects(storage.getProjects(user.id))
    }
  }, [user])

  const handleSelect = (project) => {
    // Check if project is "Branders" (case insensitive)
    if (project.name.toLowerCase().includes('branders')) {
        setPendingProject(project)
        setShowKeyModal(true)
        setSecurityKey('')
        setKeyError('')
    } else {
        proceedToProject(project)
    }
  }

  const proceedToProject = (project) => {
    selectProject(project)
    // Small timeout to ensure state update propagates before navigation
    setTimeout(() => {
        navigate('/')
    }, 50)
  }

  const handleKeySubmit = (e) => {
    e.preventDefault()
    if (securityKey === 'EnesCelianBranders') {
        setShowKeyModal(false)
        proceedToProject(pendingProject)
    } else {
        setKeyError('Clé de sécurité incorrecte')
    }
  }

  const handleCreate = (e) => {
    e.preventDefault()
    const project = {
      id: Date.now().toString(),
      ownerId: user.id,
      name: newProjectName,
      logo: '',
      theme: '#F0C300'
    }
    storage.saveProject(project)
    setProjects([...projects, project])
    setShowNewProject(false)
    setNewProjectName('')
    // If created project is Branders, it will trigger the check in handleSelect
    handleSelect(project)
  }

  return (
    <div className="min-h-screen bg-bg p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-12">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Vos Projets</h1>
            <p className="text-muted">Sélectionnez un espace de travail ou créez-en un nouveau</p>
          </div>
          <div className="flex items-center gap-4">
             <div className="flex items-center gap-3 bg-surface border border-border rounded-full px-4 py-2">
                {user?.photo ? (
                    <img src={user.photo} alt={user.name} className="w-8 h-8 rounded-full object-cover" />
                ) : (
                    <div className="w-8 h-8 rounded-full bg-primary text-black flex items-center justify-center font-bold">
                        {user?.name?.charAt(0)}
                    </div>
                )}
                <span className="text-white font-medium">{user?.name}</span>
             </div>
             <button onClick={logout} className="p-2 text-muted hover:text-red-400 transition-colors" title="Déconnexion">
                <LogOut size={20} />
             </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map(p => (
            <button 
              key={p.id}
              onClick={() => handleSelect(p)}
              className="group bg-surface border border-border rounded-2xl p-6 text-left hover:border-primary/50 hover:shadow-glow transition-all flex flex-col h-48 justify-between"
            >
              <div className="w-12 h-12 rounded-xl bg-surface-hover flex items-center justify-center text-primary mb-4 group-hover:scale-110 transition-transform">
                {p.logo ? <img src={p.logo} className="w-full h-full object-contain rounded-xl" /> : <Folder size={24} />}
              </div>
              <div>
                <h3 className="text-xl font-bold text-white mb-1">{p.name}</h3>
                <p className="text-sm text-muted">Espace de travail</p>
              </div>
              <div className="flex justify-end opacity-0 group-hover:opacity-100 transition-opacity text-primary">
                <ArrowRight size={20} />
              </div>
            </button>
          ))}

          <button 
            onClick={() => setShowNewProject(true)}
            className="border-2 border-dashed border-border rounded-2xl p-6 flex flex-col items-center justify-center text-muted hover:text-white hover:border-primary hover:bg-surface-hover/20 transition-all h-48 gap-4"
          >
            <div className="w-12 h-12 rounded-full bg-surface flex items-center justify-center">
              <Plus size={24} />
            </div>
            <span className="font-bold">Nouveau Projet</span>
          </button>
        </div>
      </div>

      {/* New Project Modal */}
      {showNewProject && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 backdrop-blur-sm z-50">
          <div className="bg-surface border border-primary/20 w-full max-w-md rounded-2xl p-8 shadow-2xl">
            <h3 className="text-2xl font-bold text-white mb-6">Créer un Projet</h3>
            <form onSubmit={handleCreate}>
              <div className="mb-6">
                <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-2">Nom du Projet</label>
                <input 
                  required
                  className="w-full bg-bg border border-border rounded-lg p-3 text-white focus:border-primary outline-none" 
                  placeholder="ex: Ma Formation Immo"
                  value={newProjectName}
                  onChange={e => setNewProjectName(e.target.value)}
                />
              </div>
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setShowNewProject(false)} className="text-muted hover:text-white px-4 py-2 transition-colors">Annuler</button>
                <button type="submit" className="bg-primary hover:bg-primary-light text-black font-bold px-6 py-2 rounded-lg transition-colors">Créer</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Security Key Modal */}
      {showKeyModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 backdrop-blur-sm z-50">
          <div className="bg-surface border border-primary/20 w-full max-w-md rounded-2xl p-8 shadow-2xl">
            <h3 className="text-2xl font-bold text-white mb-2">Accès Sécurisé</h3>
            <p className="text-muted mb-6">Ce projet nécessite une clé d'accès.</p>
            
            {keyError && <div className="bg-red-500/10 text-red-400 p-3 rounded-lg mb-4 text-sm">{keyError}</div>}

            <form onSubmit={handleKeySubmit}>
              <div className="mb-6">
                <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-2">Clé de Sécurité</label>
                <input 
                  type="password"
                  required
                  autoFocus
                  className="w-full bg-bg border border-border rounded-lg p-3 text-white focus:border-primary outline-none" 
                  placeholder="Entrez la clé..."
                  value={securityKey}
                  onChange={e => setSecurityKey(e.target.value)}
                />
              </div>
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setShowKeyModal(false)} className="text-muted hover:text-white px-4 py-2 transition-colors">Annuler</button>
                <button type="submit" className="bg-primary hover:bg-primary-light text-black font-bold px-6 py-2 rounded-lg transition-colors">Accéder</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
