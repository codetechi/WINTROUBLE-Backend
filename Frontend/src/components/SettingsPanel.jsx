import { useState } from 'react'
import { motion } from 'framer-motion'
import { Settings, Sun, Moon, Bell, Clock, Shield, Cpu, Save, RotateCcw } from 'lucide-react'

function Toggle({ checked, onChange, color='#00d4ff' }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      style={{ width:44, height:24, borderRadius:12, border:'none', cursor:'pointer', position:'relative', flexShrink:0,
        background: checked ? color : 'rgba(255,255,255,0.1)',
        boxShadow: checked ? `0 0 8px ${color}55` : 'none',
        transition:'all 0.3s',
      }}
    >
      <motion.div
        animate={{ x: checked ? 22 : 2 }}
        transition={{ type:'spring', stiffness:500, damping:30 }}
        style={{ width:16, height:16, borderRadius:'50%', background:'#fff', position:'absolute', top:4, boxShadow:'0 1px 3px rgba(0,0,0,0.3)' }}
      />
    </button>
  )
}

function Sel({ value, onChange, options, T }) {
  return (
    <select value={value} onChange={e => onChange(e.target.value)} style={{
      padding:'6px 10px', borderRadius:7, outline:'none', cursor:'pointer',
      background: T.panel, border:`1px solid ${T.border}`,
      color:T.text, fontFamily:'Share Tech Mono', fontSize:12,
    }}>
      {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  )
}

function Section({ T, title, icon:Icon, children }) {
  return (
    <motion.div
      initial={{ opacity:0, y:14 }} animate={{ opacity:1, y:0 }}
      style={{ borderRadius:12, overflow:'hidden', background:T.panel, border:`1px solid ${T.border}`, backdropFilter:'blur(12px)', marginBottom:14 }}
    >
      <div style={{ padding:'12px 18px', borderBottom:`1px solid ${T.border}`, display:'flex', alignItems:'center', gap:8 }}>
        <Icon size={14} color={T.accent} />
        <span style={{ fontFamily:'Orbitron', fontWeight:700, fontSize:12, color:T.text, letterSpacing:'0.08em' }}>{title}</span>
      </div>
      <div style={{ padding:'16px 18px', display:'flex', flexDirection:'column', gap:16 }}>{children}</div>
    </motion.div>
  )
}

function Row({ T, label, desc, children }) {
  return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', gap:16 }}>
      <div>
        <div style={{ fontSize:13, fontWeight:500, color:T.text, marginBottom:2 }}>{label}</div>
        {desc && <div style={{ fontSize:11, color:T.textDim }}>{desc}</div>}
      </div>
      {children}
    </div>
  )
}

const DEFAULTS = { darkMode:true, notifs:true, highOnly:false, autoScan:true, freq:'30', deepScan:false, autoFix:false, cpuThr:'80', memThr:'85', diskThr:'90', startScan:true, logRet:'30', fmt:'json' }

export default function SettingsPanel({ T, isDark, toggleTheme }) {
  const [s, setS]    = useState({ ...DEFAULTS, darkMode:isDark })
  const [saved, setSaved] = useState(false)
  const upd = (k, v) => setS(p => ({ ...p, [k]:v }))

  const save = () => {
    if (s.darkMode !== isDark) toggleTheme()
    setSaved(true)
    setTimeout(() => setSaved(false), 2200)
  }

  const freqOpts = [
    { value:'5',    label:'Every 5 minutes' },
    { value:'15',   label:'Every 15 minutes' },
    { value:'30',   label:'Every 30 minutes' },
    { value:'60',   label:'Every hour' },
    { value:'1440', label:'Daily' },
  ]

  return (
    <div style={{ maxWidth:640, margin:'0 auto' }}>
      <div style={{ marginBottom:20 }}>
        <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:6 }}>
          <Settings size={20} color={T.accent} />
          <h1 style={{ fontFamily:'Orbitron', fontWeight:700, fontSize:20, color:T.text, letterSpacing:'0.06em' }}>SETTINGS</h1>
        </div>
        <p style={{ color:T.textDim, fontSize:14 }}>Configure scan behavior, alerts, and dashboard preferences.</p>
      </div>

      <Section T={T} title="APPEARANCE" icon={isDark ? Moon : Sun}>
        <Row T={T} label="Dark Mode" desc="Use dark cyber theme across the dashboard">
          <Toggle checked={s.darkMode} onChange={v => upd('darkMode',v)} />
        </Row>
      </Section>

      <Section T={T} title="NOTIFICATIONS" icon={Bell}>
        <Row T={T} label="Enable Notifications" desc="Show alerts for detected issues">
          <Toggle checked={s.notifs} onChange={v => upd('notifs',v)} />
        </Row>
        <Row T={T} label="High Priority Only" desc="Only notify for critical and high severity issues">
          <Toggle checked={s.highOnly} onChange={v => upd('highOnly',v)} color="#ffa502" />
        </Row>
      </Section>

      <Section T={T} title="SCAN CONFIGURATION" icon={Cpu}>
        <Row T={T} label="Auto Scan" desc="Automatically scan at set intervals">
          <Toggle checked={s.autoScan} onChange={v => upd('autoScan',v)} />
        </Row>
        <Row T={T} label="Scan Frequency">
          <Sel T={T} value={s.freq} onChange={v => upd('freq',v)} options={freqOpts} />
        </Row>
        <Row T={T} label="Deep Scan Mode" desc="Thorough analysis — uses more CPU">
          <Toggle checked={s.deepScan} onChange={v => upd('deepScan',v)} color="#ffa502" />
        </Row>
        <Row T={T} label="Auto-Fix Minor Issues" desc="Apply safe fixes without prompting">
          <Toggle checked={s.autoFix} onChange={v => upd('autoFix',v)} color="#2ed573" />
        </Row>
        <Row T={T} label="Scan on Startup" desc="Run a scan when the dashboard opens">
          <Toggle checked={s.startScan} onChange={v => upd('startScan',v)} />
        </Row>
      </Section>

      <Section T={T} title="ALERT THRESHOLDS" icon={Shield}>
        <Row T={T} label="CPU Alert Threshold">
          <Sel T={T} value={s.cpuThr} onChange={v => upd('cpuThr',v)} options={[50,60,70,80,90,95].map(n=>({value:String(n),label:`${n}%`}))} />
        </Row>
        <Row T={T} label="Memory Alert Threshold">
          <Sel T={T} value={s.memThr} onChange={v => upd('memThr',v)} options={[60,70,80,85,90,95].map(n=>({value:String(n),label:`${n}%`}))} />
        </Row>
        <Row T={T} label="Disk Alert Threshold">
          <Sel T={T} value={s.diskThr} onChange={v => upd('diskThr',v)} options={[70,80,85,90,95].map(n=>({value:String(n),label:`${n}%`}))} />
        </Row>
      </Section>

      <Section T={T} title="LOGS & DATA" icon={Clock}>
        <Row T={T} label="Log Retention">
          <Sel T={T} value={s.logRet} onChange={v => upd('logRet',v)} options={[{value:'7',label:'7 days'},{value:'14',label:'14 days'},{value:'30',label:'30 days'},{value:'90',label:'90 days'},{value:'365',label:'1 year'}]} />
        </Row>
        <Row T={T} label="Export Format">
          <Sel T={T} value={s.fmt} onChange={v => upd('fmt',v)} options={[{value:'json',label:'JSON'},{value:'csv',label:'CSV'},{value:'txt',label:'Plain Text'}]} />
        </Row>
      </Section>

      <div style={{ display:'flex', gap:12, paddingBottom:24 }}>
        <motion.button
          onClick={save}
          whileHover={{ scale:1.02, y:-1 }} whileTap={{ scale:0.98 }}
          style={{
            display:'flex', alignItems:'center', gap:8,
            padding:'12px 28px', borderRadius:10, border:'none', cursor:'pointer',
            background: saved ? 'linear-gradient(135deg,#2ed573,#00aa55)' : 'linear-gradient(135deg,#00d4ff,#0088bb)',
            color:'#020812', fontFamily:'Orbitron', fontWeight:700, fontSize:12, letterSpacing:'0.1em',
            boxShadow: saved ? '0 0 18px rgba(46,213,115,0.4)' : '0 0 18px rgba(0,212,255,0.3)',
          }}
        >
          <Save size={14} /> {saved ? 'SAVED!' : 'SAVE SETTINGS'}
        </motion.button>

        <motion.button
          onClick={() => setS({ ...DEFAULTS, darkMode:isDark })}
          whileHover={{ scale:1.02 }} whileTap={{ scale:0.98 }}
          style={{
            display:'flex', alignItems:'center', gap:8,
            padding:'12px 20px', borderRadius:10, cursor:'pointer',
            background:T.accentDim, border:`1px solid ${T.border}`,
            color:T.textDim, fontFamily:'Orbitron', fontWeight:600, fontSize:11, letterSpacing:'0.08em',
            outline:'none',
          }}
        >
          <RotateCcw size={13} /> RESET DEFAULTS
        </motion.button>
      </div>
    </div>
  )
}