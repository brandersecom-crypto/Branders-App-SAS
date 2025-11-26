import { useState, useEffect } from 'react'
import { Plus, Search, Phone, Mail, Calendar, Filter, MoreHorizontal, Trash2, Edit2 } from 'lucide-react'
import { storage } from '../services/storage'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'

export default function CRM() {
  const [prospects, setProspects] = useState([])
  const [filteredProspects, setFilteredProspects] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [showAddModal, setShowAddModal] = useState(false)
  const [newProspect, setNewProspect] = useState({
    name: '', phone: '', email: '', status: 'New', comments: '', nextFollowUp: ''
  })

  useEffect(() => {
    const data = storage.getProspects()
    setProspects(data)
    setFilteredProspects(data)
  }, [])

  useEffect(() => {
    const results = prospects.filter(p => 
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.email.toLowerCase().includes(searchTerm.toLowerCase())
    )
    setFilteredProspects(results)
  }, [searchTerm, prospects])

  const handleSave = (e) => {
    e.preventDefault()
    const prospect = {
      ...newProspect,
      id: newProspect.id || Date.now().toString(),
      lastContact: new Date().toISOString()
    }
    storage.saveProspect(prospect)
    const updated = storage.getProspects()
    setProspects(updated)
    setShowAddModal(false)
    setNewProspect({ name: '', phone: '', email: '', status: 'New', comments: '', nextFollowUp: '' })
  }

  const handleDelete = (id) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce client ?')) {
      storage.deleteProspect(id)
      setProspects(storage.getProspects())
    }
  }

  const handleEdit = (prospect) => {
    setNewProspect(prospect)
    setShowAddModal(true)
  }

  const statusColors = {
    'New': 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    'Contacted': 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
    'Offer Sent': 'bg-purple-500/10 text-purple-400 border-purple-500/20',
    'Won': 'bg-green-500/10 text-green-400 border-green-500/20',
    'Lost': 'bg-red-500/10 text-red-400 border-red-500/20'
  }

  const statusLabels = {
    'New': 'Nouveau',
    'Contacted': 'Contacté',
    'Offer Sent': 'Offre Envoyée',
    'Won': 'Gagné',
    'Lost': 'Perdu'
  }

  return (
    <div className="max-w-7xl mx-auto h-full flex flex-col">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold text-white mb-1">CRM & Clients</h2>
          <p className="text-muted">Gérez votre pipeline de prospection</p>
        </div>
        <button 
          onClick={() => {
            setNewProspect({ name: '', phone: '', email: '', status: 'New', comments: '', nextFollowUp: '' })
            setShowAddModal(true)
          }}
          className="bg-primary hover:bg-primary-light text-black font-bold py-2 px-4 rounded-xl flex items-center gap-2 shadow-glow transition-all"
        >
          <Plus size={20} />
          Ajouter un Prospect
        </button>
      </div>

      <div className="mb-8 flex gap-4 items-center">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={18} />
          <input 
            type="text" 
            placeholder="Rechercher par nom, email..." 
            className="w-full bg-surface border border-border rounded-xl py-3 pl-10 text-white focus:outline-none focus:border-primary transition-colors"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>
        <button className="bg-surface border border-border text-muted hover:text-white px-4 py-3 rounded-xl flex items-center gap-2 transition-colors">
          <Filter size={18} />
          Filtres
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 overflow-auto pb-8">
        {filteredProspects.map(p => (
          <div key={p.id} className="bg-surface border border-border rounded-2xl p-6 shadow-card hover:border-primary/30 transition-all group relative">
            <div className="flex justify-between items-start mb-4">
               <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-primary-light p-[2px]">
                 <div className="w-full h-full rounded-full bg-surface flex items-center justify-center text-white font-bold text-lg">
                   {p.name.charAt(0)}
                 </div>
               </div>
               <div className="flex gap-2">
                 <button onClick={() => handleEdit(p)} className="text-muted hover:text-white transition-colors p-1">
                   <Edit2 size={18} />
                 </button>
                 <button onClick={() => handleDelete(p.id)} className="text-muted hover:text-red-400 transition-colors p-1">
                   <Trash2 size={18} />
                 </button>
               </div>
            </div>
            
            <h3 className="text-xl font-bold text-white mb-1">{p.name}</h3>
            <div className="flex flex-col gap-1 text-sm text-muted mb-4">
              <span className="flex items-center gap-2"><Mail size={14}/> {p.email}</span>
              <span className="flex items-center gap-2"><Phone size={14}/> {p.phone}</span>
            </div>
            
            <div className="flex items-center justify-between pt-4 border-t border-border">
              <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${statusColors[p.status] || 'bg-gray-500/10 text-gray-400'}`}>
                {statusLabels[p.status] || p.status}
              </span>
              
              <div className="text-right">
                <div className="text-[10px] text-muted uppercase tracking-wider mb-0.5">Relance</div>
                <div className="flex items-center gap-1 text-sm font-medium text-white">
                  <Calendar size={14} className="text-primary" />
                  {p.nextFollowUp ? format(new Date(p.nextFollowUp), 'd MMM', { locale: fr }) : '-'}
                </div>
              </div>
            </div>
          </div>
        ))}
        
        {filteredProspects.length === 0 && (
          <div className="col-span-full flex flex-col items-center justify-center py-20 text-muted border border-dashed border-border rounded-2xl">
            <div className="w-16 h-16 bg-surface rounded-full flex items-center justify-center mb-4">
              <Search size={32} />
            </div>
            <p className="text-lg font-medium">Aucun prospect trouvé</p>
            <p className="text-sm">Essayez de modifier vos termes de recherche</p>
          </div>
        )}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 backdrop-blur-sm z-50">
          <div className="bg-surface border border-primary/20 w-full max-w-lg rounded-2xl p-8 shadow-2xl relative">
            <h3 className="text-2xl font-bold text-white mb-6">{newProspect.id ? 'Modifier le Prospect' : 'Nouveau Prospect'}</h3>
            <form onSubmit={handleSave} className="flex flex-col gap-5">
              <div>
                <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-2">Nom Complet</label>
                <input 
                  required
                  className="w-full bg-bg border border-border rounded-lg p-3 text-white focus:border-primary outline-none" 
                  placeholder="ex: Jean Dupont"
                  value={newProspect.name}
                  onChange={e => setNewProspect({...newProspect, name: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-2">Téléphone</label>
                  <input 
                    className="w-full bg-bg border border-border rounded-lg p-3 text-white focus:border-primary outline-none" 
                    placeholder="06..."
                    value={newProspect.phone}
                    onChange={e => setNewProspect({...newProspect, phone: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-2">Email</label>
                  <input 
                    className="w-full bg-bg border border-border rounded-lg p-3 text-white focus:border-primary outline-none" 
                    placeholder="jean@example.com"
                    value={newProspect.email}
                    onChange={e => setNewProspect({...newProspect, email: e.target.value})}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-2">Statut</label>
                  <select 
                    className="w-full bg-bg border border-border rounded-lg p-3 text-white focus:border-primary outline-none"
                    value={newProspect.status}
                    onChange={e => setNewProspect({...newProspect, status: e.target.value})}
                  >
                    {Object.keys(statusLabels).map(s => <option key={s} value={s}>{statusLabels[s]}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-2">Prochaine Relance</label>
                  <input 
                    type="date"
                    className="w-full bg-bg border border-border rounded-lg p-3 text-white focus:border-primary outline-none" 
                    value={newProspect.nextFollowUp}
                    onChange={e => setNewProspect({...newProspect, nextFollowUp: e.target.value})}
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-2">Commentaires</label>
                <textarea 
                  className="w-full bg-bg border border-border rounded-lg p-3 text-white focus:border-primary outline-none h-24 resize-none" 
                  placeholder="Notes sur le client..."
                  value={newProspect.comments}
                  onChange={e => setNewProspect({...newProspect, comments: e.target.value})}
                />
              </div>
              <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-border">
                <button type="button" onClick={() => setShowAddModal(false)} className="text-muted hover:text-white px-4 py-2 transition-colors">Annuler</button>
                <button type="submit" className="bg-primary hover:bg-primary-light text-black font-bold px-6 py-2 rounded-lg transition-colors">Enregistrer</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
