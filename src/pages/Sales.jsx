import { useState, useEffect } from 'react'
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
