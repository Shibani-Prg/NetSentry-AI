
const pool = require("../db");
const { getDetectionConfig } = require("./detectionConfig.service");

async function getFailedLoginDetections(userId) {
  if (!userId) throw new Error("User ID is required");

  const config = await getDetectionConfig(userId);

  const query = `
    SELECT
      se.source_ip,
      COUNT(*)::int AS failed_attempts,
      MIN(se.created_at) AS first_seen,
      MAX(se.created_at) AS last_seen
    FROM security_events se
    INNER JOIN event_sources es ON es.id = se.source_id
    WHERE es.user_id = $1
      AND se.event_type = 'FAILED_LOGIN'
      AND se.source_ip IS NOT NULL
      AND se.created_at >= NOW() - ($2 * INTERVAL '1 minute')
    GROUP BY se.source_ip
    HAVING COUNT(*) >= $3
    ORDER BY failed_attempts DESC
  `;

  const result = await pool.query(query, [
    userId,
    config.detectionWindow,
    config.failedLoginThreshold,
  ]);

  return result.rows;
}

module.exports = { getFailedLoginDetections };
