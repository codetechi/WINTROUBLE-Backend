import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, Search, Bell, Sun, Moon, User, Shield, Cpu, Wifi, X } from 'lucide-react'

export default function Navbar({ T, isDark, toggleTheme, sidebarOpen, setSidebarOpen, unread, setPage }) {
  const [search, setSearch] = useState('')

  const iconBtn = {
    display:'flex', alignItems:'center', justifyContent:'center',
    width:34, height:34, borderRadius:8, cursor:'pointer', border:'none', outline:'none',
    background: T.accentDim, border: `1px solid ${T.border}`,
    color: T.accent, flexShrink:0, transition:'all 0.2s',
  }

  return (
    <header style={{
      height: 58,
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      padding: '0 16px',
      flexShrink: 0,
      background: T.navbarBg,
      borderBottom: `1px solid ${T.border}`,
      backdropFilter: 'blur(20px)',
      zIndex: 20,
      position: 'relative',
    }}>
      {/* Sidebar toggle */}
      <motion.button style={iconBtn} onClick={() => setSidebarOpen(o => !o)} whileHover={{ scale:1.05 }} whileTap={{ scale:0.95 }}>
        <Menu size={17} />
      </motion.button>

      {/* Logo when sidebar closed */}
      <AnimatePresence>
        {!sidebarOpen && (
          <motion.span
            initial={{ opacity:0, x:-10 }} animate={{ opacity:1, x:0 }} exit={{ opacity:0, x:-10 }}
            style={{ fontFamily:'Orbitron', fontWeight:900, fontSize:13, color:T.accent, letterSpacing:'0.1em', whiteSpace:'nowrap' }}
          >
            WIN TROUBLE
          </motion.span>
        )}
      </AnimatePresence>

      {/* Search */}
      <div style={{
        display:'flex', alignItems:'center', gap:8,
        padding:'6px 12px', borderRadius:8, flex:1, maxWidth:320,
        background: T.inputBg, border:`1px solid ${T.border}`,
      }}>
        <Search size={14} color={T.textFaint} />
        <input
          value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search issues, commands..."
          style={{
            background:'transparent', border:'none', outline:'none',
            color:T.text, fontFamily:'Inter', fontSize:13, flex:1, minWidth:0,
          }}
        />
        {search && <button onClick={() => setSearch('')} style={{ background:'none', border:'none', cursor:'pointer' }}>
          <X size={13} color={T.textFaint} />
        </button>}
      </div>

      {/* Status pills */}
      <div style={{ display:'flex', gap:6, marginLeft:'auto', flexShrink:0 }}>
        {[
          { icon:Shield, label:'Protected', color:'#2ed573' },
          { icon:Cpu,    label:'42%',       color:T.textDim  },
          { icon:Wifi,   label:'Online',    color:T.accent   },
        ].map(({ icon:Icon, label, color }) => (
          <div key={label} style={{
            display:'flex', alignItems:'center', gap:5,
            padding:'4px 10px', borderRadius:6,
            background:T.accentDim, border:`1px solid ${T.border}`,
          }}>
            <div style={{ width:5, height:5, borderRadius:'50%', background:color, boxShadow:`0 0 4px ${color}` }} />
            <Icon size={12} color={color} />
            <span style={{ fontFamily:'Share Tech Mono', fontSize:11, color }}>{label}</span>
          </div>
        ))}
      </div>

      {/* Theme toggle */}
      <motion.button style={iconBtn} onClick={toggleTheme} whileHover={{ scale:1.05 }} whileTap={{ scale:0.95 }} title="Toggle theme">
        <AnimatePresence mode="wait">
          {isDark
            ? <motion.div key="sun"  initial={{ rotate:-90, opacity:0 }} animate={{ rotate:0, opacity:1 }} exit={{ rotate:90, opacity:0 }} transition={{ duration:0.2 }}><Sun  size={15} /></motion.div>
            : <motion.div key="moon" initial={{ rotate:90,  opacity:0 }} animate={{ rotate:0, opacity:1 }} exit={{ rotate:-90,opacity:0 }} transition={{ duration:0.2 }}><Moon size={15} /></motion.div>
          }
        </AnimatePresence>
      </motion.button>

      {/* Notifications */}
      <motion.button
        style={{ ...iconBtn, position:'relative' }}
        onClick={() => setPage('notifications')}
        whileHover={{ scale:1.05 }} whileTap={{ scale:0.95 }}
      >
        <Bell size={15} />
        {unread > 0 && (
          <motion.span
            initial={{ scale:0 }} animate={{ scale:1 }}
            style={{
              position:'absolute', top:-4, right:-4,
              width:16, height:16, borderRadius:'50%',
              background:'#ff4757', color:'#fff',
              fontFamily:'Inter', fontSize:9, fontWeight:700,
              display:'flex', alignItems:'center', justifyContent:'center',
              boxShadow:'0 0 6px rgba(255,71,87,0.6)',
            }}
          >
            {unread}
          </motion.span>
        )}
      </motion.button>

      {/* Avatar */}
      <motion.button
        style={{
          display:'flex', alignItems:'center', gap:8,
          padding:'4px 12px 4px 6px', borderRadius:8,
          background:T.accentDim, border:`1px solid ${T.border}`,
          cursor:'pointer', outline:'none',
        }}
        onClick={() => setPage('profile')}
        whileHover={{ scale:1.02 }} whileTap={{ scale:0.98 }}
      >
        <div style={{
          width:26, height:26, borderRadius:'50%',
          background:'linear-gradient(135deg,#00d4ff,#0055aa)',
          display:'flex', alignItems:'center', justifyContent:'center',
          boxShadow:'0 0 8px rgba(0,212,255,0.4)',
        }}>
          <User size={13} color="#fff" />
        </div>
        <span style={{ fontFamily:'Orbitron', fontSize:11, fontWeight:700, color:T.accent, letterSpacing:'0.04em' }}>ADMIN</span>
      </motion.button>
    </header>
  )
}