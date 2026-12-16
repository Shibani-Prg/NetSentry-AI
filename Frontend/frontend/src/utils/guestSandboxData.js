export function getGuestSandboxSecurityData() {
  const now = Date.now();
  const hour = 60 * 60 * 1000;
  const day = 24 * hour;

  const events = [
    {
      id: 9001,
      source_id: 101,
      source_name: "Edge-Firewall-01",
      event_type: "FAILED_LOGIN",
      severity: "CRITICAL",
      source_ip: "185.220.101.44",
      details: {
        username: "root",
        method: "SSH_BRUTE_FORCE",
        message: "14 consecutive failed SSH authentication attempts",
      },
      created_at: new Date(now - 18 * 60 * 1000).toISOString(),
    },
    {
      id: 9002,
      source_id: 102,
      source_name: "Auth-Gateway-Prod",
      event_type: "SUSPICIOUS_ACCESS",
      severity: "CRITICAL",
      source_ip: "91.240.118.172",
      details: {
        username: "svc_backup",
        method: "PRIVILEGE_ESCALATION_PROBE",
        message: "Unauthorized token replay attempt on admin endpoint",
      },
      created_at: new Date(now - 2 * hour).toISOString(),
    },
    {
      id: 9003,
      source_id: 101,
      source_name: "Edge-Firewall-01",
      event_type: "FAILED_LOGIN",
      severity: "HIGH",
      source_ip: "45.155.205.93",
      details: {
        username: "admin",
        method: "CREDENTIAL_STUFFING",
        message: "Automated login burst detected from anomalous ASN",
      },
      created_at: new Date(now - 5 * hour).toISOString(),
    },
    {
      id: 9004,
      source_id: 103,
      source_name: "Internal-API-Cluster",
      event_type: "MULTIPLE_REQUESTS",
      severity: "HIGH",
      source_ip: "103.75.201.19",
      details: {
        username: "api_client_04",
        method: "RATE_SPIKE",
        message: "420 requests/min exceeding baseline threshold",
      },
      created_at: new Date(now - 1 * day - 2 * hour).toISOString(),
    },
    {
      id: 9005,
      source_id: 104,
      source_name: "LAN-Sensor-Floor2",
      event_type: "UNUSUAL_ACTIVITY",
      severity: "MEDIUM",
      source_ip: "192.168.1.148",
      details: {
        username: "workstation_14",
        method: "PORT_SWEEP",
        message: "Internal TCP SYN probe across ports 22, 445, 3389",
      },
      created_at: new Date(now - 2 * day - 3 * hour).toISOString(),
    },
    {
      id: 9006,
      source_id: 102,
      source_name: "Auth-Gateway-Prod",
      event_type: "SUCCESSFUL_LOGIN",
      severity: "LOW",
      source_ip: "10.0.12.8",
      details: {
        username: "soc_analyst_01",
        method: "MFA_VERIFIED",
        message: "Verified hardware-key session established",
      },
      created_at: new Date(now - 3 * day - 1 * hour).toISOString(),
    },
  ];

  const detections = [
    {
      id: 501,
      source_ip: "185.220.101.44",
      attempt_count: 14,
      failed_attempts: 14,
      severity: "CRITICAL",
      status: "ACTIVE_THREAT",
      last_attempt: new Date(now - 18 * 60 * 1000).toISOString(),
      detected_at: new Date(now - 18 * 60 * 1000).toISOString(),
      message: "Brute-force threshold exceeded (14 attempts in 5 mins)",
    },
    {
      id: 502,
      source_ip: "45.155.205.93",
      attempt_count: 9,
      failed_attempts: 9,
      severity: "HIGH",
      status: "MONITORING",
      last_attempt: new Date(now - 5 * hour).toISOString(),
      detected_at: new Date(now - 5 * hour).toISOString(),
      message: "Credential stuffing pattern flagged across admin accounts",
    },
  ];

  return {
    events,
    detections,
    totalEvents: events.length,
    criticalTotal: events.filter((e) => e.severity === "CRITICAL").length,
    highTotal: events.filter((e) => e.severity === "HIGH").length,
  };
}

export function getGuestSandboxSources() {
  const now = Date.now();
  return [
    {
      id: 101,
      source_name: "Edge-Firewall-01",
      source_type: "FIREWALL",
      ip_address: "10.0.0.1",
      status: "ACTIVE",
      total_events: 2,
      critical_events: 1,
      last_seen: new Date(now - 18 * 60 * 1000).toISOString(),
    },
    {
      id: 102,
      source_name: "Auth-Gateway-Prod",
      source_type: "AUTH_SERVER",
      ip_address: "10.0.1.15",
      status: "ACTIVE",
      total_events: 2,
      critical_events: 1,
      last_seen: new Date(now - 2 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 103,
      source_name: "Internal-API-Cluster",
      source_type: "API_GATEWAY",
      ip_address: "10.0.2.40",
      status: "ACTIVE",
      total_events: 1,
      critical_events: 0,
      last_seen: new Date(now - 26 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 104,
      source_name: "LAN-Sensor-Floor2",
      source_type: "IDS_SENSOR",
      ip_address: "192.168.1.254",
      status: "ACTIVE",
      total_events: 1,
      critical_events: 0,
      last_seen: new Date(now - 51 * 60 * 60 * 1000).toISOString(),
    },
  ];
}

export function getGuestSandboxReport(range = "7d") {
  const { events } = getGuestSandboxSecurityData();

  const criticalCount = events.filter((e) => e.severity === "CRITICAL").length;
  const highCount = events.filter((e) => e.severity === "HIGH").length;
  const mediumCount = events.filter((e) => e.severity === "MEDIUM").length;
  const lowCount = events.filter((e) => e.severity === "LOW").length;
  const failedLogins = events.filter(
    (e) => e.event_type === "FAILED_LOGIN"
  ).length;

  return {
    range,
    generatedAt: new Date().toISOString(),
    summary: {
      total_events: events.length,
      critical_events: criticalCount,
      high_events: highCount,
      failed_logins: failedLogins,
    },
    severityBreakdown: [
      { severity: "CRITICAL", count: criticalCount },
      { severity: "HIGH", count: highCount },
      { severity: "MEDIUM", count: mediumCount },
      { severity: "LOW", count: lowCount },
    ],
    events,
  };
}