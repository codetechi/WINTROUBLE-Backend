import { motion, AnimatePresence } from 'framer-motion'
import { Bell, CheckCircle, AlertTriangle, XCircle, Info, Check, Trash2, BellOff } from 'lucide-react'

const CFG = {
  success: { icon:CheckCircle, color:'#2ed573', bg:'rgba(46,213,115,0.1)',  border:'rgba(46,213,115,0.25)', label:'SUCCESS' },
  warning: { icon:AlertTriangle,color:'#ffa502', bg:'rgba(255,165,2,0.1)',  border:'rgba(255,165,2,0.25)',  label:'WARNING' },
  danger:  { icon:XCircle,     color:'#ff4757', bg:'rgba(255,71,87,0.1)',   border:'rgba(255,71,87,0.25)',  label:'ALERT' },
  info:    { icon:Info,        color:'#00d4ff', bg:'rgba(0,212,255,0.1)',   border:'rgba(0,212,255,0.25)',  label:'INFO' },
}

export default function NotificationsPanel({ T, isDark, notifications, setNotifications }) {
  const unread  = notifications.filter(n => !n.read)
  const markRead = id => setNotifications(p => p.map(n => n.id===id ? {...n,read:true} : n))
  const dismiss  = id => setNotifications(p => p.filter(n => n.id!==id))
  const markAll  = () => setNotifications(p => p.map(n => ({...n,read:true})))
  const clearAll = () => setNotifications([])

  const btn = (color, bg, border) => ({
    display:'inline-flex', alignItems:'center', gap:6, cursor:'pointer',
    padding:'7px 14px', borderRadius:8, border:`1px solid ${border}`,
    background:bg, color, fontFamily:'Orbitron', fontSize:10, fontWeight:600,
    letterSpacing:'0.06em', outline:'none',
  })

  return (
    <div style={{ maxWidth:680, margin:'0 auto' }}>
      <div style={{ marginBottom:20 }}>
        <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:6 }}>
          <Bell size={20} color={T.accent} />
          <h1 style={{ fontFamily:'Orbitron', fontWeight:700, fontSize:20, color:T.text, letterSpacing:'0.06em' }}>NOTIFICATIONS</h1>
          {unread.length > 0 && (
            <span style={{ padding:'2px 10px', borderRadius:20, background:'rgba(255,71,87,0.15)', border:'1px solid rgba(255,71,87,0.35)', fontFamily:'Orbitron', fontSize:10, color:'#ff4757', fontWeight:700 }}>
              {unread.length} NEW
            </span>
          )}
        </div>
        <p style={{ color:T.textDim, fontSize:14 }}>System alerts, scan results, and important notifications.</p>
      </div>

      {notifications.length > 0 && (
        <div style={{ display:'flex', gap:10, marginBottom:16 }}>
          {unread.length > 0 && (
            <button style={btn(T.accent, T.accentDim, T.accentBorder)} onClick={markAll}>
              <Check size={12} /> MARK ALL READ
            </button>
          )}
          <button style={{ ...btn('#ff4757','rgba(255,71,87,0.08)','rgba(255,71,87,0.2)'), marginLeft:'auto' }} onClick={clearAll}>
            <Trash2 size={12} /> CLEAR ALL
          </button>
        </div>
      )}

      <AnimatePresence>
        {notifications.length === 0 ? (
          <motion.div key="empty" initial={{ opacity:0 }} animate={{ opacity:1 }}
            style={{ display:'flex', flexDirection:'column', alignItems:'center', padding:'80px 0', gap:16 }}
          >
            <div style={{ width:60, height:60, borderRadius:'50%', background:T.accentDim, border:`1px solid ${T.border}`, display:'flex', alignItems:'center', justifyContent:'center' }}>
              <BellOff size={26} color={T.textFaint} />
            </div>
            <div style={{ textAlign:'center' }}>
              <div style={{ fontFamily:'Orbitron', fontSize:13, color:T.textDim, letterSpacing:'0.08em', marginBottom:4 }}>NO NOTIFICATIONS</div>
              <p style={{ fontSize:12, color:T.textFaint }}>All clear — no system alerts at this time</p>
            </div>
          </motion.div>
        ) : notifications.map((n, i) => {
          const c = CFG[n.type] || CFG.info
          const Icon = c.icon
          return (
            <motion.div
              key={n.id} layout
              initial={{ opacity:0, x:20 }} animate={{ opacity:1, x:0 }} exit={{ opacity:0, x:-20, height:0 }}
              transition={{ delay:i*0.04 }}
              style={{
                display:'flex', alignItems:'flex-start', gap:12,
                padding:'14px 16px', borderRadius:12, marginBottom:10,
                background: n.read ? T.panel : (isDark?'rgba(5,10,20,0.95)':'rgba(255,255,255,0.95)'),
                border: n.read ? `1px solid ${T.border}` : `1px solid ${c.border}`,
                opacity: n.read ? 0.72 : 1,
                transition:'all 0.2s',
                position:'relative',
              }}
            >
              <div style={{ width:36, height:36, borderRadius:8, flexShrink:0, background:c.bg, border:`1px solid ${c.border}`, display:'flex', alignItems:'center', justifyContent:'center' }}>
                <Icon size={16} color={c.color} />
              </div>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:3 }}>
                  <span style={{ fontFamily:'Orbitron', fontSize:9, color:c.color, letterSpacing:'0.1em' }}>{c.label}</span>
                  {!n.read && <div style={{ width:5, height:5, borderRadius:'50%', background:c.color, boxShadow:`0 0 4px ${c.color}`, animation:'pulse 1.5s infinite' }} />}
                </div>
                <p style={{ fontSize:13, fontWeight:500, color:T.text, marginBottom:3 }}>{n.message}</p>
                <span style={{ fontFamily:'Share Tech Mono', fontSize:11, color:T.textFaint }}>{n.time}</span>
              </div>
              <div style={{ display:'flex', gap:6, flexShrink:0 }}>
                {!n.read && (
                  <motion.button whileHover={{ scale:1.1 }} whileTap={{ scale:0.9 }}
                    onClick={() => markRead(n.id)}
                    style={{ width:28, height:28, borderRadius:6, background:'rgba(46,213,115,0.1)', border:'1px solid rgba(46,213,115,0.25)', color:'#2ed573', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}
                  ><Check size={12} /></motion.button>
                )}
                <motion.button whileHover={{ scale:1.1 }} whileTap={{ scale:0.9 }}
                  onClick={() => dismiss(n.id)}
                  style={{ width:28, height:28, borderRadius:6, background:'rgba(255,71,87,0.08)', border:'1px solid rgba(255,71,87,0.22)', color:'#ff4757', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}
                ><Trash2 size={12} /></motion.button>
              </div>
            </motion.div>
          )
        })}
      </AnimatePresence>
    </div>
  )
}