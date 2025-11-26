import { useState, useEffect } from 'react'
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock } from 'lucide-react'
import { storage } from '../services/storage'
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths, isToday } from 'date-fns'
import { fr } from 'date-fns/locale'

export default function Calendar() {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [events, setEvents] = useState([])

  useEffect(() => {
    const prospects = storage.getProspects()
    const payments = storage.getPayments()
    
    const allEvents = [
      ...prospects.filter(p => p.nextFollowUp).map(p => ({
        id: `followup-${p.id}`,
        date: p.nextFollowUp,
        title: `Relance: ${p.name}`,
        type: 'followup',
        details: p.comments
      })),
      ...payments.map(p => ({
        id: `payment-${p.id}`,
        date: p.dueDate,
        title: `Paiement: ${p.amount}€`,
        type: 'payment',
        status: p.status,
        details: p.status === 'Paid' ? `Payé à ${p.recipient}` : 'En attente'
      }))
    ]
    
    setEvents(allEvents)
  }, [])

  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1))
  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1))
  const today = () => {
    const now = new Date()
    setCurrentDate(now)
    setSelectedDate(now)
  }

  const days = eachDayOfInterval({
    start: startOfWeek(startOfMonth(currentDate), { locale: fr }),
    end: endOfWeek(endOfMonth(currentDate), { locale: fr })
  })

  const getEventsForDay = (date) => {
    return events.filter(e => isSameDay(new Date(e.date), date))
  }

  const selectedDayEvents = getEventsForDay(selectedDate)

  return (
    <div className="max-w-7xl mx-auto h-full flex gap-6">
      {/* Main Calendar Grid */}
      <div className="flex-1 bg-surface border border-border rounded-2xl p-6 shadow-card flex flex-col">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-white capitalize flex items-center gap-3">
            <CalendarIcon className="text-primary" />
            {format(currentDate, 'MMMM yyyy', { locale: fr })}
          </h2>
          <div className="flex items-center gap-2 bg-surface-hover rounded-lg p-1 border border-border">
            <button onClick={prevMonth} className="p-2 hover:bg-white/10 rounded-md text-muted hover:text-white transition-colors"><ChevronLeft size={20} /></button>
            <button onClick={today} className="px-3 py-1 text-sm font-bold text-white hover:bg-white/10 rounded-md transition-colors">Aujourd'hui</button>
            <button onClick={nextMonth} className="p-2 hover:bg-white/10 rounded-md text-muted hover:text-white transition-colors"><ChevronRight size={20} /></button>
          </div>
        </div>

        {/* Days Header */}
        <div className="grid grid-cols-7 mb-4">
          {['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map(day => (
            <div key={day} className="text-center text-xs font-bold text-muted uppercase tracking-wider py-2">{day}</div>
          ))}
        </div>
        
        {/* Grid */}
        <div className="grid grid-cols-7 flex-1 auto-rows-fr gap-px bg-border border border-border rounded-xl overflow-hidden shadow-inner">
          {days.map((day, idx) => {
            const dayEvents = getEventsForDay(day)
            const isSelected = isSameDay(day, selectedDate)
            const isCurrentMonth = isSameMonth(day, currentDate)
            
            return (
              <div 
                key={idx} 
                onClick={() => setSelectedDate(day)}
                className={`bg-surface p-2 min-h-[100px] cursor-pointer transition-all hover:bg-surface-hover relative group flex flex-col gap-1
                  ${!isCurrentMonth ? 'bg-bg/50 text-muted/30' : ''}
                  ${isSelected ? 'bg-surface-hover ring-1 ring-inset ring-primary' : ''}
                `}
              >
                <div className={`text-sm font-medium w-7 h-7 flex items-center justify-center rounded-full mb-1
                  ${isToday(day) ? 'bg-primary text-black font-bold shadow-glow' : 'text-muted'}
                  ${isSelected && !isToday(day) ? 'text-white' : ''}
                `}>
                  {format(day, 'd')}
                </div>
                
                {/* Event Dots/Bars */}
                <div className="flex flex-col gap-1 overflow-hidden">
                  {dayEvents.slice(0, 3).map((e, i) => (
                    <div key={i} className={`text-[10px] px-1.5 py-0.5 rounded truncate font-medium border
                      ${e.type === 'payment' 
                        ? 'bg-green-500/10 text-green-400 border-green-500/20' 
                        : 'bg-primary/10 text-primary border-primary/20'
                      }`}>
                      {e.title}
                    </div>
                  ))}
                  {dayEvents.length > 3 && (
                    <div className="text-[10px] text-muted pl-1">+{dayEvents.length - 3} autres</div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Sidebar Details */}
      <div className="w-80 bg-surface border border-border rounded-2xl p-6 shadow-card flex flex-col h-full">
        <h3 className="text-xl font-bold text-white mb-1 capitalize border-b border-border pb-4">
          {format(selectedDate, 'EEEE d MMMM', { locale: fr })}
        </h3>
        
        <div className="flex-1 overflow-auto py-4 space-y-3">
          {selectedDayEvents.length > 0 ? (
            selectedDayEvents.map((e, i) => (
              <div key={i} className={`p-4 rounded-xl border transition-transform hover:translate-x-1
                ${e.type === 'payment' ? 'bg-green-500/5 border-green-500/20' : 'bg-primary/5 border-primary/20'}
              `}>
                <div className="flex justify-between items-start mb-1">
                  <span className={`text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded-full
                    ${e.type === 'payment' ? 'bg-green-500/20 text-green-400' : 'bg-primary/20 text-primary'}
                  `}>
                    {e.type === 'payment' ? 'Finance' : 'CRM'}
                  </span>
                  <Clock size={14} className="text-muted" />
                </div>
                <div className="font-bold text-white mb-1">{e.title}</div>
                {e.details && <div className="text-sm text-muted">{e.details}</div>}
              </div>
            ))
          ) : (
            <div className="text-center py-10 text-muted flex flex-col items-center">
              <div className="w-12 h-12 rounded-full bg-surface-hover flex items-center justify-center mb-3">
                <CalendarIcon size={20} />
              </div>
              <p>Aucun événement</p>
            </div>
          )}
        </div>
        
        <div className="pt-4 border-t border-border mt-auto">
          <button className="w-full py-3 rounded-xl border border-dashed border-border text-muted hover:text-white hover:border-primary hover:bg-primary/5 transition-all flex items-center justify-center gap-2 text-sm font-medium">
            <Plus size={16} /> Ajouter un événement
          </button>
        </div>
      </div>
    </div>
  )
}

function Plus({ size, className }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width={size} 
      height={size} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <path d="M5 12h14" />
      <path d="M12 5v14" />
    </svg>
  )
}
