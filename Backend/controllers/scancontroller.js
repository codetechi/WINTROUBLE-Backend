'use strict';
// Schema confirmed from MongoDB Compass screenshots:
// severityLevels: {
//   good:     { thresholdBelow/Above: N },
//   warning:  { thresholdAbove/Below: N, commands: [...] },
//   critical: { thresholdAbove/Below: N, commands: [...] }
// }
// issueCode values: HIGH_CPU, HIGH_RAM, LOW_DISK, WINDOWS_UPDATE, etc.

const si        = require('systeminformation');
const { getDB } = require('../database/mongoConnection');

// ── Fetch MongoDB doc by issueCode ────────────────────────────────────────────
async function getDoc(issueCode) {
  try {
    return await getDB().collection('system_issues').findOne({ issueCode });
  } catch { return null; }
}

// ── Extract commands using your exact schema ──────────────────────────────────
// MongoDB levels: good | warning | critical
// We map:  critical → when metric exceeds critical threshold
//          warning  → when metric exceeds warning but not critical
function getCommandsForLevel(doc, level) {
  // level is 'warning' or 'critical'
  const sv = doc && doc.severityLevels;
  if (!sv) return [];

  const block = sv[level];
  if (!block) return [];

  const cmds = block.commands;
  if (Array.isArray(cmds) && cmds.length) return cmds;
  return [];
}

// ── Read real system metrics from Windows ─────────────────────────────────────
async function getRealMetrics() {
  const [cpuLoad, mem, disks, cpuTemp, procs, net] = await Promise.all([
    si.currentLoad(),
    si.mem(),
    si.fsSize(),
    si.cpuTemperature().catch(() => ({ main: null })),
    si.processes(),
    si.networkStats().catch(() => [{}]),
  ]);

  function toGB(b) { return parseFloat((b / 1024 / 1024 / 1024).toFixed(2)); }

  const diskList = (disks || []).filter(d => d.size > 0).map(d => ({
    mount:      d.mount,
    totalGB:    toGB(d.size),
    usedGB:     toGB(d.used),
    freeGB:     toGB(d.size - d.used),
    usePercent: Math.round(d.use || 0),
  }));

  const primaryDisk =
    diskList.find(d => d.mount === 'C:') ||
    diskList.find(d => d.mount === '/')  ||
    diskList[0] || { freeGB: 100, usePercent: 0 };

  const n = (net || [])[0] || {};

  return {
    cpu: {
      usage:       Math.round(cpuLoad.currentLoad || 0),
      temperature: cpuTemp.main ? Math.round(cpuTemp.main) : null,
      cores:       (cpuLoad.cpus || []).map((c, i) => ({ core: i, usage: Math.round(c.load || 0) })),
    },
    memory: {
      usagePercent: Math.round((mem.used / mem.total) * 100),
      totalGB:      toGB(mem.total),
      usedGB:       toGB(mem.used),
      freeGB:       toGB(mem.free),
    },
    primaryDisk,
    allDisks: diskList,
    network: {
      rxMbps:    parseFloat(((n.rx_sec || 0) / 1024 / 1024).toFixed(2)),
      txMbps:    parseFloat(((n.tx_sec || 0) / 1024 / 1024).toFixed(2)),
      interface: n.iface || 'N/A',
    },
    processes: {
      total: procs.all || 0,
      top: (procs.list || [])
        .sort((a, b) => (b.cpu || 0) - (a.cpu || 0))
        .slice(0, 8)
        .map(p => ({ name: p.name, cpu: Math.round(p.cpu || 0), mem: Math.round(p.memPercent || 0), pid: p.pid })),
    },
  };
}

// ── Detect issues using thresholds read directly from MongoDB doc ─────────────
// This way your MongoDB IS the source of truth for thresholds too.
// MongoDB schema for HIGH_CPU:
//   warning  → thresholdAbove: 70   (CPU > 70% = warning)
//   critical → thresholdAbove: 90   (CPU > 90% = critical)
// MongoDB schema for LOW_DISK:
//   warning  → thresholdBelow: 20   (free GB < 20 = warning)
//   critical → thresholdBelow: 10   (free GB < 10 = critical)

function detectFromDoc(doc, metrics) {
  const sv = doc && doc.severityLevels;
  if (!sv) return null;

  const issueCode = doc.issueCode;

  // Helper: get threshold values
  function getThreshold(level, key) {
    return sv[level] && sv[level][key] != null ? sv[level][key] : null;
  }

  // ── HIGH_CPU / HIGH_RAM — thresholdAbove ────────────────────────────────────
  if (issueCode === 'HIGH_CPU') {
    const val      = metrics.cpu.usage;
    const critAt   = getThreshold('critical', 'thresholdAbove') || 90;
    const warnAt   = getThreshold('warning',  'thresholdAbove') || 70;

    if (val >= critAt) return { level:'critical', severity:'High',   detail:`CPU at ${val}% — exceeds critical threshold (${critAt}%)` };
    if (val >= warnAt) return { level:'warning',  severity:'Medium', detail:`CPU at ${val}% — exceeds warning threshold (${warnAt}%)` };
    return null;
  }

  if (issueCode === 'HIGH_RAM') {
    const val    = metrics.memory.usagePercent;
    const critAt = getThreshold('critical', 'thresholdAbove') || 90;
    const warnAt = getThreshold('warning',  'thresholdAbove') || 75;

    if (val >= critAt) return { level:'critical', severity:'High',   detail:`RAM at ${val}% — only ${metrics.memory.freeGB} GB free` };
    if (val >= warnAt) return { level:'warning',  severity:'Medium', detail:`RAM at ${val}% — ${metrics.memory.freeGB} GB free` };
    return null;
  }

  // ── LOW_DISK — thresholdBelow (free GB) ─────────────────────────────────────
  if (issueCode === 'LOW_DISK') {
    const freeGB  = metrics.primaryDisk.freeGB;
    const usePct  = metrics.primaryDisk.usePercent;
    const critAt  = getThreshold('critical', 'thresholdBelow') || 10;   // free GB
    const warnAt  = getThreshold('warning',  'thresholdBelow') || 20;   // free GB

    if (freeGB <= critAt) return { level:'critical', severity:'High',   detail:`Only ${freeGB} GB free on ${metrics.primaryDisk.mount||'C:'} (${usePct}% used) — critical` };
    if (freeGB <= warnAt) return { level:'warning',  severity:'Medium', detail:`Only ${freeGB} GB free on ${metrics.primaryDisk.mount||'C:'} (${usePct}% used) — low space` };
    return null;
  }

  // ── THERMAL_THROTTLE ────────────────────────────────────────────────────────
  if (issueCode === 'THERMAL_THROTTLE') {
    const temp   = metrics.cpu.temperature;
    if (!temp) return null;
    const critAt = getThreshold('critical', 'thresholdAbove') || 90;
    const warnAt = getThreshold('warning',  'thresholdAbove') || 78;

    if (temp >= critAt) return { level:'critical', severity:'High',   detail:`CPU temperature ${temp}°C — critical, throttling active` };
    if (temp >= warnAt) return { level:'warning',  severity:'Medium', detail:`CPU temperature ${temp}°C — running hot` };
    return null;
  }

  // ── WINDOWS_UPDATE — always medium if detected ──────────────────────────────
  if (issueCode === 'WINDOWS_UPDATE') {
    // Cannot check update status without wmic — skip for now
    return null;
  }

  return null;
}

// ── Main scan ─────────────────────────────────────────────────────────────────
async function runScan(req, res) {
  try {
    // 1. Real Windows metrics
    const metrics = await getRealMetrics();

    console.log(`\n╔══ SCAN ══════════════════════════════════════╗`);
    console.log(`  CPU      : ${metrics.cpu.usage}%`);
    console.log(`  RAM      : ${metrics.memory.usagePercent}%  (free: ${metrics.memory.freeGB} GB)`);
    console.log(`  DISK     : ${metrics.primaryDisk.mount || 'C:'}  ${metrics.primaryDisk.usePercent}%  (free: ${metrics.primaryDisk.freeGB} GB)`);
    console.log(`  TEMP     : ${metrics.cpu.temperature || 'N/A'}°C`);
    console.log(`╚═══════════════════════════════════════════════╝`);

    // 2. Load ALL issue docs from MongoDB
    const allDocs = await getDB().collection('system_issues').find({}).toArray();
    console.log(`[SCAN] Loaded ${allDocs.length} issue docs from MongoDB`);

    // 3. Run each doc's detection logic against real metrics
    const detected = [];

    for (const doc of allDocs) {
      const hit = detectFromDoc(doc, metrics);
      if (!hit) {
        console.log(`[SCAN] ✗ ${doc.issueCode} — not triggered`);
        continue;
      }

      // 4. Get the commands for the triggered level (warning / critical)
      const commands = getCommandsForLevel(doc, hit.level);

      console.log(`[SCAN] ✅ ${doc.issueCode} (${hit.severity} / ${hit.level}) → ${commands.length} commands: [${commands.join(' | ')}]`);

      detected.push({
        issueCode:           doc.issueCode,
        issueTitle:          doc.title,
        reason:              doc.category,
        severity:            hit.severity,
        detail:              hit.detail,
        recommendedCommands: commands,
        fromMongoDB:         true,
        commandCount:        commands.length,
      });
    }

    // 5. Sort High → Medium → Low
    const order = { High:0, Medium:1, Low:2 };
    detected.sort((a, b) => (order[a.severity]||2) - (order[b.severity]||2));

    const snapshot = {
      cpu:       metrics.cpu,
      memory:    metrics.memory,
      disk:      { primary: metrics.primaryDisk, all: metrics.allDisks },
      network:   metrics.network,
      processes: metrics.processes,
    };

    // 6. All clear
    if (detected.length === 0) {
      console.log('[SCAN] ✅ ALL CLEAR — no thresholds exceeded');
      return res.json({
        success:true, allClear:true,
        issueTitle:'No Issues Detected', reason:'System Healthy', severity:'Low',
        detail:`CPU ${metrics.cpu.usage}%  |  RAM ${metrics.memory.usagePercent}%  |  Disk free ${metrics.primaryDisk.freeGB} GB — all within thresholds`,
        recommendedCommands:[], allIssues:[], issueCount:0,
        realMetrics:snapshot, timestamp:new Date().toISOString(),
      });
    }

    // 7. Return all detected issues + primary (worst)
    const primary = detected[0];
    console.log(`[SCAN] Returning ${detected.length} issue(s). Primary: ${primary.issueCode}`);

    return res.json({
      success:true, allClear:false,
      issueTitle:          primary.issueTitle,
      reason:              primary.reason,
      severity:            primary.severity,
      detail:              primary.detail,
      recommendedCommands: primary.recommendedCommands,
      allIssues:           detected,
      issueCount:          detected.length,
      realMetrics:         snapshot,
      timestamp:           new Date().toISOString(),
    });

  } catch (err) {
    console.error('[SCAN ERROR]', err.message);
    console.error(err.stack);
    return res.status(500).json({ success:false, error:err.message });
  }
}

async function getAllIssues(req, res) {
  try {
    const issues = await getDB().collection('system_issues').find({}).toArray();
    return res.json({ success:true, issues });
  } catch (err) {
    return res.status(500).json({ success:false, error:err.message });
  }
}

module.exports = { runScan, getAllIssues };