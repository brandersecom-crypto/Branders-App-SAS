import os

files = {}

files['src/pages/CRM.jsx'] = """import { useState, useEffect } from 'react'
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
"""

files['src/pages/Sales.jsx'] = """import { useState, useEffect } from 'react'
import { Plus, DollarSign, Calendar, CheckCircle, AlertCircle, User, ArrowRight, Trash2 } from 'lucide-react'
import { storage } from '../services/storage'
import { format, addMonths } from 'date-fns'
import { fr } from 'date-fns/locale'

export default function Sales() {
  const [sales, setSales] = useState([])
  const [prospects, setProspects] = useState([])
  const [payments, setPayments] = useState([])
  const [showAddModal, setShowAddModal] = useState(false)
  
  const [newSale, setNewSale] = useState({
    prospectId: '', 
    contractDate: new Date().toISOString().split('T')[0], 
    type: 'coaching', // 'coaching' or 'formation'
    paymentPlan: '1x',
    customPrice: '',
    seller: 'Enes' // 'Enes' or 'Célian'
  })

  useEffect(() => {
    setSales(storage.getSales())
    setProspects(storage.getProspects())
    setPayments(storage.getPayments())
  }, [])

  const handleCreateSale = (e) => {
    e.preventDefault()
    const saleId = Date.now().toString()
    
    let totalValue = 0
    let installments = 1
    
    if (newSale.type === 'formation') {
      totalValue = parseFloat(newSale.customPrice) || 0
      installments = 1
    } else {
      // Coaching logic
      if (newSale.paymentPlan === '1x') { totalValue = 1500; installments = 1; }
      if (newSale.paymentPlan === '2x') { totalValue = 1500; installments = 2; } // 2x 750
      if (newSale.paymentPlan === '3x') { totalValue = 1500; installments = 3; } // 3x 500
    }

    // Create Sale
    const sale = {
      id: saleId,
      prospectId: newSale.prospectId,
      contractDate: newSale.contractDate,
      totalValue: totalValue,
      type: newSale.type,
      seller: newSale.seller
    }
    storage.createSale(sale)

    // Generate Payments
    const newPayments = []
    const amountPerInstallment = totalValue / installments
    
    for (let i = 0; i < installments; i++) {
      newPayments.push({
        id: `${saleId}_${i+1}`,
        saleId: saleId,
        installmentNumber: i + 1,
        amount: Math.round(amountPerInstallment),
        dueDate: format(addMonths(new Date(newSale.contractDate), i), 'yyyy-MM-dd'),
        status: 'Pending',
        recipient: null
      })
    }
    
    // Save payments
    newPayments.forEach(p => storage.savePayment(p))

    // Update Prospect Status to Won
    const prospect = prospects.find(p => p.id === newSale.prospectId)
    if (prospect) {
      storage.saveProspect({ ...prospect, status: 'Won' })
    }

    // Refresh
    setSales(storage.getSales())
    setPayments(storage.getPayments())
    setProspects(storage.getProspects())
    setShowAddModal(false)
    setNewSale({ 
      prospectId: '', 
      contractDate: new Date().toISOString().split('T')[0], 
      type: 'coaching', 
      paymentPlan: '1x', 
      customPrice: '', 
      seller: 'Enes' 
    })
  }

  const togglePaymentStatus = (payment) => {
    let newStatus = 'Pending'
    let newRecipient = null
    
    if (payment.status === 'Pending') {
      newStatus = 'Paid'
      newRecipient = 'Enes'
    } else if (payment.status === 'Paid' && payment.recipient === 'Enes') {
      newStatus = 'Paid'
      newRecipient = 'Célian'
    } else {
      newStatus = 'Pending'
      newRecipient = null
    }
    
    storage.savePayment({ ...payment, status: newStatus, recipient: newRecipient })
    setPayments(storage.getPayments())
  }

  const handleDeletePayment = (payment) => {
    if (confirm('Voulez-vous supprimer ce paiement ? Cela supprimera également la vente associée.')) {
      storage.deleteSale(payment.saleId) // This cascades to payments
      setSales(storage.getSales())
      setPayments(storage.getPayments())
    }
  }

  const getProspectName = (id) => prospects.find(p => p.id === id)?.name || 'Inconnu'
  const getSaleDetails = (saleId) => sales.find(s => s.id === saleId)

  return (
    <div className="max-w-7xl mx-auto h-full flex flex-col">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold text-white mb-1">Ventes & Finance</h2>
          <p className="text-muted">Suivi des contrats et encaissements</p>
        </div>
        <button 
          onClick={() => setShowAddModal(true)}
          className="bg-primary hover:bg-primary-light text-black font-bold py-2 px-4 rounded-xl flex items-center gap-2 shadow-glow transition-all"
        >
          <Plus size={20} />
          Nouvelle Vente
        </button>
      </div>

      <div className="bg-surface border border-border rounded-2xl flex-1 flex flex-col overflow-hidden shadow-card">
        <div className="p-6 border-b border-border bg-surface-hover/50">
          <h3 className="text-lg font-bold flex items-center gap-2 text-white">
            <DollarSign className="text-primary" size={20}/> 
            Échéancier des Paiements
          </h3>
        </div>

        <div className="overflow-auto flex-1">
          <table className="w-full">
            <thead className="bg-surface sticky top-0 z-10">
              <tr>
                <th className="pl-6 py-4 text-left text-sm font-bold text-muted uppercase tracking-wider border-b border-border">Client</th>
                <th className="py-4 text-left text-sm font-bold text-muted uppercase tracking-wider border-b border-border">Type</th>
                <th className="py-4 text-left text-sm font-bold text-muted uppercase tracking-wider border-b border-border">Montant</th>
                <th className="py-4 text-left text-sm font-bold text-muted uppercase tracking-wider border-b border-border">Échéance</th>
                <th className="py-4 text-left text-sm font-bold text-muted uppercase tracking-wider border-b border-border">Statut</th>
                <th className="pr-6 py-4 text-right text-sm font-bold text-muted uppercase tracking-wider border-b border-border">Action</th>
              </tr>
            </thead>
            <tbody>
              {payments.sort((a,b) => new Date(a.dueDate) - new Date(b.dueDate)).map(p => {
                const sale = getSaleDetails(p.saleId)
                const isOverdue = new Date(p.dueDate) < new Date() && p.status !== 'Paid'
                return (
                  <tr key={p.id} className={`group transition-colors border-b border-border/50 hover:bg-surface-hover ${isOverdue ? 'bg-red-500/5' : ''}`}>
                    <td className="pl-6 py-4 font-medium text-white">
                      {getProspectName(sale?.prospectId)}
                      <div className="text-xs text-muted font-normal mt-0.5">
                        Vendu par {sale?.seller || 'Enes'} • Versement {p.installmentNumber}
                      </div>
                    </td>
                    <td className="py-4">
                        <span className={`text-xs font-bold uppercase tracking-wider px-2 py-1 rounded-md ${sale?.type === 'formation' ? 'bg-purple-500/20 text-purple-400' : 'bg-blue-500/20 text-blue-400'}`}>
                            {sale?.type || 'Coaching'}
                        </span>
                    </td>
                    <td className="py-4 font-bold text-lg text-white">{p.amount}€</td>
                    <td className="py-4">
                      <div className={`flex items-center gap-2 ${isOverdue ? 'text-red-400 font-bold' : 'text-muted'}`}>
                        <Calendar size={14} />
                        {format(new Date(p.dueDate), 'd MMM yyyy', { locale: fr })}
                        {isOverdue && <AlertCircle size={14} className="animate-pulse" />}
                      </div>
                    </td>
                    <td className="py-4">
                       <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border flex items-center gap-1.5 w-fit ${
                        p.status === 'Paid' 
                          ? 'bg-green-500/10 text-green-400 border-green-500/20' 
                          : isOverdue 
                            ? 'bg-red-500/10 text-red-400 border-red-500/20'
                            : 'bg-gray-500/10 text-gray-400 border-gray-500/20'
                      }`}>
                        {p.status === 'Paid' ? <CheckCircle size={12}/> : <div className="w-2 h-2 rounded-full bg-current opacity-50"/>}
                        {p.status === 'Paid' ? `Payé (${p.recipient})` : isOverdue ? 'En Retard' : 'En Attente'}
                      </span>
                    </td>
                    <td className="pr-6 py-4 text-right flex justify-end gap-2 items-center">
                      <button 
                        onClick={() => togglePaymentStatus(p)}
                        className="text-xs font-medium border border-border rounded-lg px-3 py-1.5 text-muted hover:text-white hover:bg-white/5 transition-colors"
                      >
                        {p.status === 'Pending' ? 'Marquer Payé' : 'Modifier'}
                      </button>
                      <button 
                        onClick={() => handleDeletePayment(p)}
                        className="p-1.5 text-muted hover:text-red-400 transition-colors"
                        title="Supprimer la vente"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                )
              })}
               {payments.length === 0 && (
                 <tr>
                   <td colSpan="6" className="text-center py-12 text-muted">Aucun paiement prévu.</td>
                 </tr>
               )}
            </tbody>
          </table>
        </div>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 backdrop-blur-sm z-50">
          <div className="bg-surface border border-primary/20 w-full max-w-lg rounded-2xl p-8 shadow-2xl relative">
            <h3 className="text-2xl font-bold text-white mb-6">Nouvelle Vente</h3>
            <form onSubmit={handleCreateSale} className="flex flex-col gap-5">
              <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-2">Type de Vente</label>
                    <div className="flex bg-bg rounded-lg p-1 border border-border">
                        <button 
                            type="button"
                            onClick={() => setNewSale({...newSale, type: 'coaching'})}
                            className={`flex-1 py-2 rounded-md text-sm font-bold transition-all ${newSale.type === 'coaching' ? 'bg-primary text-black' : 'text-muted hover:text-white'}`}
                        >
                            Coaching
                        </button>
                        <button 
                            type="button"
                            onClick={() => setNewSale({...newSale, type: 'formation'})}
                            className={`flex-1 py-2 rounded-md text-sm font-bold transition-all ${newSale.type === 'formation' ? 'bg-primary text-black' : 'text-muted hover:text-white'}`}
                        >
                            Formation
                        </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-2">Vendeur</label>
                    <select 
                      className="w-full bg-bg border border-border rounded-lg p-3 text-white focus:border-primary outline-none"
                      value={newSale.seller}
                      onChange={e => setNewSale({...newSale, seller: e.target.value})}
                    >
                      <option value="Enes">Enes</option>
                      <option value="Célian">Célian</option>
                    </select>
                  </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-2">Client (Prospect)</label>
                <select 
                  required
                  className="w-full bg-bg border border-border rounded-lg p-3 text-white focus:border-primary outline-none"
                  value={newSale.prospectId}
                  onChange={e => setNewSale({...newSale, prospectId: e.target.value})}
                >
                  <option value="">Sélectionner un prospect...</option>
                  {prospects.filter(p => p.status !== 'Won' && p.status !== 'Lost').map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-2">Date du Contrat</label>
                <input 
                  type="date"
                  required
                  className="w-full bg-bg border border-border rounded-lg p-3 text-white focus:border-primary outline-none" 
                  value={newSale.contractDate}
                  onChange={e => setNewSale({...newSale, contractDate: e.target.value})}
                />
              </div>

              {newSale.type === 'coaching' ? (
                  <div>
                    <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-2">Plan de Paiement</label>
                    <select 
                      className="w-full bg-bg border border-border rounded-lg p-3 text-white focus:border-primary outline-none"
                      value={newSale.paymentPlan}
                      onChange={e => setNewSale({...newSale, paymentPlan: e.target.value})}
                    >
                      <option value="1x">1x 1500€ (Comptant)</option>
                      <option value="2x">2x 750€ (2 Mois)</option>
                      <option value="3x">3x 500€ (3 Mois)</option>
                    </select>
                  </div>
              ) : (
                  <div>
                    <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-2">Prix de la Formation (€)</label>
                    <input 
                      type="number"
                      required
                      placeholder="ex: 997"
                      className="w-full bg-bg border border-border rounded-lg p-3 text-white focus:border-primary outline-none" 
                      value={newSale.customPrice}
                      onChange={e => setNewSale({...newSale, customPrice: e.target.value})}
                    />
                  </div>
              )}
              
              <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-border">
                <button type="button" onClick={() => setShowAddModal(false)} className="text-muted hover:text-white px-4 py-2 transition-colors">Annuler</button>
                <button type="submit" className="bg-primary hover:bg-primary-light text-black font-bold px-6 py-2 rounded-lg transition-colors">Créer la Vente</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
"""

files['src/pages/Dashboard.jsx'] = """import { useState, useEffect } from 'react'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'
import { storage } from '../services/storage'
import { format, subMonths, isAfter } from 'date-fns'
import { fr } from 'date-fns/locale'
import { TrendingUp, Users, ArrowUpRight, Wallet, MoreHorizontal, GraduationCap, ArrowLeft, ArrowRight, Settings } from 'lucide-react'

export default function Dashboard() {
  const [data, setData] = useState([])
  const [balance, setBalance] = useState({ enes: 0, celian: 0 })
  const [stats, setStats] = useState({ activeClients: 0, conversionRate: 0, activeCoaching: 0, formationStudents: 0 })
  const [timeFilter, setTimeFilter] = useState('Mois')
  const [revenueSplit, setRevenueSplit] = useState([])
  const [layoutOrder, setLayoutOrder] = useState(['stats', 'balance', 'chart'])
  const [isCustomizing, setIsCustomizing] = useState(false)

  useEffect(() => {
    const sales = storage.getSales()
    const payments = storage.getPayments()
    const prospects = storage.getProspects()
    
    // Stats Calculations
    const activeClients = prospects.filter(p => p.status === 'Won').length
    const totalProspects = prospects.length
    const conversionRate = totalProspects > 0 ? Math.round((activeClients / totalProspects) * 100) : 0
    
    // Active Coaching (Sales within last 6 months)
    const sixMonthsAgo = subMonths(new Date(), 6)
    const activeCoaching = sales.filter(s => 
        (s.type === 'coaching' || !s.type) && // Default to coaching if undefined
        isAfter(new Date(s.contractDate), sixMonthsAgo)
    ).length

    // Formation Students
    const formationStudents = sales.filter(s => s.type === 'formation').length

    setStats({ activeClients, conversionRate, activeCoaching, formationStudents })

    // Revenue Split (Pie Chart)
    let coachingRevenue = 0
    let formationRevenue = 0
    
    sales.forEach(s => {
        if (s.type === 'formation') formationRevenue += s.totalValue
        else coachingRevenue += s.totalValue
    })
    
    setRevenueSplit([
        { name: 'Coaching', value: coachingRevenue },
        { name: 'Formation', value: formationRevenue }
    ])

    // Financial Chart Data
    const events = []
    sales.forEach(s => {
      events.push({ date: s.contractDate, type: 'contract', amount: s.totalValue })
    })
    payments.filter(p => p.status === 'Paid').forEach(p => {
      events.push({ date: p.dueDate, type: 'collection', amount: p.amount })
    })
    
    events.sort((a,b) => new Date(a.date) - new Date(b.date))
    
    let cumulativeContracted = 0
    let cumulativeCollected = 0
    const chartData = events.map(e => {
      if (e.type === 'contract') cumulativeContracted += e.amount
      if (e.type === 'collection') cumulativeCollected += e.amount
      return {
        date: format(new Date(e.date), 'd MMM', { locale: fr }),
        contracted: cumulativeContracted,
        collected: cumulativeCollected
      }
    })
    
    if (chartData.length === 0) {
        const today = new Date();
        chartData.push({ date: format(today, 'd MMM', { locale: fr }), contracted: 0, collected: 0 })
    }
    
    setData(chartData)

    // Partner Balance
    const enesTotal = payments.filter(p => p.status === 'Paid' && p.recipient === 'Enes').reduce((sum, p) => sum + p.amount, 0)
    const celianTotal = payments.filter(p => p.status === 'Paid' && p.recipient === 'Célian').reduce((sum, p) => sum + p.amount, 0)
    
    setBalance({ enes: enesTotal, celian: celianTotal })
    
    // Load Layout Order
    const savedOrder = localStorage.getItem('dashboard_layout_order')
    if (savedOrder) setLayoutOrder(JSON.parse(savedOrder))
    
  }, [])

  const moveWidget = (index, direction) => {
    const newOrder = [...layoutOrder]
    const targetIndex = direction === 'left' ? index - 1 : index + 1
    
    if (targetIndex >= 0 && targetIndex < newOrder.length) {
      [newOrder[index], newOrder[targetIndex]] = [newOrder[targetIndex], newOrder[index]]
      setLayoutOrder(newOrder)
      localStorage.setItem('dashboard_layout_order', JSON.stringify(newOrder))
    }
  }

  const diff = balance.enes - balance.celian
  const nextRecipient = diff > 0 ? 'Célian' : 'Enes'
  const COLORS = ['#F0C300', '#A855F7'] // Gold for Coaching, Purple for Formation

  const renderWidget = (id, index) => {
    const moveControls = isCustomizing && (
        <div className="absolute top-2 left-2 z-20 flex gap-1 bg-black/50 rounded-lg p-1 backdrop-blur-sm">
            <button onClick={() => moveWidget(index, 'left')} disabled={index === 0} className="p-1 hover:text-primary disabled:opacity-30"><ArrowLeft size={16}/></button>
            <button onClick={() => moveWidget(index, 'right')} disabled={index === layoutOrder.length - 1} className="p-1 hover:text-primary disabled:opacity-30"><ArrowRight size={16}/></button>
        </div>
    )

    switch(id) {
        case 'stats':
            return (
                <div key="stats" className="grid grid-cols-1 md:grid-cols-4 gap-6 relative">
                    {/* Active Coaching */}
                    <div className="bg-surface border border-border rounded-2xl p-6 shadow-card hover:border-primary/30 transition-colors group relative overflow-hidden">
                        {moveControls}
                        <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
                            <Users size={80} />
                        </div>
                        <div className="flex justify-between items-start mb-4">
                            <div className="p-3 bg-primary/10 rounded-xl text-primary"><Users size={24} /></div>
                        </div>
                        <div className="text-muted text-sm font-medium mb-1">Élèves Coaching Actifs</div>
                        <div className="text-4xl font-bold text-white">{stats.activeCoaching}</div>
                        <div className="text-xs text-muted mt-3">Sur les 6 derniers mois</div>
                    </div>

                    {/* Formation Students */}
                    <div className="bg-surface border border-border rounded-2xl p-6 shadow-card hover:border-primary/30 transition-colors group relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
                            <GraduationCap size={80} />
                        </div>
                        <div className="flex justify-between items-start mb-4">
                            <div className="p-3 bg-purple-500/10 rounded-xl text-purple-400"><GraduationCap size={24} /></div>
                        </div>
                        <div className="text-muted text-sm font-medium mb-1">Élèves Formation</div>
                        <div className="text-4xl font-bold text-white">{stats.formationStudents}</div>
                        <div className="text-xs text-muted mt-3">Total cumulé</div>
                    </div>

                    {/* Revenue Split Pie */}
                    <div className="md:col-span-2 bg-surface border border-border rounded-2xl p-6 shadow-card flex items-center justify-between">
                        <div className="flex-1">
                            <h3 className="text-lg font-bold text-white mb-2">Répartition du CA</h3>
                            <div className="space-y-2">
                                {revenueSplit.map((entry, index) => (
                                    <div key={index} className="flex items-center gap-2 text-sm">
                                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                                        <span className="text-muted">{entry.name}:</span>
                                        <span className="font-bold text-white">{entry.value}€</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="h-[160px] w-[160px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={revenueSplit}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={40}
                                        outerRadius={60}
                                        paddingAngle={5}
                                        dataKey="value"
                                    >
                                        {revenueSplit.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="none" />
                                        ))}
                                    </Pie>
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
            )
        case 'balance':
            return (
                <div key="balance" className="relative">
                    {moveControls}
                    <div className="bg-gradient-to-br from-surface to-[#222] border border-primary/20 rounded-2xl p-8 shadow-card relative overflow-hidden flex flex-col justify-center">
                        <div className="absolute -right-10 -top-10 w-40 h-40 bg-primary/20 rounded-full blur-[50px]"></div>
                        
                        <div className="relative z-10 flex justify-between items-center">
                            <div>
                            <div className="flex items-center gap-2 text-primary font-bold mb-2 uppercase tracking-wider text-xs">
                                <Wallet size={14} /> Solde Partenaires
                            </div>
                            <div className="text-5xl font-bold text-white mb-2 tracking-tight">
                                {Math.abs(diff)}€
                            </div>
                            <div className="text-muted text-sm">
                                Écart actuel en faveur de <span className="text-white font-bold">{diff > 0 ? 'Enes' : 'Célian'}</span>
                            </div>
                            </div>
                            
                            <div className="text-right">
                            <div className="bg-surface/50 backdrop-blur-md border border-white/5 p-4 rounded-xl">
                                <div className="text-xs text-muted uppercase tracking-wider mb-1">Prochain Paiement</div>
                                <div className="text-2xl font-bold text-primary">{nextRecipient}</div>
                            </div>
                            </div>
                        </div>
                        
                        <div className="mt-8">
                            <div className="flex justify-between text-xs text-muted mb-2">
                            <span>Enes ({balance.enes}€)</span>
                            <span>Célian ({balance.celian}€)</span>
                            </div>
                            <div className="h-2 bg-surface-hover rounded-full overflow-hidden flex">
                            <div className="h-full bg-blue-500" style={{ width: `${(balance.enes / (balance.enes + balance.celian || 1)) * 100}%` }}></div>
                            <div className="h-full bg-primary" style={{ width: `${(balance.celian / (balance.enes + balance.celian || 1)) * 100}%` }}></div>
                            </div>
                        </div>
                    </div>
                </div>
            )
        case 'chart':
            return (
                <div key="chart" className="relative">
                    {moveControls}
                    <div className="bg-surface border border-border rounded-2xl p-6 shadow-card h-[450px] flex flex-col">
                        <div className="flex justify-between items-center mb-8">
                        <div>
                            <h3 className="text-xl font-bold text-white">Performance Financière</h3>
                            <p className="text-sm text-muted">Comparatif Contracté vs Collecté</p>
                        </div>
                        <div className="flex bg-bg rounded-lg p-1 gap-1 border border-border">
                            {['Semaine', 'Mois', 'Année'].map(filter => (
                            <button 
                                key={filter}
                                onClick={() => setTimeFilter(filter)}
                                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
                                timeFilter === filter ? 'bg-primary text-black shadow-sm' : 'text-muted hover:text-white hover:bg-white/5'
                                }`}
                            >
                                {filter}
                            </button>
                            ))}
                        </div>
                        </div>
                        
                        <div className="flex-1 w-full min-h-0">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                            <defs>
                                <linearGradient id="colorContracted" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#F0C300" stopOpacity={0.3}/>
                                <stop offset="95%" stopColor="#F0C300" stopOpacity={0}/>
                                </linearGradient>
                                <linearGradient id="colorCollected" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3}/>
                                <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                            <XAxis 
                                dataKey="date" 
                                stroke="#666" 
                                tick={{fill: '#666', fontSize: 12}} 
                                tickLine={false}
                                axisLine={false}
                                dy={10}
                            />
                            <YAxis 
                                stroke="#666" 
                                tick={{fill: '#666', fontSize: 12}} 
                                tickLine={false}
                                axisLine={false}
                                tickFormatter={(value) => `${value}€`}
                            />
                            <Tooltip 
                                contentStyle={{ 
                                backgroundColor: '#1A1A1A', 
                                borderColor: '#333', 
                                borderRadius: '12px',
                                boxShadow: '0 10px 30px rgba(0,0,0,0.5)'
                                }}
                                itemStyle={{ color: '#fff', padding: '4px 0' }}
                                cursor={{ stroke: '#333', strokeWidth: 1 }}
                            />
                            <Area 
                                type="monotone" 
                                dataKey="contracted" 
                                stroke="#F0C300" 
                                strokeWidth={4} 
                                fillOpacity={1} 
                                fill="url(#colorContracted)" 
                                name="Argent Contracté" 
                            />
                            <Area 
                                type="monotone" 
                                dataKey="collected" 
                                stroke="#3B82F6" 
                                strokeWidth={4} 
                                fillOpacity={1} 
                                fill="url(#colorCollected)" 
                                name="Argent Collecté" 
                            />
                            </AreaChart>
                        </ResponsiveContainer>
                        </div>
                    </div>
                </div>
            )
        default: return null
    }
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <header className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold text-white mb-1">Tableau de Bord</h2>
          <p className="text-muted">Bienvenue sur votre espace Branders.</p>
        </div>
        <div className="flex items-center gap-4">
            <button 
                onClick={() => setIsCustomizing(!isCustomizing)}
                className={`flex items-center gap-2 px-4 py-2 rounded-full border transition-all ${isCustomizing ? 'bg-primary text-black border-primary' : 'bg-surface border-border text-muted hover:text-white'}`}
            >
                <Settings size={16} />
                {isCustomizing ? 'Terminer' : 'Personnaliser'}
            </button>
            <div className="bg-surface border border-border rounded-full px-4 py-2 flex items-center gap-2 text-sm text-muted">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                Système opérationnel
            </div>
        </div>
      </header>
      
      <div className="flex flex-col gap-6">
        {layoutOrder.map((id, index) => renderWidget(id, index))}
      </div>
    </div>
  )
}
"""

for path, content in files.items():
    with open(path, "w") as f:
        f.write(content)
    print(f"Updated {path}")
