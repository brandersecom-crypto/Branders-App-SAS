import { useState, useEffect } from 'react'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'
import { storage } from '../services/storage'
import { format, subMonths, isAfter } from 'date-fns'
import { fr } from 'date-fns/locale'
import { TrendingUp, Users, ArrowUpRight, Wallet, MoreHorizontal, GraduationCap, ArrowLeft, ArrowRight, Settings, Sun, Moon } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function Dashboard() {
  const [data, setData] = useState([])
  const [balance, setBalance] = useState({ enes: 0, celian: 0 })
  const [stats, setStats] = useState({ activeClients: 0, conversionRate: 0, activeCoaching: 0, formationStudents: 0 })
  const [timeFilter, setTimeFilter] = useState('Mois')
  const [revenueSplit, setRevenueSplit] = useState([])
  const [layoutOrder, setLayoutOrder] = useState(['stats', 'balance', 'chart'])
  const [isCustomizing, setIsCustomizing] = useState(false)
  
  const { themeMode, toggleTheme } = useAuth()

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
                    
                    {/* Conversion Rate */}
                    <div className="bg-surface border border-border rounded-2xl p-6 shadow-card hover:border-primary/30 transition-colors group relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
                            <TrendingUp size={80} />
                        </div>
                        <div className="flex justify-between items-start mb-4">
                            <div className="p-3 bg-green-500/10 rounded-xl text-green-400"><TrendingUp size={24} /></div>
                        </div>
                        <div className="text-muted text-sm font-medium mb-1">Taux de Conversion</div>
                        <div className="text-4xl font-bold text-white">{stats.conversionRate}%</div>
                        <div className="text-xs text-muted mt-3">Prospects → Clients</div>
                    </div>

                    {/* Revenue Split Pie */}
                    <div className="bg-surface border border-border rounded-2xl p-6 shadow-card flex items-center justify-between relative overflow-hidden">
                        <div className="flex-1 z-10">
                            <h3 className="text-lg font-bold text-white mb-1">Répartition CA</h3>
                            <div className="text-2xl font-bold text-white mb-4">
                                {(revenueSplit[0]?.value + revenueSplit[1]?.value).toLocaleString()}€ <span className="text-xs text-muted font-normal">Total</span>
                            </div>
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
                        <div className="h-[120px] w-[120px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={revenueSplit}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={30}
                                        outerRadius={40}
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
                    <div className="bg-surface border border-primary/20 rounded-2xl p-8 shadow-card relative overflow-hidden flex flex-col justify-center">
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
                onClick={toggleTheme}
                className="p-2 rounded-full bg-surface border border-border text-muted hover:text-white transition-colors"
                title={themeMode === 'dark' ? 'Mode Jour' : 'Mode Nuit'}
            >
                {themeMode === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            </button>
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
