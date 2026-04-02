'use strict';

const si = require('systeminformation');

/**
 * GET /api/metrics
 * Returns real-time CPU, memory, disk, network data from the actual system.
 */
async function getMetrics(req, res) {
  try {
    // Fetch all real system data in parallel
    const [
      cpuLoad,
      mem,
      disks,
      networkStats,
      cpuTemp,
      processes,
      osInfo,
      battery,
    ] = await Promise.all([
      si.currentLoad(),
      si.mem(),
      si.fsSize(),
      si.networkStats(),
      si.cpuTemperature().catch(() => ({ main: null })),
      si.processes(),
      si.osInfo(),
      si.battery().catch(() => ({ hasBattery: false })),
    ]);

    // ── CPU ──────────────────────────────────────────────────────────────────
    const cpuUsage = Math.round(cpuLoad.currentLoad || 0);
    const cpuCores = (cpuLoad.cpus || []).map((core, i) => ({
      core:  `Core ${i}`,
      usage: Math.round(core.load || 0),
    }));

    // ── Memory ───────────────────────────────────────────────────────────────
    const totalMem  = mem.total;
    const usedMem   = mem.used;
    const freeMem   = mem.free;
    const memUsage  = Math.round((usedMem / totalMem) * 100);

    function toGB(bytes) {
      return (bytes / 1024 / 1024 / 1024).toFixed(2);
    }

    // ── Disk ─────────────────────────────────────────────────────────────────
    const diskData = (disks || [])
      .filter(d => d.size > 0)
      .map(d => ({
        mount:      d.mount,
        fs:         d.fs,
        type:       d.type,
        total:      toGB(d.size),
        used:       toGB(d.used),
        available:  toGB(d.size - d.used),
        usePercent: Math.round(d.use || 0),
      }));

    // Primary disk (C: on Windows, / on Linux)
    const primaryDisk = diskData.find(d => d.mount === 'C:' || d.mount === '/') || diskData[0] || {
      mount: 'N/A', total: '0', used: '0', available: '0', usePercent: 0,
    };

    // ── Network ──────────────────────────────────────────────────────────────
    const net = networkStats[0] || {};
    const rxMbps = ((net.rx_sec || 0) / 1024 / 1024).toFixed(2);
    const txMbps = ((net.tx_sec || 0) / 1024 / 1024).toFixed(2);

    // ── Top processes ────────────────────────────────────────────────────────
    const topProcs = (processes.list || [])
      .sort((a, b) => (b.cpu || 0) - (a.cpu || 0))
      .slice(0, 8)
      .map(p => ({
        name: p.name,
        cpu:  Math.round(p.cpu  || 0),
        mem:  Math.round(p.memPercent || 0),
        pid:  p.pid,
      }));

    // ── Severity auto-detection ───────────────────────────────────────────────
    const alerts = [];
    if (cpuUsage > 85)              alerts.push({ type:'danger',  msg:`CPU critically high at ${cpuUsage}%` });
    else if (cpuUsage > 70)         alerts.push({ type:'warning', msg:`CPU elevated at ${cpuUsage}%` });
    if (memUsage > 90)              alerts.push({ type:'danger',  msg:`Memory critically high at ${memUsage}%` });
    else if (memUsage > 75)         alerts.push({ type:'warning', msg:`Memory usage at ${memUsage}%` });
    if (primaryDisk.usePercent > 90) alerts.push({ type:'danger',  msg:`Disk ${primaryDisk.mount} at ${primaryDisk.usePercent}%` });
    else if (primaryDisk.usePercent > 80) alerts.push({ type:'warning', msg:`Disk ${primaryDisk.mount} at ${primaryDisk.usePercent}%` });

    return res.status(200).json({
      success:   true,
      timestamp: new Date().toISOString(),

      cpu: {
        usage:       cpuUsage,
        cores:       cpuCores,
        temperature: cpuTemp.main ? Math.round(cpuTemp.main) : null,
      },

      memory: {
        usagePercent: memUsage,
        totalGB:      toGB(totalMem),
        usedGB:       toGB(usedMem),
        freeGB:       toGB(freeMem),
      },

      disk: {
        primary: primaryDisk,
        all:     diskData,
      },

      network: {
        rxMbps:    parseFloat(rxMbps),
        txMbps:    parseFloat(txMbps),
        interface: net.iface || 'N/A',
      },

      processes: {
        total: processes.all || 0,
        top:   topProcs,
      },

      os: {
        platform:    osInfo.platform,
        distro:      osInfo.distro,
        release:     osInfo.release,
        arch:        osInfo.arch,
        hostname:    osInfo.hostname,
      },

      battery: battery.hasBattery ? {
        hasBattery:  true,
        percent:     battery.percent,
        isCharging:  battery.isCharging,
      } : { hasBattery: false },

      alerts,
    });

  } catch (err) {
    console.error('metricsController.getMetrics:', err.message);
    return res.status(500).json({ success: false, error: err.message });
  }
}

/**
 * GET /api/metrics/snapshot
 * Lightweight version — just CPU + memory + disk for frequent polling.
 */
async function getSnapshot(req, res) {
  try {
    const [cpuLoad, mem, disks] = await Promise.all([
      si.currentLoad(),
      si.mem(),
      si.fsSize(),
    ]);

    const cpu  = Math.round(cpuLoad.currentLoad || 0);
    const memory = Math.round((mem.used / mem.total) * 100);
    const primaryDisk = (disks || []).find(d => d.mount === 'C:' || d.mount === '/') || disks[0] || {};
    const disk = Math.round(primaryDisk.use || 0);

    return res.status(200).json({
      success:   true,
      timestamp: new Date().toISOString(),
      cpu,
      memory,
      disk,
      memFreeGB:  ((mem.free) / 1024 / 1024 / 1024).toFixed(2),
      diskFreeGB: ((primaryDisk.size - primaryDisk.used) / 1024 / 1024 / 1024).toFixed(2),
    });

  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
}

module.exports = { getMetrics, getSnapshot };