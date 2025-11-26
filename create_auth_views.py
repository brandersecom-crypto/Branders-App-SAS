import os

files = {}

files['src/pages/Login.jsx'] = """import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useNavigate, Link } from 'react-router-dom'
import { LogIn, Lock, Mail } from 'lucide-react'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = (e) => {
    e.preventDefault()
    if (login(email, password)) {
      navigate('/projects')
    } else {
      setError('Email ou mot de passe incorrect')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg p-4">
      <div className="w-full max-w-md bg-surface border border-border rounded-2xl p-8 shadow-2xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Connexion</h1>
          <p className="text-muted">Accédez à votre espace SaaS</p>
        </div>
        
        {error && <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-lg mb-6 text-sm text-center">{error}</div>}
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-2">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={18} />
              <input 
                type="email" 
                required
                className="w-full bg-bg border border-border rounded-lg p-3 pl-10 text-white focus:border-primary outline-none"
                value={email}
                onChange={e => setEmail(e.target.value)}
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-2">Mot de passe</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={18} />
              <input 
                type="password" 
                required
                className="w-full bg-bg border border-border rounded-lg p-3 pl-10 text-white focus:border-primary outline-none"
                value={password}
                onChange={e => setPassword(e.target.value)}
              />
            </div>
          </div>
          
          <button type="submit" className="w-full bg-primary hover:bg-primary-light text-black font-bold py-3 rounded-xl transition-all shadow-glow mt-4">
            Se Connecter
          </button>
        </form>
        
        <div className="mt-6 text-center text-sm text-muted">
          Pas encore de compte ? <Link to="/register" className="text-primary hover:underline">Créer un compte</Link>
        </div>
      </div>
    </div>
  )
}
"""

files['src/pages/Register.jsx'] = """import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useNavigate, Link } from 'react-router-dom'
import { UserPlus, Lock, Mail, User, Image } from 'lucide-react'

export default function Register() {
  const [formData, setFormData] = useState({ name: '', email: '', password: '', photo: '' })
  const { register } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = (e) => {
    e.preventDefault()
    if (register(formData)) {
      navigate('/projects')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg p-4">
      <div className="w-full max-w-md bg-surface border border-border rounded-2xl p-8 shadow-2xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Créer un Compte</h1>
          <p className="text-muted">Rejoignez la plateforme</p>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-2">Nom Complet</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={18} />
              <input 
                type="text" 
                required
                className="w-full bg-bg border border-border rounded-lg p-3 pl-10 text-white focus:border-primary outline-none"
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-2">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={18} />
              <input 
                type="email" 
                required
                className="w-full bg-bg border border-border rounded-lg p-3 pl-10 text-white focus:border-primary outline-none"
                value={formData.email}
                onChange={e => setFormData({...formData, email: e.target.value})}
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-2">Mot de passe</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={18} />
              <input 
                type="password" 
                required
                className="w-full bg-bg border border-border rounded-lg p-3 pl-10 text-white focus:border-primary outline-none"
                value={formData.password}
                onChange={e => setFormData({...formData, password: e.target.value})}
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-2">Photo URL (Optionnel)</label>
            <div className="relative">
              <Image className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={18} />
              <input 
                type="text" 
                className="w-full bg-bg border border-border rounded-lg p-3 pl-10 text-white focus:border-primary outline-none"
                placeholder="https://..."
                value={formData.photo}
                onChange={e => setFormData({...formData, photo: e.target.value})}
              />
            </div>
          </div>
          
          <button type="submit" className="w-full bg-primary hover:bg-primary-light text-black font-bold py-3 rounded-xl transition-all shadow-glow mt-4">
            S'inscrire
          </button>
        </form>
        
        <div className="mt-6 text-center text-sm text-muted">
          Déjà un compte ? <Link to="/login" className="text-primary hover:underline">Se connecter</Link>
        </div>
      </div>
    </div>
  )
}
"""

files['src/pages/ProjectSelect.jsx'] = """import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { storage } from '../services/storage'
import { useNavigate } from 'react-router-dom'
import { Plus, Folder, ArrowRight, LogOut } from 'lucide-react'

export default function ProjectSelect() {
  const { user, selectProject, logout } = useAuth()
  const [projects, setProjects] = useState([])
  const [showNewProject, setShowNewProject] = useState(false)
  const [newProjectName, setNewProjectName] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    if (user) {
      setProjects(storage.getProjects(user.id))
    }
  }, [user])

  const handleSelect = (project) => {
    selectProject(project)
    navigate('/')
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
    </div>
  )
}
"""

for path, content in files.items():
    with open(path, "w") as f:
        f.write(content)
    print(f"Updated {path}")
