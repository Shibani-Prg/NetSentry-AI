const os = require("os");
const pool = require("../db");
const eventsService = require("./events.service");

const DEMO_EVENTS = {
  FAILED_LOGIN: {
    severity: "HIGH",
    message: "Simulated failed login attempt",
  },
  SUCCESSFUL_LOGIN: {
    severity: "LOW",
    message: "Simulated successful login",
  },
  SUSPICIOUS_ACCESS: {
    severity: "HIGH",
    message: "Simulated suspicious resource access",
  },
  UNUSUAL_ACTIVITY: {
    severity: "MEDIUM",
    message: "Simulated unusual application activity",
  },
  MULTIPLE_REQUESTS: {
    severity: "MEDIUM",
    message: "Simulated multiple requests",
  },
};

function getClientIP(req) {
  let ip = req.ip || req.socket.remoteAddress || "Unknown";

  if (ip.startsWith("::ffff:")) {
    ip = ip.replace("::ffff:", "");
  }

  return ip;
}

function getLocalIPv4() {
  const interfaces = os.networkInterfaces();

  for (const entries of Object.values(interfaces)) {
    for (const entry of entries || []) {
      if (entry.family === "IPv4" && !entry.internal) {
        return entry.address;
      }
    }
  }

  return null;
}

async function resolveDemoSourceAndUser() {
  // 1. Prefer an existing event_source that already has a valid user_id
  const existingSource = await pool.query(
    `SELECT id, user_id
     FROM event_sources
     WHERE user_id IS NOT NULL
     ORDER BY id ASC
     LIMIT 1`
  );

  if (existingSource.rows.length > 0) {
    return {
      sourceId: existingSource.rows[0].id,
      userId: existingSource.rows[0].user_id,
    };
  }

  // 2. Otherwise find the first active admin user and attach/create a source
  const userRes = await pool.query(
    `SELECT id FROM public.users WHERE is_active = true ORDER BY id ASC LIMIT 1`
  );
  const userId = userRes.rows[0]?.id || 1;

  const anySource = await pool.query(
    `SELECT id FROM event_sources ORDER BY id ASC LIMIT 1`
  );

  if (anySource.rows.length > 0) {
    await pool.query(
      `UPDATE event_sources SET user_id = $1 WHERE id = $2`,
      [userId, anySource.rows[0].id]
    );
    return { sourceId: anySource.rows[0].id, userId };
  }

  const created = await pool.query(
    `INSERT INTO event_sources (source_name, user_id)
     VALUES ('LAN Demo Simulator', $1)
     RETURNING id`,
    [userId]
  );

  return { sourceId: created.rows[0].id, userId };
}

async function createDemoEvent({ username, eventType, sourceIP, method }) {
  const event = DEMO_EVENTS[eventType];

  if (!event) {
    throw new Error("Unsupported demo event type.");
  }

  const { sourceId, userId } = await resolveDemoSourceAndUser();

  return eventsService.createEvent({
    userId,
    source_id: sourceId,
    event_type: eventType,
    severity: event.severity,
    source_ip: sourceIP,
    details: {
      username,
      method,
      message: event.message,
    },
  });
}

async function createFailedLogin({ username, sourceIP }) {
  return createDemoEvent({
    username,
    eventType: "FAILED_LOGIN",
    sourceIP,
    method: "LAN_DEMO",
  });
}

async function createSimulatorEvent({ username, eventType, sourceIP }) {
  return createDemoEvent({
    username,
    eventType,
    sourceIP,
    method: "LAN_SIMULATOR",
  });
}

function getDemoConnectionInfo() {
  const interfaces = os.networkInterfaces();
  let ip = "localhost";

  for (const entries of Object.values(interfaces)) {
    for (const entry of entries || []) {
      if (entry.family === "IPv4" && !entry.internal) {
        ip = entry.address;
        break;
      }
    }

    if (ip !== "localhost") break;
  }

  return {
    demoUrl: `http://${ip}:5173/lan-simulator`,
  };
}

module.exports = {
  createFailedLogin,
  createSimulatorEvent,
  getDemoConnectionInfo,
  getClientIP,
};