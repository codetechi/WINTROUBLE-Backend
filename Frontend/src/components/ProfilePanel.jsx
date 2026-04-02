import { motion } from 'framer-motion'
import { User, Shield, Clock, Cpu, HardDrive, Wifi, Award, Activity, Monitor } from 'lucide-react'

export default function ProfilePanel({ T, isDark }) {
  const stats = [
    { label:'Total Scans',    val:'142', icon:Activity, color:'#00d4ff' },
    { label:'Issues Fixed',   val:'89',  icon:Shield,   color:'#2ed573' },
    { label:'Uptime',         val:'99.2%',icon:Monitor, color:'#ffa502' },
    { label:'Threats Blocked',val:'34',  icon:Award,    color:'#ff4757' },
  ]
  const sysInfo = [
    { label:'OS',         val:'Windows 11 Pro 23H2',           icon:Monitor },
    { label:'Processor',  val:'Intel Core i7-13700K @ 3.4GHz', icon:Cpu },
    { label:'RAM',        val:'32 GB DDR5 5600MHz',             icon:HardDrive },
    { label:'Storage',    val:'1TB NVMe SSD (92% used)',        icon:HardDrive },
    { label:'Network',    val:'1 Gbps Ethernet — Connected',    icon:Wifi },
    { label:'Last Boot',  val:'January 15, 2024  06:30 AM',    icon:Clock },
  ]

  return (
    <div style={{ maxWidth:660, margin:'0 auto' }}>
      <div style={{ marginBottom:20 }}>
        <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:6 }}>
          <User size={20} color={T.accent} />
          <h1 style={{ fontFamily:'Orbitron', fontWeight:700, fontSize:20, color:T.text, letterSpacing:'0.06em' }}>USER PROFILE</h1>
        </div>
      </div>

      {/* Hero */}
      <motion.div
        initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }}
        style={{ padding:'24px', borderRadius:14, background:T.panel, border:`1px solid ${T.border}`, backdropFilter:'blur(16px)', marginBottom:16, position:'relative', overflow:'hidden' }}
      >
        <div style={{ position:'absolute', top:0, right:0, width:220, height:110, background:'radial-gradient(ellipse at top right,rgba(0,212,255,0.07) 0%,transparent 70%)', pointerEvents:'none' }} />
        <div style={{ display:'flex', alignItems:'center', gap:20 }}>
          <motion.div
            initial={{ scale:0 }} animate={{ scale:1 }} transition={{ type:'spring', stiffness:180, delay:0.1 }}
            style={{ position:'relative', flexShrink:0 }}
          >
            <div style={{
              width:76, height:76, borderRadius:16,
              background:'linear-gradient(135deg,#00d4ff,#0055aa)',
              display:'flex', alignItems:'center', justifyContent:'center',
              boxShadow:'0 0 28px rgba(0,212,255,0.38)',
            }}>
              <User size={34} color="#fff" />
            </div>
            <div style={{
              position:'absolute', bottom:-2, right:-2,
              width:18, height:18, borderRadius:'50%',
              background:'#2ed573', boxShadow:'0 0 8px #2ed573',
              display:'flex', alignItems:'center', justifyContent:'center',
              border: isDark?'2px solid #050a14':'2px solid #fff',
            }}>
              <div style={{ width:7, height:7, borderRadius:'50%', background:'#fff' }} />
            </div>
          </motion.div>
          <div style={{ flex:1 }}>
            <h2 style={{ fontFamily:'Orbitron', fontWeight:900, fontSize:20, color:T.text, letterSpacing:'0.06em', marginBottom:4 }}>AISHWARYA SHROFF</h2>
            <div style={{ display:'flex', alignItems:'center', gap:7, marginBottom:6 }}>
              <Shield size={13} color={T.accent} />
              <span style={{ fontFamily:'Orbitron', fontSize:12, color:T.accent, letterSpacing:'0.04em' }}>System Administrator</span>
            </div>
            <div style={{ display:'flex', alignItems:'center', gap:8 }}>
              <div style={{ width:6, height:6, borderRadius:'50%', background:'#2ed573', boxShadow:'0 0 4px #2ed573' }} />
              <span style={{ fontFamily:'Share Tech Mono', fontSize:11, color:'#2ed573' }}>ACTIVE SESSION</span>
              <span style={{ fontFamily:'Share Tech Mono', fontSize:11, color:T.textFaint }}>· Last scan: 1 minutes ago</span>
            </div>
          </div>
          <div style={{ padding:'12px 18px', borderRadius:12, background:T.accentDim, border:`1px solid ${T.accentBorder}`, textAlign:'center', flexShrink:0 }}>
            <div style={{ fontFamily:'Orbitron', fontWeight:900, fontSize:10, color:T.accent }}>LEVEL</div>
            <div style={{ fontFamily:'Orbitron', fontWeight:900, fontSize:28, color:T.accent, lineHeight:1 }}>5</div>
            <div style={{ fontFamily:'Share Tech Mono', fontSize:10, color:T.textFaint }}>ROOT</div>
          </div>
        </div>
      </motion.div>

      {/* Stats */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:12, marginBottom:16 }}>
        {stats.map(({ label, val, icon:Icon, color }, i) => (
          <motion.div
            key={label}
            initial={{ opacity:0, y:14 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.1+i*0.06 }}
            style={{ padding:'14px 16px', borderRadius:10, background:T.panel, border:`1px solid ${T.border}`, textAlign:'center' }}
          >
            <div style={{ width:32, height:32, borderRadius:8, background:`${color}18`, border:`1px solid ${color}35`, display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 8px' }}>
              <Icon size={14} color={color} />
            </div>
            <div style={{ fontFamily:'Orbitron', fontWeight:900, fontSize:20, color }}>{val}</div>
            <div style={{ fontFamily:'Orbitron', fontSize:8, color:T.textDim, letterSpacing:'0.08em', marginTop:3 }}>{label.toUpperCase()}</div>
          </motion.div>
        ))}
      </div>

      {/* System info */}
      <motion.div
        initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.25 }}
        style={{ borderRadius:12, overflow:'hidden', background:T.panel, border:`1px solid ${T.border}`, backdropFilter:'blur(12px)' }}
      >
        <div style={{ padding:'12px 18px', borderBottom:`1px solid ${T.border}` }}>
          <span style={{ fontFamily:'Orbitron', fontWeight:700, fontSize:13, color:T.text, letterSpacing:'0.06em' }}>SYSTEM INFORMATION</span>
        </div>
        <div style={{ padding:8 }}>
          {sysInfo.map(({ label, val, icon:Icon }, i) => (
            <motion.div
              key={label}
              initial={{ opacity:0, x:-8 }} animate={{ opacity:1, x:0 }} transition={{ delay:0.28+i*0.05 }}
              style={{ display:'flex', alignItems:'center', gap:12, padding:'9px 12px', borderRadius:7, transition:'background 0.15s', cursor:'default' }}
              onMouseEnter={e => e.currentTarget.style.background=T.rowHover}
              onMouseLeave={e => e.currentTarget.style.background='transparent'}
            >
              <Icon size={14} color={T.accent} style={{ flexShrink:0 }} />
              <span style={{ fontFamily:'Orbitron', fontSize:9, color:T.textFaint, letterSpacing:'0.08em', width:72, flexShrink:0 }}>{label.toUpperCase()}</span>
              <span style={{ fontFamily:'Share Tech Mono', fontSize:12, color:T.text }}>{val}</span>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  )
}