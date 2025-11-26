import { useState } from 'react'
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
