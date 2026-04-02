import { motion } from 'framer-motion'
import { ScrollText, Clock, AlertTriangle, CheckCircle, XCircle } from 'lucide-react'

const DEFAULT = [
  { id:1,  time:'2024-01-15 09:42', issue:'High CPU Utilization',          reason:'Performance',    severity:'High',   status:'Resolved' },
  { id:2,  time:'2024-01-15 08:15', issue:'Windows Update Service Stopped', reason:'Service Failure',severity:'Medium', status:'Resolved' },
  { id:3,  time:'2024-01-14 22:07', issue:'Disk Space Critical (94%)',      reason:'Storage',        severity:'High',   status:'In Progress' },
  { id:4,  time:'2024-01-14 17:33', issue:'Network Packet Loss',            reason:'Network',        severity:'Medium', status:'Resolved' },
  { id:5,  time:'2024-01-14 14:18', issue:'Memory Leak in chrome.exe',      reason:'Performance',    severity:'Medium', status:'Resolved' },
  { id:6,  time:'2024-01-14 11:05', issue:'Registry Corruption Detected',   reason:'System Integrity',severity:'High',  status:'Resolved' },
  { id:7,  time:'2024-01-13 19:50', issue:'Firewall Service Stopped',       reason:'Security',       severity:'High',   status:'Resolved' },
  { id:8,  time:'2024-01-13 16:22', issue:'Driver Update Required',         reason:'Compatibility',  severity:'Low',    status:'Pending' },
  { id:9,  time:'2024-01-13 12:44', issue:'Startup Slowdown (+26s)',         reason:'Performance',    severity:'Low',    status:'Resolved' },
  { id:10, time:'2024-01-12 08:30', issue:'BSOD — IRQL_NOT_LESS_OR_EQUAL', reason:'Critical Error',  severity:'High',   status:'Resolved' },
]

const SEV = {
  High:   { color:'#ff4757', bg:'rgba(255,71,87,0.12)',  border:'rgba(255,71,87,0.3)',  icon:XCircle },
  Medium: { color:'#ffa502', bg:'rgba(255,165,2,0.12)',  border:'rgba(255,165,2,0.3)',  icon:AlertTriangle },
  Low:    { color:'#2ed573', bg:'rgba(46,213,115,0.12)', border:'rgba(46,213,115,0.3)', icon:CheckCircle },
}
const STAT = {
  Resolved:    { color:'#2ed573', bg:'rgba(46,213,115,0.1)',  border:'rgba(46,213,115,0.25)' },
  'In Progress':{ color:'#ffa502', bg:'rgba(255,165,2,0.1)',  border:'rgba(255,165,2,0.25)' },
  Pending:     { color:'#00d4ff', bg:'rgba(0,212,255,0.1)',   border:'rgba(0,212,255,0.25)' },
}

export default function LogsPanel({ T, isDark, scanHistory }) {
  const all = [
    ...scanHistory.map(h => ({ id:h.id, time:h.time, issue:h.issue, reason:h.reason, severity:h.severity||'High', status:h.status||'Resolved' })),
    ...DEFAULT,
  ]

  const stats = [
    { label:'Total Scans',  val:all.length,                                 color:'#00d4ff' },
    { label:'Resolved',     val:all.filter(l=>l.status==='Resolved').length, color:'#2ed573' },
    { label:'In Progress',  val:all.filter(l=>l.status==='In Progress').length,color:'#ffa502' },
    { label:'High Severity',val:all.filter(l=>l.severity==='High').length,   color:'#ff4757' },
  ]

  return (
    <div>
      <div style={{ marginBottom:20 }}>
        <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:6 }}>
          <ScrollText size={20} color={T.accent} />
          <h1 style={{ fontFamily:'Orbitron', fontWeight:700, fontSize:20, color:T.text, letterSpacing:'0.06em' }}>LOGS & HISTORY</h1>
        </div>
        <p style={{ color:T.textDim, fontSize:14 }}>Complete history of all system scans and detected issues.</p>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:12, marginBottom:18 }}>
        {stats.map(({ label, val, color }) => (
          <div key={label} style={{ padding:'14px 16px', borderRadius:10, background:T.panel, border:`1px solid ${T.border}`, textAlign:'center' }}>
            <div style={{ fontFamily:'Orbitron', fontWeight:900, fontSize:24, color }}>{val}</div>
            <div style={{ fontFamily:'Orbitron', fontSize:9, color:T.textDim, letterSpacing:'0.08em', marginTop:3 }}>{label.toUpperCase()}</div>
          </div>
        ))}
      </div>

      <div style={{ borderRadius:12, overflow:'hidden', background:T.panel, border:`1px solid ${T.border}`, backdropFilter:'blur(12px)' }}>
        <div style={{ padding:'12px 16px', borderBottom:`1px solid ${T.border}` }}>
          <span style={{ fontFamily:'Orbitron', fontWeight:700, fontSize:13, color:T.text, letterSpacing:'0.06em' }}>
            SCAN HISTORY ({all.length} entries)
          </span>
        </div>

        <div style={{ overflowX:'auto' }}>
          <table style={{ width:'100%', borderCollapse:'collapse' }}>
            <thead>
              <tr style={{ background: isDark?'rgba(0,212,255,0.03)':'rgba(0,136,187,0.04)' }}>
                {['Time','Detected Issue','Reason','Severity','Status'].map(col => (
                  <th key={col} style={{ padding:'9px 14px', textAlign:'left', fontFamily:'Orbitron', fontSize:9, color:T.accent, letterSpacing:'0.1em', fontWeight:600 }}>
                    {col.toUpperCase()}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {all.map((log, i) => {
                const s = SEV[log.severity] || SEV.Low
                const t = STAT[log.status]  || STAT.Resolved
                const SevIcon = s.icon
                return (
                  <motion.tr
                    key={log.id}
                    initial={{ opacity:0, x:-8 }} animate={{ opacity:1, x:0 }} transition={{ delay:i*0.02 }}
                    style={{ borderBottom:`1px solid ${T.border}`, transition:'background 0.15s' }}
                    onMouseEnter={e => e.currentTarget.style.background=T.rowHover}
                    onMouseLeave={e => e.currentTarget.style.background='transparent'}
                  >
                    <td style={{ padding:'10px 14px' }}>
                      <div style={{ display:'flex', alignItems:'center', gap:5, fontFamily:'Share Tech Mono', fontSize:11, color:T.textDim }}>
                        <Clock size={10} />{log.time}
                      </div>
                    </td>
                    <td style={{ padding:'10px 14px', fontFamily:'Inter', fontSize:13, color:T.text, fontWeight:500 }}>{log.issue}</td>
                    <td style={{ padding:'10px 14px', fontFamily:'Share Tech Mono', fontSize:11, color:T.accent }}>{log.reason}</td>
                    <td style={{ padding:'10px 14px' }}>
                      <span style={{
                        display:'inline-flex', alignItems:'center', gap:4,
                        padding:'3px 8px', borderRadius:5,
                        background:s.bg, border:`1px solid ${s.border}`,
                        fontFamily:'Orbitron', fontSize:9, color:s.color, letterSpacing:'0.06em',
                      }}>
                        <SevIcon size={9} />{log.severity.toUpperCase()}
                      </span>
                    </td>
                    <td style={{ padding:'10px 14px' }}>
                      <span style={{
                        padding:'3px 8px', borderRadius:5,
                        background:t.bg, border:`1px solid ${t.border}`,
                        fontFamily:'Orbitron', fontSize:9, color:t.color, letterSpacing:'0.06em',
                      }}>
                        {log.status.toUpperCase()}
                      </span>
                    </td>
                  </motion.tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}