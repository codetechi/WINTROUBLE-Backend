import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Sidebar from './components/Sidebar'
import Navbar  from './components/Navbar'
import SmartScanPanel      from './components/SmartScanPanel'
import DiagnosisPanel      from './components/DiagnosisPanel'
import PredictionPanel     from './components/PredictionPanel'
import AnalyticsPanel      from './components/AnalyticsPanel'
import LogsPanel           from './components/LogsPanel'
import NotificationsPanel  from './components/NotificationsPanel'
import ProfilePanel        from './components/ProfilePanel'
import SettingsPanel       from './components/SettingsPanel'
import { useTheme } from './theme'

export default function App() {
  const [isDark,      setIsDark]      = useState(true)
  const [page,        setPage]        = useState('scan')
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [scanResult,  setScanResult]  = useState(null)
  const [scanHistory, setScanHistory] = useState([])
  const [notifications, setNotifications] = useState([
    { id:1, type:'success', message:'WIN TROUBLE backend connected', time:'Just now', read:false },
    { id:2, type:'warning', message:'High CPU utilization detected (87%)', time:'5 mins ago', read:false },
    { id:3, type:'danger',  message:'Windows Update service stopped', time:'1 hr ago', read:true },
    { id:4, type:'info',    message:'Disk cleanup recommended (92% full)', time:'3 hrs ago', read:true },
  ])

  const T = useTheme(isDark)

  const addScan = (result) => {
    const entry = {
      id: Date.now(),
      time: new Date().toLocaleString(),
      issue: result.issueTitle,
      reason: result.reason,
      severity: result.severity || 'High',
      status: 'Resolved',
    }
    setScanHistory(prev => [entry, ...prev])
    setNotifications(prev => [{
      id: Date.now(),
      type: result.severity === 'High' ? 'danger' : result.severity === 'Medium' ? 'warning' : 'success',
      message: `Scan complete: [${result.severity || 'High'}] ${result.issueTitle}`,
      time: 'Just now',
      read: false,
    }, ...prev])
  }

  const unread = notifications.filter(n => !n.read).length

  const pages = {
    scan:          <SmartScanPanel     T={T} isDark={isDark} onScanComplete={addScan} scanResult={scanResult} setScanResult={setScanResult} />,
    diagnosis:     <DiagnosisPanel     T={T} isDark={isDark} />,
    prediction:    <PredictionPanel    T={T} isDark={isDark} />,
    analytics:     <AnalyticsPanel     T={T} isDark={isDark} />,
    logs:          <LogsPanel          T={T} isDark={isDark} scanHistory={scanHistory} />,
    notifications: <NotificationsPanel T={T} isDark={isDark} notifications={notifications} setNotifications={setNotifications} />,
    profile:       <ProfilePanel       T={T} isDark={isDark} />,
    settings:      <SettingsPanel      T={T} isDark={isDark} toggleTheme={() => setIsDark(d => !d)} />,
  }

  return (
    <div style={{
      display: 'flex',
      height: '100vh',
      width: '100vw',
      overflow: 'hidden',
      background: isDark
        ? 'linear-gradient(135deg,#020812 0%,#050a14 50%,#071020 100%)'
        : 'linear-gradient(135deg,#dce8f4 0%,#e8f2f8 50%,#f0f6fc 100%)',
      position: 'relative',
    }}>
      {/* Grid overlay */}
      <div style={{
        position:'fixed', inset:0, pointerEvents:'none', zIndex:0,
        backgroundImage:'linear-gradient(rgba(0,212,255,0.025) 1px,transparent 1px),linear-gradient(90deg,rgba(0,212,255,0.025) 1px,transparent 1px)',
        backgroundSize:'40px 40px',
      }} />

      {/* Sidebar */}
      <Sidebar T={T} isDark={isDark} page={page} setPage={setPage} open={sidebarOpen} />

      {/* Right side: Navbar + Content */}
      <div style={{ display:'flex', flexDirection:'column', flex:1, minWidth:0, position:'relative', zIndex:1 }}>
        <Navbar
          T={T} isDark={isDark}
          toggleTheme={() => setIsDark(d => !d)}
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          unread={unread}
          setPage={setPage}
        />

        <main style={{ flex:1, overflowY:'auto', overflowX:'hidden', padding:'24px' }}>
          <AnimatePresence mode="wait">
            <motion.div
              key={page}
              initial={{ opacity:0, y:14, filter:'blur(3px)' }}
              animate={{ opacity:1, y:0,  filter:'blur(0px)' }}
              exit={{    opacity:0, y:-10, filter:'blur(3px)' }}
              transition={{ duration:0.28, ease:'easeOut' }}
            >
              {pages[page] || pages.scan}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  )
}