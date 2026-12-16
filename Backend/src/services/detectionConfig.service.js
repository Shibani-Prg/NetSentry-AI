
const pool = require("../db");

async function getDetectionConfig(userId) {
  if (!userId) throw new Error("User ID is required");

  await pool.query(
    `
      INSERT INTO detection_config (
        user_id,
        failed_login_threshold,
        detection_window_minutes
      )
      VALUES ($1, 4, 5)
      ON CONFLICT (user_id) DO NOTHING
    `,
    [userId]
  );

  const result = await pool.query(
    `
      SELECT
        failed_login_threshold AS "failedLoginThreshold",
        detection_window_minutes AS "detectionWindow",
        updated_at AS "updatedAt"
      FROM detection_config
      WHERE user_id = $1
      LIMIT 1
    `,
    [userId]
  );

  if (!result.rows.length) {
    throw new Error("Detection configuration not found");
  }

  return result.rows[0];
}

async function updateDetectionConfig(
  userId,
  { failedLoginThreshold, detectionWindow }
) {
  if (!userId) throw new Error("User ID is required");

  const threshold = Number(failedLoginThreshold);
  const windowMinutes = Number(detectionWindow);

  if (
    !Number.isInteger(threshold) ||
    threshold < 3 ||
    threshold > 20
  ) {
    const error = new Error("Threshold must be between 3 and 20");
    error.statusCode = 400;
    throw error;
  }

  if (
    !Number.isInteger(windowMinutes) ||
    windowMinutes < 1 ||
    windowMinutes > 30
  ) {
    const error = new Error(
      "Detection window must be between 1 and 30 minutes"
    );
    error.statusCode = 400;
    throw error;
  }

  const result = await pool.query(
    `
      INSERT INTO detection_config (
        user_id,
        failed_login_threshold,
        detection_window_minutes
      )
      VALUES ($1, $2, $3)
      ON CONFLICT (user_id)
      DO UPDATE SET
        failed_login_threshold = EXCLUDED.failed_login_threshold,
        detection_window_minutes = EXCLUDED.detection_window_minutes,
        updated_at = NOW()
      RETURNING
        failed_login_threshold AS "failedLoginThreshold",
        detection_window_minutes AS "detectionWindow",
        updated_at AS "updatedAt"
    `,
    [userId, threshold, windowMinutes]
  );

  return result.rows[0];
}

module.exports = {
  getDetectionConfig,
  updateDetectionConfig,
};
