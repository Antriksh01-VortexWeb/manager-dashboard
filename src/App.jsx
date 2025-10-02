import React, { useMemo, useState, useEffect } from "react";
import { Download, LayoutGrid, ListTodo, Banknote, FileBarChart, Search, MapPin, Award, TrendingUp, Trophy, Handshake, Users, User, CheckCircle, Clock, X, FileText, ChevronLeft, ChevronRight, CalendarDays, PlusCircle, UserPlus, FileSignature, Building, CircleUserRound, Edit } from "lucide-react";
import { ResponsiveContainer, LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip } from "recharts";

/**
 * Manager's Dashboard – Hybrid View (Updated Palette & Calendar)
 * Tech: React + Tailwind + Recharts + Lucide icons
 * Self‑contained UI. Combines manager's personal stats with team oversight tools.
 * **Mobile Responsive**: Includes an iOS-style top tab navigation for small screens.
 * **New Feature**: Interactive calendar for meeting management with create/edit/view functionality.
 */

// ----- New Color Palette -----
const TOKENS = {
  brand: "#003D2B",      // Pantone 350 C (Dark Green)
  brand600: "#00291D",
  brand50: "#E6F2EF",
  accent: "#B8860B",      // Dark Golden
  text: "#58595B",        // Pantone 425 C (Dark Gray)
  muted: "#A0A0A0",
  bg: "#F8FAFC",
  border: "#E0E0E0",
  white: "#FFFFFF",
  danger: "#D9534F",
  success: "#003D2B",
  warning: "#B8860B",
};


// ----- Demo Data -----
const MANAGER_PERSONAL_DATA = {
  id: "MGR-007", name: "Ali Hassan", photo: "https://randomuser.me/api/portraits/men/46.jpg",
  team: "Dubai Division", leads: 75, deals: 12, activities: 55, calls: 130,
  closures: 9, tasks: 30, missed: 4, conv: 16, commissionAED: 125000,
  commissionPct: 18, revenueAED: 4800000, clients: 25, meetingsBitrix: 40, ytdRank: 2,
};

const TEAM_AGENTS = [
    { id: "MGR-007", name: "Ali Hassan (Manager)", photo: MANAGER_PERSONAL_DATA.photo },
    { id: "AG-1027", name: "Aisha Khan", photo: "https://randomuser.me/api/portraits/women/44.jpg", leads: 42, monthlyCommissionAED: 68500, monthlyTargetAED: 80000, monthlySalesAED: 3400000, monthlySalesTargetAED: 4000000 },
    { id: "AG-1001", name: "Ahmed Al-Jaber", photo: "https://randomuser.me/api/portraits/men/32.jpg", leads: 58, monthlyCommissionAED: 92000, monthlyTargetAED: 100000, monthlySalesAED: 4600000, monthlySalesTargetAED: 5000000 },
    { id: "AG-1015", name: "Fatima Al-Fahim", photo: "https://randomuser.me/api/portraits/women/33.jpg", leads: 35, monthlyCommissionAED: 51000, monthlyTargetAED: 70000, monthlySalesAED: 2500000, monthlySalesTargetAED: 3500000 },
];

const MEETING_TYPES = [ 'Property viewing', 'Client meeting', 'Developer office visit with client', 'Developer office presentation', 'Transfer', 'Sales Progression admin', 'Company meeting' ];

// Comprehensive Meeting Data
const INITIAL_MEETINGS_DATA = [
  { id: "M-301", eventName: "Present Offer to Mr. Smith", type: "Client meeting", date: "2025-10-06", time: "14:00", location: "DIFC", lead: "Mr. Smith", property: "Apt 3401, Burj Khalifa", ownerId: "AG-1001", mappedUsers: { "AG-1001": "accepted", "MGR-007": "pending" }, notes: "Client is ready to negotiate.", checkedIn: false, status: 'Scheduled', outcome: '' },
  { id: "M-302", eventName: "Villa Viewing", type: "Property viewing", date: "2025-10-08", time: "11:00", location: "Palm Jumeirah", lead: "John Doe", property: "Villa G-12, Palm Jumeirah", ownerId: "AG-1027", mappedUsers: { "AG-1027": "accepted" }, notes: "Client is very interested in the penthouse apartment.", checkedIn: false, status: 'Scheduled', outcome: '' },
  { id: "M-303", eventName: "Team Strategy Sync", type: "Company meeting", date: "2025-10-10", time: "09:30", location: "Springfield HQ", lead: "", property: "", ownerId: "MGR-007", mappedUsers: { "MGR-007": "accepted", "AG-1027": "accepted", "AG-1001": "accepted", "AG-1015": "accepted"}, notes: "Q4 planning session.", checkedIn: true, status: 'Completed', outcome: 'Finalized Q4 targets and assigned roles for the upcoming marketing campaign.' },
  { id: "M-304", eventName: "Handover with Fatima", type: "Transfer", date: "2025-10-15", time: "15:00", location: "Downtown Dubai", lead: "", property: "Apt 3401, Burj Khalifa", ownerId: "AG-1015", mappedUsers: { "AG-1015": "accepted", "MGR-007": "accepted" }, notes: "Final paperwork.", checkedIn: false, status: 'Scheduled', outcome: '' },
  { id: "M-305", eventName: "Follow up with Chen", type: "Client meeting", date: "2025-10-10", time: "11:30", location: "Office", lead: "Mr. Chen", property: "", ownerId: "MGR-007", mappedUsers: { "MGR-007": "accepted" }, notes: "Sent follow-up email.", checkedIn: true, status: 'Completed', outcome: 'Client requested another viewing for next week.' },
];

// ----- UI Primitives -----
const Card = ({ children, className = "" }) => (<div className={`rounded-2xl bg-white border shadow-sm ${className}`} style={{ borderColor: TOKENS.border }}>{children}</div>);
const CardBody = ({ children, className = "" }) => (<div className={`p-4 ${className}`}>{children}</div>);
const Button = ({ children, variant="primary", className = "", ...props }) => {
  const styles = { 
    primary: { bg: TOKENS.brand, text: TOKENS.white, border: 'transparent' }, 
    outline: { bg: TOKENS.white, text: TOKENS.brand, border: TOKENS.border }, 
    ghost: { bg: 'transparent', text: TOKENS.brand, border: 'transparent' }
  };
  const s = styles[variant] || styles.primary;
  return <button className={`px-3 py-2 rounded-xl text-sm font-medium transition focus:outline-none focus:ring-2 border ${className}`} style={{ backgroundColor: s.bg, color: s.text, borderColor: s.border }} {...props}>{children}</button>;
};
const Badge = ({ children, color, bgColor, className="" }) => (<span className={`px-2 py-1 text-xs font-medium rounded-full ${className}`} style={{ backgroundColor: bgColor, color: color }}>{children}</span>);
const LargeProgressBar = ({ value, target, label, color = TOKENS.brand }) => {
    const pct = target > 0 ? Math.min(100, Math.round((value / target) * 100)) : 0;
    const formatAED = (num) => {
        if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M AED`;
        return `${(num / 1000).toFixed(0)}k AED`;
    }
    return (
        <div className="mb-4">
            <div className="flex justify-between items-end mb-1"><span className="font-semibold text-sm" style={{color: TOKENS.text}}>{label}</span><span className="text-xs font-medium" style={{color: TOKENS.muted}}>{formatAED(value)} / <span className="font-normal">{formatAED(target)}</span></span></div>
            <div className="h-4 rounded-full bg-slate-200 overflow-hidden border border-slate-300"><div className="h-full rounded-full flex items-center justify-end pr-2 transition-all duration-700 ease-out" style={{ width: `${pct}%`, backgroundColor: color }} ><span className="text-white font-bold text-[10px]">{pct > 15 ? `${pct}%` : ''}</span></div></div>
        </div>
    );
};
const Modal = ({ children, onClose, size = 'md' }) => {
    const sizeClasses = { md: 'max-w-md', lg: 'max-w-lg' };
    return (<div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"><div className="fixed inset-0" onClick={onClose} /><div className={`relative bg-white rounded-2xl shadow-xl w-full ${sizeClasses[size]} max-h-[90vh] overflow-y-auto`} onClick={(e) => e.stopPropagation()}>{children}</div></div>);
}

// ----- Page Components (Mobile optimized) -----

function Dashboard({ manager, team }) {
    const teamStats = useMemo(() => team.slice(1).reduce((a, c) => ({ totalLeads: a.totalLeads + c.leads, totalCommission: a.totalCommission + c.monthlyCommissionAED }), { totalLeads: 0, totalCommission: 0 }), [team]);
    return (
        <div className="grid grid-cols-1 gap-4">
            <Card><CardBody><h3 className="font-semibold mb-3 text-base" style={{ color: TOKENS.text }}>My Quick Stats</h3><div className="grid grid-cols-2 gap-3">{[{l:"My Leads", v:manager.leads}, {l:"My Deals", v:manager.deals}, {l:"My Meetings", v:manager.meetingsBitrix}, {l:"Commission", v:`${(manager.commissionAED/1000).toFixed(0)}k`}].map(s=>(<div key={s.l} className="p-3 rounded-xl border text-center"><div className="text-xl font-semibold" style={{color: TOKENS.brand}}>{s.v}</div><div className="text-[11px] mt-1" style={{color:TOKENS.muted}}>{s.l}</div></div>))}</div></CardBody></Card>
            <Card><CardBody><h3 className="font-semibold mb-3 text-base" style={{ color: TOKENS.text }}>Team Overview Today</h3><div className="grid grid-cols-2 gap-3">{[{l:'Team Leads', v:teamStats.totalLeads}, {l:'Team Commission', v:`${(teamStats.totalCommission/1000).toFixed(0)}k`}].map(s=>(<div key={s.l} className="p-3 rounded-xl border text-center"><div className="text-xl font-semibold" style={{color: TOKENS.brand}}>{s.v}</div><div className="text-[11px] mt-1" style={{color:TOKENS.muted}}>{s.l}</div></div>))}</div></CardBody></Card>
        </div>
    );
}

function TeamPerformance({ team }) {
    return (<div className="grid grid-cols-1 gap-4">{team.slice(1).map(agent => (<Card key={agent.id}><CardBody><div className="flex items-center gap-3 mb-3"><img src={agent.photo} alt={agent.name} className="w-12 h-12 rounded-full object-cover"/><div className="flex-1"><h4 className="font-semibold" style={{color: TOKENS.text}}>{agent.name}</h4><p className="text-xs" style={{color: TOKENS.muted}}>{agent.id}</p></div></div><LargeProgressBar value={agent.monthlyCommissionAED} target={agent.monthlyTargetAED} label="Commission" color={TOKENS.brand} /></CardBody></Card>))}</div>);
}

function TeamTargets({ team }) {
    return (<Card><CardBody><h3 className="font-semibold text-base mb-4" style={{color: TOKENS.text}}>Team Monthly Sales</h3><div className="space-y-4">{team.slice(1).map(a => (<div key={a.id}><div className="flex items-center gap-2 mb-2"><img src={a.photo} alt={a.name} className="w-8 h-8 rounded-full" /><span className="font-semibold text-sm" style={{color: TOKENS.text}}>{a.name}</span></div><LargeProgressBar value={a.monthlySalesAED} target={a.monthlySalesTargetAED} label="Sales Progress" color={TOKENS.brand} /></div>))}</div></CardBody></Card>);
}

// ----- NEW CALENDAR & MEETING COMPONENTS -----

function MeetingModal({ meetingData, date, onClose, onSave }) {
    const [formData, setFormData] = useState({
        eventName: '', type: MEETING_TYPES[0], time: '10:00', location: '', lead: '', property: '',
        mappedUsers: { [MANAGER_PERSONAL_DATA.id]: 'accepted' }, notes: '', status: 'Scheduled', outcome: '', ...meetingData,
        date: meetingData?.date || date
    });
    
    const handleSave = () => { onSave({ ...formData, id: formData.id || `M-${Date.now()}` }); onClose(); };
    const handleUserToggle = (userId) => {
        const newUsers = { ...formData.mappedUsers };
        if (newUsers[userId]) delete newUsers[userId]; else newUsers[userId] = 'pending';
        setFormData({ ...formData, mappedUsers: newUsers });
    };

    return (
        <Modal onClose={onClose} size="lg">
            <div className="p-5">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-bold" style={{color: TOKENS.text}}>{meetingData ? 'Edit Meeting' : 'Create Meeting'}</h2>
                    <Button onClick={onClose} variant="ghost" className="p-1 h-auto -mr-2"><X size={18} /></Button>
                </div>
                <div className="space-y-3">
                    <input type="text" placeholder="Event Name" value={formData.eventName} onChange={(e) => setFormData({...formData, eventName: e.target.value})} className="w-full p-2 border rounded-lg" style={{borderColor: TOKENS.border}}/>
                    <div className="grid grid-cols-2 gap-3">
                       <input type="date" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} className="w-full p-2 border rounded-lg bg-white" style={{borderColor: TOKENS.border}}/>
                       <input type="time" value={formData.time} onChange={e => setFormData({...formData, time: e.target.value})} className="w-full p-2 border rounded-lg" style={{borderColor: TOKENS.border}}/>
                    </div>
                    <select value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})} className="w-full p-2 border rounded-lg bg-white" style={{borderColor: TOKENS.border}}>{MEETING_TYPES.map(t=><option key={t}>{t}</option>)}</select>
                    <input type="text" placeholder="Location (e.g., Office)" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} className="w-full p-2 border rounded-lg" style={{borderColor: TOKENS.border}}/>
                    <input type="text" placeholder="Lead (e.g., Mr. Ahmed)" value={formData.lead} onChange={e => setFormData({...formData, lead: e.target.value})} className="w-full p-2 border rounded-lg" style={{borderColor: TOKENS.border}}/>
                    <input type="text" placeholder="Property (e.g., Marina Gate)" value={formData.property} onChange={e => setFormData({...formData, property: e.target.value})} className="w-full p-2 border rounded-lg" style={{borderColor: TOKENS.border}}/>
                    <textarea placeholder="Additional details..." value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} className="w-full p-2 border rounded-lg min-h-[60px]" style={{borderColor: TOKENS.border}}/>
                    
                    <div><h3 className="text-sm font-semibold mb-2 flex items-center gap-2" style={{color: TOKENS.text}}><UserPlus size={16}/> Mapped Users</h3>
                        <div className="grid grid-cols-2 gap-2 text-xs">
                            {TEAM_AGENTS.map(u => (
                                <label key={u.id} className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer ${formData.mappedUsers[u.id] ? 'bg-green-50' : 'bg-white'}`} style={{borderColor: formData.mappedUsers[u.id] ? TOKENS.success : TOKENS.border}}>
                                    <input type="checkbox" checked={!!formData.mappedUsers[u.id]} onChange={() => handleUserToggle(u.id)} className="form-checkbox h-4 w-4 rounded" style={{color:TOKENS.brand}}/>
                                    <img src={u.photo} className="w-6 h-6 rounded-full"/>
                                    <span>{u.name.split(' ')[0]}</span>
                                </label>
                            ))}
                        </div>
                    </div>
                </div>
                <div className="mt-5 flex justify-end gap-2">
                    <Button variant="outline" onClick={onClose}>Cancel</Button>
                    <Button variant="primary" onClick={handleSave}>Save Meeting</Button>
                </div>
            </div>
        </Modal>
    );
}

function MeetingOutcomeModal({ meeting, onClose, onSave }) {
    const [outcome, setOutcome] = useState(meeting.outcome || '');

    const handleSave = () => {
        onSave(meeting.id, outcome);
        onClose();
    };

    return (
        <Modal onClose={onClose}>
            <div className="p-5">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-bold" style={{color: TOKENS.text}}>Meeting Outcome</h2>
                    <Button onClick={onClose} variant="ghost" className="p-1 h-auto -mr-2"><X size={18} /></Button>
                </div>
                <p className="text-sm mb-2" style={{color: TOKENS.muted}}>Log the results for: <span className="font-semibold" style={{color: TOKENS.text}}>{meeting.eventName}</span></p>
                <textarea 
                    placeholder="E.g., Client signed the contract, scheduled follow-up for next Tuesday..." 
                    value={outcome} 
                    onChange={e => setOutcome(e.target.value)}
                    className="w-full p-2 border rounded-lg min-h-[120px]" 
                    style={{borderColor: TOKENS.border}}
                />
                <div className="mt-5 flex justify-end gap-2">
                    <Button variant="outline" onClick={onClose}>Cancel</Button>
                    <Button variant="primary" onClick={handleSave}>Save Outcome</Button>
                </div>
            </div>
        </Modal>
    );
}


function MyMeetings() {
    const today = new Date('2025-10-02');
    const [currentMonthDate, setCurrentMonthDate] = useState(today);
    const [selectedDate, setSelectedDate] = useState(today);
    const [meetings, setMeetings] = useState(INITIAL_MEETINGS_DATA);
    const [modalState, setModalState] = useState({ isOpen: false, data: null, date: null });
    const [outcomeModalState, setOutcomeModalState] = useState({ isOpen: false, meeting: null });
    
    const handleAction = (meetingId, action) => {
        let meetingToLogOutcome = null;
        setMeetings(prev => prev.map(m => {
            if (m.id !== meetingId) return m;
            const newMappedUsers = {...m.mappedUsers};
            if (action === 'accept' || action === 'reject') {
                newMappedUsers[MANAGER_PERSONAL_DATA.id] = action === 'accept' ? 'accepted' : 'rejected';
            }
            const updatedMeeting = {
                ...m,
                checkedIn: action === 'checkin' ? true : m.checkedIn,
                status: action === 'checkin' ? 'Completed' : m.status,
                mappedUsers: newMappedUsers,
            };
            if(action === 'checkin') meetingToLogOutcome = updatedMeeting;
            return updatedMeeting;
        }));
        if(meetingToLogOutcome) {
            setTimeout(() => setOutcomeModalState({ isOpen: true, meeting: meetingToLogOutcome }), 200);
        }
    };

    const handleOpenModal = (data, date) => setModalState({ isOpen: true, data, date: date.toISOString().split('T')[0] });
    const handleCloseModal = () => setModalState({ isOpen: false, data: null, date: null });
    
    const handleSaveMeeting = (meeting) => {
        setMeetings(prev => {
            const exists = prev.find(m => m.id === meeting.id);
            if (exists) return prev.map(m => m.id === meeting.id ? meeting : m);
            return [...prev, meeting];
        });
    };
    
    const handleSaveOutcome = (meetingId, outcome) => {
        setMeetings(prev => prev.map(m => m.id === meetingId ? { ...m, outcome } : m));
    };

    const calendarGrid = useMemo(() => {
        const year = currentMonthDate.getFullYear();
        const month = currentMonthDate.getMonth();
        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const grid = [];
        for (let i = 0; i < firstDay; i++) grid.push({ key: `pad-start-${i}`, pad: true });
        for (let i = 1; i <= daysInMonth; i++) {
            const date = new Date(year, month, i);
            const dateStr = date.toISOString().split('T')[0];
            const hasMeetings = meetings.some(m => m.date === dateStr);
            grid.push({ key: `day-${i}`, date, hasMeetings, isToday: date.toDateString() === today.toDateString(), isSelected: date.toDateString() === selectedDate.toDateString() });
        }
        while (grid.length % 7 !== 0) grid.push({ key: `pad-end-${grid.length}`, pad: true });
        return grid;
    }, [currentMonthDate, meetings, selectedDate]);

    const changeMonth = (delta) => {
        setCurrentMonthDate(d => new Date(d.getFullYear(), d.getMonth() + delta, 1));
    };

    const selectedDayMeetings = useMemo(() => {
        const dateStr = selectedDate.toISOString().split('T')[0];
        return meetings.filter(m => m.date === dateStr).sort((a,b) => a.time.localeCompare(b.time));
    }, [selectedDate, meetings]);

    return (<>
        {modalState.isOpen && <MeetingModal meetingData={modalState.data} date={modalState.date} onClose={handleCloseModal} onSave={handleSaveMeeting} />}
        {outcomeModalState.isOpen && <MeetingOutcomeModal meeting={outcomeModalState.meeting} onClose={() => setOutcomeModalState({isOpen: false, meeting: null})} onSave={handleSaveOutcome} />}
        <Card>
            <CardBody>
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                        <Button variant="outline" className="p-2 h-auto" onClick={() => changeMonth(-1)}><ChevronLeft size={16}/></Button>
                        <h3 className="font-bold text-base text-center w-32" style={{color: TOKENS.text}}>{currentMonthDate.toLocaleString('default', { month: 'long', year: 'numeric' })}</h3>
                        <Button variant="outline" className="p-2 h-auto" onClick={() => changeMonth(1)}><ChevronRight size={16}/></Button>
                    </div>
                     <Button onClick={() => handleOpenModal(null, selectedDate)} className="text-xs !py-1.5"><PlusCircle size={14} className="inline mr-1"/> Create</Button>
                </div>
                <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold" style={{color: TOKENS.muted}}>
                    {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i)=><div key={`${d}-${i}`} className="w-8 h-8 flex items-center justify-center">{d}</div>)}
                </div>
                <div className="grid grid-cols-7 gap-1 mt-1">
                    {calendarGrid.map(day => (
                        day.pad ? <div key={day.key}></div> :
                        <div key={day.key} className="flex justify-center" onClick={() => setSelectedDate(day.date)}>
                            <div className={`w-8 h-8 rounded-full flex flex-col items-center justify-center cursor-pointer relative ${day.isSelected ? 'bg-green-100' : ''} ${day.isToday ? 'border-2' : ''}`} style={{borderColor: TOKENS.brand}}>
                                <span className={`${day.isSelected ? 'font-bold' : ''}`} style={{color: TOKENS.text}}>{day.date.getDate()}</span>
                                {day.hasMeetings && <div className="absolute bottom-1 w-1 h-1 rounded-full" style={{backgroundColor: TOKENS.accent}}></div>}
                            </div>
                        </div>
                    ))}
                </div>
            </CardBody>
        </Card>
        
        <div className="mt-4">
            <div className="flex justify-between items-center px-2 mb-2">
                 <h3 className="font-bold" style={{color: TOKENS.text}}>Logged Meetings</h3>
            </div>
           
            <div className="space-y-3">
                {selectedDayMeetings.length === 0 && <div className="text-center text-sm py-8" style={{color:TOKENS.muted}}>No meetings for this day.</div>}
                {selectedDayMeetings.map(m => <MeetingListItem key={m.id} meeting={m} onAction={handleAction} onEdit={() => handleOpenModal(m, new Date(m.date))} onEditOutcome={() => setOutcomeModalState({ isOpen: true, meeting: m })}/>)}
            </div>
        </div>
        </>
    );
}

const MeetingListItem = ({ meeting, onAction, onEdit, onEditOutcome }) => {
    const { eventName, type, lead, time, date, location, notes, status, checkedIn, mappedUsers, outcome } = meeting;
    const isPending = mappedUsers[MANAGER_PERSONAL_DATA.id] === 'pending';
    const canCheckIn = status === 'Scheduled' && !checkedIn;

    const statusStyle = status === 'Scheduled' ? { bg: '#EBF5FF', text: '#3B82F6' } : { bg: TOKENS.brand50, text: TOKENS.brand };
    
    const DetailLine = ({ icon, text, title }) => text ? <div className="flex items-start gap-2 text-xs"><div className="w-4 pt-0.5" style={{color: TOKENS.muted}}>{icon}</div><div className="flex-1"><span className="font-semibold text-gray-400">{title}</span><span style={{color: TOKENS.text}}>{text}</span></div></div> : null;

    return (
        <Card className="overflow-hidden">
            <CardBody className="p-3">
                <div className="flex justify-between items-start mb-2">
                    <h4 className="font-bold text-sm flex-1 pr-2" style={{color: TOKENS.text}}>{eventName}</h4>
                    <Badge color={statusStyle.text} bgColor={statusStyle.bg}>{status}</Badge>
                </div>
                <div className="space-y-1.5">
                    <DetailLine icon={<Handshake size={14}/>} text={type} />
                    <DetailLine icon={<CircleUserRound size={14}/>} text={lead} />
                    <DetailLine icon={<Clock size={14}/>} text={`${new Date(date).toLocaleDateString('en-GB', {day:'2-digit', month:'2-digit', year:'numeric'})} at ${time}`} />
                    <DetailLine icon={<MapPin size={14}/>} text={location} />
                    {notes && <DetailLine icon={<FileSignature size={14}/>} text={notes} />}
                    {status === 'Completed' && outcome && <DetailLine icon={<CheckCircle size={14}/>} text={outcome} />}
                </div>
            </CardBody>
            <div className="bg-slate-50 p-3 flex gap-2 justify-end">
                {isPending && <>
                    <Button variant="outline" className="flex-1" onClick={() => onAction(meeting.id, 'reject')}>Reject</Button>
                    <Button variant="primary" className="flex-1" onClick={() => onAction(meeting.id, 'accept')}>Accept</Button>
                </>}
                {canCheckIn && !isPending && <Button variant="primary" className="w-full flex items-center justify-center gap-2" onClick={() => onAction(meeting.id, 'checkin')}><MapPin size={14}/> Check-in</Button>}
                {canCheckIn && <Button variant="ghost" className="p-2 h-auto" onClick={onEdit}><Edit size={14}/></Button>}
                {status === 'Completed' && <Button variant="outline" className="w-full" onClick={onEditOutcome}> {outcome ? 'Edit Outcome' : 'Add Outcome' }</Button>}
            </div>
        </Card>
    );
};


// ----- UNCHANGED COMPONENTS -----
function MyLeads() { return <Card><CardBody><h3 className="font-semibold text-base mb-3" style={{color: TOKENS.text}}>My Leads</h3><p className="text-center text-xs p-8" style={{color: TOKENS.muted}}>Lead management UI placeholder.</p></CardBody></Card>; }
function MyPipeline() { return <Card><CardBody><h3 className="font-semibold text-base mb-3" style={{color: TOKENS.text}}>My Pipeline</h3><p className="text-center text-xs p-8" style={{color: TOKENS.muted}}>Sales pipeline visualization placeholder.</p></CardBody></Card>; }
function MyTargets({ me }) {
    const monthlyTargets = { sales: { v: me.revenueAED, t: 6000000, l:"Monthly Sales Amount" }, commission: { v: me.commissionAED, t: 150000, l:"Monthly Commission Earned" } };
    return (<Card><CardBody><h3 className="font-semibold text-base mb-4" style={{color: TOKENS.text}}>My Monthly Targets</h3><div className="space-y-4"><LargeProgressBar value={monthlyTargets.sales.v} target={monthlyTargets.sales.t} label={monthlyTargets.sales.l} color={TOKENS.brand} /><LargeProgressBar value={monthlyTargets.commission.v} target={monthlyTargets.commission.t} label={monthlyTargets.commission.l} color={TOKENS.success} /></div></CardBody></Card>);
}
function MyEarnings() {
    const series = [{month: "Apr", payout: 95000}, {month: "May", payout: 115000}, {month: "Jun", payout: 98000}, {month: "Jul", payout: 141000}, {month: "Aug", payout: 125000}];
    return (<Card><CardBody><h3 className="font-semibold mb-4 text-base" style={{color: TOKENS.text}}>My Commission Payouts</h3><div style={{width:'100%', height:250}}><ResponsiveContainer width="100%" height="100%"><LineChart data={series} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}><CartesianGrid strokeDasharray="3 3" strokeOpacity={0.5}/><XAxis dataKey="month" fontSize={12} /><YAxis tickFormatter={(val) => `AED ${val/1000}k`} fontSize={12}/><Tooltip formatter={(val) => [`AED ${val.toLocaleString()}`, "Payout"]} contentStyle={{fontSize: '12px', borderRadius: '0.75rem', borderColor: TOKENS.border}} labelStyle={{fontWeight: 'bold'}} /><Line type="monotone" dataKey="payout" stroke={TOKENS.brand} strokeWidth={2} dot={{r:4}} activeDot={{r:6}} /></LineChart></ResponsiveContainer></div></CardBody></Card>);
}
function MyTasks() { 
    const tasks = [{ id: "T-501", title: "Review Aisha's report", due: "Today", status: "Urgent" }, { id: "T-502", title: "Approve marketing budget", due: "Tomorrow", status: "Upcoming" }, { id: "T-503", title: "Finalize Downtown deal", due: "Yesterday", status: "Overdue" }];
    const statusColors = { Urgent: TOKENS.danger, Upcoming: TOKENS.brand, Overdue: TOKENS.warning };
    return <Card><CardBody><h3 className="font-semibold mb-3 text-base" style={{color: TOKENS.text}}>My Tasks</h3><div className="space-y-2">{tasks.map(t=>(<div key={t.id} className="flex items-center gap-3 p-3 rounded-xl border bg-slate-50"><div className="flex-1"><p className="font-medium text-sm" style={{color: TOKENS.text}}>{t.title}</p><p className="text-xs" style={{color: TOKENS.muted}}>Due: {t.due}</p></div><Badge color={statusColors[t.status] || TOKENS.muted} bgColor={TOKENS.white}>{t.status}</Badge></div>))}</div></CardBody></Card>;
}
function Reports({ manager }) {
    return (<div className="space-y-4"><Card><CardBody><h3 className="font-semibold text-base mb-3" style={{color: TOKENS.text}}>My Performance</h3><div className="grid grid-cols-2 gap-3 text-center"><div className="p-3 border rounded-xl"><div className="text-xs" style={{color: TOKENS.muted}}>Leads</div><div className="font-semibold text-xl" style={{color: TOKENS.brand}}>{manager.leads}</div></div><div className="p-3 border rounded-xl"><div className="text-xs" style={{color: TOKENS.muted}}>Deals</div><div className="font-semibold text-xl" style={{color: TOKENS.brand}}>{manager.deals}</div></div><div className="p-3 border rounded-xl"><div className="text-xs" style={{color: TOKENS.muted}}>Commission</div><div className="font-semibold text-xl" style={{color: TOKENS.brand}}>{Math.round(manager.commissionAED/1000)}k</div></div><div className="p-3 border rounded-xl"><div className="text-xs" style={{color: TOKENS.muted}}>Conversion</div><div className="font-semibold text-xl" style={{color: TOKENS.brand}}>{manager.conv}%</div></div></div></CardBody></Card></div>);
}
// ----- END UNCHANGED COMPONENTS -----

// ----- Tabs Config (All tabs included) -----
const FULL_TABS = [
  { key: "dashboard", label: "Dashboard", icon: <LayoutGrid size={16}/> },
  { key: "team_performance", label: "Team Perf.", icon: <Users size={16}/> },
  { key: "team_targets", label: "Team Targets", icon: <Trophy size={16}/> },
  { key: "my_meetings", label: "Calendar", icon: <CalendarDays size={16}/> },
  { key: "my_tasks", label: "My Tasks", icon: <ListTodo size={16}/> },
  { key: "my_targets", label: "My Targets", icon: <Award size={16}/> },
  { key: "my_earnings", label: "My Earnings", icon: <Banknote size={16}/> },
  { key: "reports", label: "Reports", icon: <FileBarChart size={16}/> },
];

const TopTabBar = ({ activeTab, onTabChange }) => (
    <div className="px-4 border-b bg-white/80 backdrop-blur sticky top-[61px] z-10" style={{ borderColor: TOKENS.border }}>
        <div className="flex items-center gap-2 overflow-x-auto py-2 no-scrollbar">
            {FULL_TABS.map(t => (
                <button 
                    key={t.key} 
                    onClick={() => onTabChange(t.key)}
                    className={`px-3 py-1.5 rounded-lg text-xs border flex items-center gap-1.5 whitespace-nowrap ${activeTab === t.key ? 'font-semibold' : ''}`}
                    style={{ borderColor: TOKENS.border, backgroundColor: activeTab === t.key ? TOKENS.brand50 : TOKENS.white, color: activeTab === t.key ? TOKENS.brand : TOKENS.text }}
                >
                    <span className="shrink-0" style={{color: activeTab === t.key ? TOKENS.brand : TOKENS.muted}}>{React.cloneElement(t.icon, { size: 14 })}</span>
                    {t.label}
                </button>
            ))}
        </div>
        <style>{`.no-scrollbar::-webkit-scrollbar { display: none; } .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }`}</style>
    </div>
);

function ManagerDashboardApp() {
  const [tab, setTab] = useState('my_meetings'); // Default to new calendar view

  const CurrentPage = useMemo(() => {
    switch (tab) {
      case 'dashboard': return <Dashboard manager={MANAGER_PERSONAL_DATA} team={TEAM_AGENTS} />;
      case 'team_performance': return <TeamPerformance team={TEAM_AGENTS} />;
      case 'team_targets': return <TeamTargets team={TEAM_AGENTS} />;
      case 'my_leads': return <MyLeads />;
      case 'my_pipeline': return <MyPipeline />;
      case 'my_tasks': return <MyTasks />;
      case 'my_meetings': return <MyMeetings />;
      case 'my_targets': return <MyTargets me={MANAGER_PERSONAL_DATA}/>;
      case 'my_earnings': return <MyEarnings />;
      case 'reports': return <Reports manager={MANAGER_PERSONAL_DATA} />;
      default: return <Dashboard manager={MANAGER_PERSONAL_DATA} team={TEAM_AGENTS} />;
    }
  }, [tab]);

  return (
    <div className="h-full w-full flex flex-col font-sans text-sm" style={{ backgroundColor: TOKENS.bg, color: TOKENS.text }}>
      <header className="sticky top-0 z-20 border-b" style={{ backgroundColor: "rgba(255,255,255,0.8)", backdropFilter: 'blur(10px)', WebkitBackdropFilter: 'blur(10px)', borderColor: TOKENS.border }}>
        <div className="px-4 py-3 flex items-center gap-3">
          <img src={MANAGER_PERSONAL_DATA.photo} alt={MANAGER_PERSONAL_DATA.name} className="w-9 h-9 rounded-full object-cover border-2" style={{borderColor:TOKENS.brand}}/>
          <div>
              <div className="text-xs" style={{color: TOKENS.muted}}>{MANAGER_PERSONAL_DATA.name}</div>
              <div className="text-sm font-semibold" style={{color: TOKENS.text}}>Manager's Dashboard</div>
          </div>
        </div>
      </header>
      
      <TopTabBar activeTab={tab} onTabChange={setTab} />
      
      <main className="px-4 py-4 overflow-y-auto flex-1">{CurrentPage}</main>
    </div>
  );
}

// ----- Main Component: Renders the App inside an iPhone Mockup -----
export default function MobileScreenView() {
    return (
        <div className="w-full min-h-screen flex items-center justify-center bg-slate-800 p-4 font-sans">
            <div className="relative mx-auto border-gray-800 dark:border-gray-800 bg-gray-800 border-[10px] rounded-[2.5rem] h-[844px] w-[390px] shadow-xl">
                <div className="w-[140px] h-[18px] bg-gray-800 top-0 rounded-b-[1rem] left-1/2 -translate-x-1/2 absolute"></div>
                <div className="h-[32px] w-[3px] bg-gray-800 absolute -left-[13px] top-[104px] rounded-l-lg"></div>
                <div className="h-[32px] w-[3px] bg-gray-800 absolute -left-[13px] top-[172px] rounded-l-lg"></div>
                <div className="h-[48px] w-[3px] bg-gray-800 absolute -right-[13px] top-[142px] rounded-r-lg"></div>
                <div className="rounded-[2rem] overflow-hidden w-full h-full bg-white">
                    <ManagerDashboardApp />
                </div>
            </div>
        </div>
    );
}

