const { MongoClient } = require('mongodb');
require('dotenv').config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017';
const DB_NAME   = process.env.DB_NAME   || 'system_health';

// ─── Connection singleton ────────────────────────────────────────────────────
let client = null;
let db     = null;

async function connectDB() {
  if (db) return db;

  client = new MongoClient(MONGO_URI, {
    maxPoolSize: 10,
    minPoolSize: 2,
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
    connectTimeoutMS: 10000,
    retryWrites: true,
  });

  await client.connect();
  db = client.db(DB_NAME);
  console.log(`✅  MongoDB connected → ${MONGO_URI}/${DB_NAME}`);

  // Create useful indexes
  await db.collection('scan_logs').createIndex({ timestamp: -1 });
  await db.collection('notifications').createIndex({ time: -1 });

  await seedDatabase(db);
  return db;
}

function getDB() {
  if (!db) throw new Error('Database not initialised. Call connectDB() first.');
  return db;
}

async function closeDB() {
  if (client) {
    await client.close();
    client = null;
    db     = null;
    console.log('🔌  MongoDB connection closed.');
  }
}

// ─── Seed data ───────────────────────────────────────────────────────────────
async function seedDatabase(database) {
  // ── system_issues ──────────────────────────────────────────────────────────
  const issuesCol = database.collection('system_issues');
  const existingIssues = await issuesCol.countDocuments();

  if (existingIssues === 0) {
    const issues = [
      {
        issueCode: 'WINDOWS_UPDATE',
        title: 'Windows Update Service Not Running',
        category: 'System Services',
        reason: 'Service Failure',
        severityLevels: {
          low:    'Minor delay in updates',
          medium: 'Service stopped unexpectedly',
          high:   'System updates completely blocked',
        },
        commands: [
          'net start wuauserv',
          'sc config wuauserv start= auto',
          'DISM /Online /Cleanup-Image /RestoreHealth',
        ],
        description: 'Windows Update service (wuauserv) has stopped. Security patches and feature updates cannot be applied.',
        createdAt: new Date(),
      },
      {
        issueCode: 'HIGH_CPU',
        title: 'High CPU Utilization',
        category: 'Performance',
        reason: 'Performance',
        severityLevels: {
          low:    'CPU at 60–70%, minor slowdown',
          medium: 'CPU at 70–85%, system sluggish',
          high:   'CPU above 85%, system unresponsive',
        },
        commands: [
          'tasklist /fo csv /nh',
          'wmic cpu get loadpercentage',
          'powercfg /energy',
        ],
        description: 'Sustained high CPU usage detected. Multiple processes competing for processor time, causing system slowdown.',
        createdAt: new Date(),
      },
      {
        issueCode: 'DISK_SPACE_LOW',
        title: 'Critical Disk Space',
        category: 'Storage',
        reason: 'Storage',
        severityLevels: {
          low:    'Disk at 80–85% capacity',
          medium: 'Disk at 85–92% capacity',
          high:   'Disk above 92%, system instability risk',
        },
        commands: [
          'cleanmgr /sageset:99 && cleanmgr /sagerun:99',
          'vssadmin delete shadows /all /quiet',
          'compact /u /s:C:\\',
        ],
        description: 'C: drive is critically low on space. Pagefile expansion is restricted, system restore points may be deleted.',
        createdAt: new Date(),
      },
      {
        issueCode: 'NETWORK_ISSUE',
        title: 'Network Connectivity Problem',
        category: 'Network',
        reason: 'Network',
        severityLevels: {
          low:    'Intermittent packet loss < 5%',
          medium: 'Packet loss 5–15%, latency elevated',
          high:   'Connectivity lost or packet loss > 15%',
        },
        commands: [
          'netsh int ip reset resetlog.txt',
          'netsh winsock reset catalog',
          'ipconfig /flushdns',
        ],
        description: 'Network stack corruption or misconfiguration detected. DNS resolution failures and packet loss impacting connectivity.',
        createdAt: new Date(),
      },
      {
        issueCode: 'DEFENDER_DISABLED',
        title: 'Windows Defender Disabled',
        category: 'Security',
        reason: 'Security',
        severityLevels: {
          low:    'Real-time protection paused',
          medium: 'Defender service stopped',
          high:   'Defender completely disabled, system exposed',
        },
        commands: [
          'sc start WinDefend',
          'Set-MpPreference -DisableRealtimeMonitoring $false',
          'MpCmdRun -SignatureUpdate',
        ],
        description: 'Windows Defender real-time protection is not active. The system is vulnerable to malware and ransomware threats.',
        createdAt: new Date(),
      },
      {
        issueCode: 'MEMORY_LEAK',
        title: 'Memory Leak Detected',
        category: 'Performance',
        reason: 'Performance',
        severityLevels: {
          low:    'Memory usage growing slowly',
          medium: 'RAM above 75%, paging active',
          high:   'RAM above 90%, virtual memory critical',
        },
        commands: [
          'RAMMap.exe -accepteula -Et',
          'wmic memorychip get capacity,speed',
          'Restart-Service -Name "SysMain"',
        ],
        description: 'One or more processes are leaking memory. Physical RAM is being consumed without release, causing paging.',
        createdAt: new Date(),
      },
      {
        issueCode: 'REGISTRY_CORRUPTION',
        title: 'Registry Corruption Detected',
        category: 'System Integrity',
        reason: 'System Integrity',
        severityLevels: {
          low:    'Minor orphan keys found',
          medium: 'Several corrupted entries detected',
          high:   'Critical registry hive damage',
        },
        commands: [
          'sfc /scannow',
          'DISM /Online /Cleanup-Image /ScanHealth',
          'DISM /Online /Cleanup-Image /RestoreHealth',
        ],
        description: 'Windows registry contains corrupted or conflicting entries. Application launch failures and system errors may occur.',
        createdAt: new Date(),
      },
      {
        issueCode: 'THERMAL_THROTTLE',
        title: 'CPU Thermal Throttling Active',
        category: 'Hardware',
        reason: 'Hardware',
        severityLevels: {
          low:    'CPU temp 75–80°C, minor throttle',
          medium: 'CPU temp 80–88°C, noticeable slowdown',
          high:   'CPU temp above 88°C, severe throttling',
        },
        commands: [
          'powercfg /batteryreport',
          'wmic temperature get currentreading',
          'powercfg -h off',
        ],
        description: 'Processor is thermally throttling due to elevated temperatures. Cooling system maintenance may be required.',
        createdAt: new Date(),
      },
      {
        issueCode: 'FIREWALL_CONFLICT',
        title: 'Firewall Rule Conflict',
        category: 'Security',
        reason: 'Security',
        severityLevels: {
          low:    'Duplicate rules, minor overhead',
          medium: 'Conflicting rules causing traffic blocks',
          high:   'Firewall disabled or completely bypassed',
        },
        commands: [
          'netsh advfirewall reset',
          'netsh advfirewall show allprofiles',
          'Set-NetFirewallProfile -Profile Domain,Public,Private -Enabled True',
        ],
        description: 'Windows Firewall has conflicting rules or has been disabled. Network traffic may be incorrectly blocked or allowed.',
        createdAt: new Date(),
      },
      {
        issueCode: 'STARTUP_SLOWDOWN',
        title: 'Excessive Startup Programs',
        category: 'Performance',
        reason: 'Performance',
        severityLevels: {
          low:    'Boot time 30–40s, 8–10 startup items',
          medium: 'Boot time 40–60s, 10–15 startup items',
          high:   'Boot time above 60s, 15+ startup items',
        },
        commands: [
          'Get-CimInstance Win32_StartupCommand | Select-Object Name, command',
          'msconfig',
          'sc config "SysMain" start= auto && net start SysMain',
        ],
        description: 'Excessive number of startup programs is significantly increasing boot time and consuming early-session resources.',
        createdAt: new Date(),
      },
    ];

    await issuesCol.insertMany(issues);
    console.log(`   📦  Seeded ${issues.length} system issues`);
  }

  // ── system_predictions ─────────────────────────────────────────────────────
  const predictionsCol = database.collection('system_predictions');
  const existingPreds  = await predictionsCol.countDocuments();

  if (existingPreds === 0) {
    const predictions = [
      {
        component:   'disk',
        riskLevel:   'High',
        probability: 78,
        unit:        '%',
        timeframe:   'Next 30 days',
        trend:       '+12',
        trendUp:     true,
        description: 'S.M.A.R.T. data shows 4 reallocated sectors and increasing read errors on primary drive.',
        action:      'Backup data immediately and consider drive replacement.',
        createdAt:   new Date(),
      },
      {
        component:   'memory',
        riskLevel:   'Medium',
        probability: 61,
        unit:        '%',
        timeframe:   'Active session',
        trend:       '+5',
        trendUp:     true,
        description: 'Process memory growing unbounded. chrome.exe holding 4.2 GB without release.',
        action:      'Restart Chrome browser and monitor memory usage.',
        createdAt:   new Date(),
      },
      {
        component:   'network',
        riskLevel:   'Low',
        probability: 44,
        unit:        'ms',
        timeframe:   'Current avg latency',
        trend:       '-3',
        trendUp:     false,
        description: 'Connection stable. Minor packet loss during peak hours (6–9 PM).',
        action:      'Monitor during peak hours. Flush DNS if issues persist.',
        createdAt:   new Date(),
      },
      {
        component:   'cpu',
        riskLevel:   'High',
        probability: 83,
        unit:        '%',
        timeframe:   'Under sustained load',
        trend:       '+18',
        trendUp:     true,
        description: 'Thermal throttling active. TjMax threshold approaching. Fan at 100% RPM.',
        action:      'Clean cooling system, replace thermal paste if needed.',
        createdAt:   new Date(),
      },
      {
        component:   'stability',
        riskLevel:   'Medium',
        probability: 72,
        unit:        '/100',
        timeframe:   '7-day average',
        trend:       '-8',
        trendUp:     false,
        description: '3 BSODs in last 7 days. Driver conflicts detected in Device Manager.',
        action:      'Run sfc /scannow and update problematic drivers.',
        createdAt:   new Date(),
      },
      {
        component:   'security',
        riskLevel:   'Low',
        probability: 23,
        unit:        '%',
        timeframe:   'Current vulnerability index',
        trend:       '0',
        trendUp:     false,
        description: 'Firewall active. 14 Windows updates pending. Defender definitions current.',
        action:      'Apply pending Windows updates at next maintenance window.',
        createdAt:   new Date(),
      },
    ];

    await predictionsCol.insertMany(predictions);
    console.log(`   📦  Seeded ${predictions.length} system predictions`);
  }

  // ── notifications (seed a few bootstrap ones) ──────────────────────────────
  const notifCol     = database.collection('notifications');
  const existingNotif = await notifCol.countDocuments();

  if (existingNotif === 0) {
    const notifications = [
      {
        type:    'info',
        message: 'WIN TROUBLE backend started successfully',
        time:    new Date(),
        read:    false,
      },
      {
        type:    'warning',
        message: 'Initial system health check: 3 issues found',
        time:    new Date(Date.now() - 5 * 60 * 1000),
        read:    false,
      },
      {
        type:    'danger',
        message: 'Disk space critically low on C: drive (92%)',
        time:    new Date(Date.now() - 30 * 60 * 1000),
        read:    true,
      },
    ];

    await notifCol.insertMany(notifications);
    console.log(`   📦  Seeded ${notifications.length} notifications`);
  }

  console.log('   ✅  Database seed check complete');
}

module.exports = { connectDB, getDB, closeDB };