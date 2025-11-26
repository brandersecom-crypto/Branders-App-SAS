import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { Save, Image, Palette, Type } from 'lucide-react'

export default function Settings() {
  const { currentProject, updateProject } = useAuth()
  const [formData, setFormData] = useState({
    name: '',
    logo: '',
    theme: '#F0C300'
  })

  useEffect(() => {
    if (currentProject) {
      setFormData({
        name: currentProject.name || '',
        logo: currentProject.logo || '',
        theme: currentProject.theme || '#F0C300'
      })
    }
  }, [currentProject])

  const handleSubmit = (e) => {
    e.preventDefault()
    updateProject(formData)
    alert('Paramètres sauvegardés !')
  }

  const colors = [
    '#F0C300', // Gold
    '#3B82F6', // Blue
    '#10B981', // Emerald
    '#EF4444', // Red
    '#8B5CF6', // Violet
    '#EC4899', // Pink
    '#F97316', // Orange
    '#06B6D4', // Cyan
  ]

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold text-white mb-1">Paramètres du Projet</h2>
          <p className="text-muted">Personnalisez l'apparence de votre espace</p>
        </div>
        <button 
          onClick={handleSubmit}
          className="bg-primary hover:bg-primary-light text-black font-bold py-2 px-6 rounded-xl flex items-center gap-2 shadow-glow transition-all"
        >
          <Save size={20} />
          Enregistrer
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* General Settings */}
        <div className="bg-surface border border-border rounded-2xl p-6 shadow-card">
          <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
            <Type className="text-primary" size={24} />
            Général
          </h3>
          
          <div className="space-y-6">
            <div>
              <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-2">Nom du Projet</label>
              <input 
                type="text" 
                className="w-full bg-bg border border-border rounded-lg p-3 text-white focus:border-primary outline-none"
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
              />
            </div>
            
            <div>
              <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-2">Logo URL</label>
              <div className="relative">
                <Image className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={18} />
                <input 
                  type="text" 
                  className="w-full bg-bg border border-border rounded-lg p-3 pl-10 text-white focus:border-primary outline-none"
                  placeholder="https://..."
                  value={formData.logo}
                  onChange={e => setFormData({...formData, logo: e.target.value})}
                />
              </div>
              <p className="text-xs text-muted mt-2">Lien direct vers votre image (PNG/JPG)</p>
            </div>

            {formData.logo && (
                <div className="p-4 bg-bg rounded-xl border border-border flex justify-center">
                    <img src={formData.logo} alt="Preview" className="h-16 object-contain" />
                </div>
            )}
          </div>
        </div>

        {/* Appearance Settings */}
        <div className="bg-surface border border-border rounded-2xl p-6 shadow-card">
          <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
            <Palette className="text-primary" size={24} />
            Apparence
          </h3>
          
          <div>
            <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-4">Couleur Principale</label>
            <div className="grid grid-cols-4 gap-4">
              {colors.map(color => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setFormData({...formData, theme: color})}
                  className={`h-12 rounded-xl transition-all relative ${formData.theme === color ? 'ring-2 ring-white scale-110' : 'hover:scale-105'}`}
                  style={{ backgroundColor: color }}
                >
                    {formData.theme === color && (
                        <div className="absolute inset-0 flex items-center justify-center">
                            <div className="w-2 h-2 bg-white rounded-full shadow-sm" />
                        </div>
                    )}
                </button>
              ))}
            </div>
            
            <div className="mt-8 p-6 bg-bg rounded-xl border border-border">
                <div className="text-sm font-bold text-white mb-4">Aperçu des composants</div>
                <div className="flex flex-col gap-4">
                    <button className="bg-primary text-black font-bold py-2 px-4 rounded-lg w-fit transition-colors" style={{ backgroundColor: formData.theme }}>
                        Bouton Principal
                    </button>
                    <div className="flex items-center gap-2 text-primary font-bold" style={{ color: formData.theme }}>
                        Texte en couleur
                    </div>
                    <div className="h-2 bg-surface-hover rounded-full overflow-hidden">
                        <div className="h-full w-1/2" style={{ backgroundColor: formData.theme }}></div>
                    </div>
                </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
