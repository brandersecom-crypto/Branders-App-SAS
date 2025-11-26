import os

content = """import { useState, useEffect } from 'react'
import { Plus, DollarSign, Calendar, CheckCircle, AlertCircle, User, ArrowRight } from 'lucide-react'
import { storage } from '../services/storage'
import { format, addMonths } from 'date-fns'
import { fr } from 'date-fns/locale'

export default function Sales() {
  const [sales, setSales] = useState([])
  const [prospects, setProspects] = useState([])
  const [payments, setPayments] = useState([])
  const [showAddModal, setShowAddModal] = useState(false)
  const [newSale, setNewSale] = useState({
    prospectId: '', contractDate: new Date().toISOString().split('T')[0], paymentPlan: '1x 1500'
  })

  useEffect(() => {
    setSales(storage.getSales())
    setProspects(storage.getProspects())
    setPayments(storage.getPayments())
  }, [])

  const handleCreateSale = (e) => {
    e.preventDefault()
    const saleId = Date.now().toString()
    
    // Create Sale
    const sale = {
      id: saleId,
      prospectId: newSale.prospectId,
      contractDate: newSale.contractDate,
      totalValue: 1500,
      paymentPlan: newSale.paymentPlan
    }
    storage.createSale(sale)

    // Generate Payments
    const planDetails = {
      '1x 1500': { count: 1, amount: 1500 },
      '2x 750': { count: 2, amount: 750 },
      '3x 500': { count: 3, amount: 500 }
    }
    const plan = planDetails[newSale.paymentPlan]
    
    const newPayments = []
    for (let i = 0; i < plan.count; i++) {
      newPayments.push({
        id: `${saleId}_${i+1}`,
        saleId: saleId,
        installmentNumber: i + 1,
        amount: plan.amount,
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
    setNewSale({ prospectId: '', contractDate: new Date().toISOString().split('T')[0], paymentPlan: '1x 1500' })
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

  const getProspectName = (id) => prospects.find(p => p.id === id)?.name || 'Inconnu'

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
                <th className="py-4 text-left text-sm font-bold text-muted uppercase tracking-wider border-b border-border">Montant</th>
                <th className="py-4 text-left text-sm font-bold text-muted uppercase tracking-wider border-b border-border">Échéance</th>
                <th className="py-4 text-left text-sm font-bold text-muted uppercase tracking-wider border-b border-border">Statut</th>
                <th className="pr-6 py-4 text-right text-sm font-bold text-muted uppercase tracking-wider border-b border-border">Action</th>
              </tr>
            </thead>
            <tbody>
              {payments.sort((a,b) => new Date(a.dueDate) - new Date(b.dueDate)).map(p => {
                const isOverdue = new Date(p.dueDate) < new Date() && p.status !== 'Paid'
                return (
                  <tr key={p.id} className={`group transition-colors border-b border-border/50 hover:bg-surface-hover ${isOverdue ? 'bg-red-500/5' : ''}`}>
                    <td className="pl-6 py-4 font-medium text-white">
                      {getProspectName(sales.find(s => s.id === p.saleId)?.prospectId)}
                      <div className="text-xs text-muted font-normal mt-0.5">Versement {p.installmentNumber}</div>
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
                    <td className="pr-6 py-4 text-right">
                      <button 
                        onClick={() => togglePaymentStatus(p)}
                        className="text-xs font-medium border border-border rounded-lg px-3 py-1.5 text-muted hover:text-white hover:bg-white/5 transition-colors"
                      >
                        {p.status === 'Pending' ? 'Marquer Payé' : 'Modifier'}
                      </button>
                    </td>
                  </tr>
                )
              })}
               {payments.length === 0 && (
                 <tr>
                   <td colSpan="5" className="text-center py-12 text-muted">Aucun paiement prévu.</td>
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
              <div>
                <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-2">Plan de Paiement</label>
                <select 
                  className="w-full bg-bg border border-border rounded-lg p-3 text-white focus:border-primary outline-none"
                  value={newSale.paymentPlan}
                  onChange={e => setNewSale({...newSale, paymentPlan: e.target.value})}
                >
                  <option value="1x 1500">1x 1500€ (Comptant)</option>
                  <option value="2x 750">2x 750€ (2 Mois)</option>
                  <option value="3x 500">3x 500€ (3 Mois)</option>
                </select>
              </div>
              
              <div className="p-4 bg-surface-hover rounded-xl border border-white/5">
                <div className="text-sm font-bold mb-3 text-white">Aperçu de l'échéancier :</div>
                <div className="space-y-2 text-sm text-muted">
                  {Array.from({length: parseInt(newSale.paymentPlan[0])}).map((_, i) => (
                    <div key={i} className="flex justify-between items-center bg-bg/50 p-2 rounded-lg">
                      <span className="flex items-center gap-2"><div className="w-5 h-5 rounded-full bg-primary/20 text-primary flex items-center justify-center text-xs font-bold">{i+1}</div> Paiement</span>
                      <span className="font-mono text-white">{format(addMonths(new Date(newSale.contractDate), i), 'd MMM', { locale: fr })} • {1500 / parseInt(newSale.paymentPlan[0])}€</span>
                    </div>
                  ))}
                </div>
              </div>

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

with open("src/pages/Sales.jsx", "w") as f:
    f.write(content)
