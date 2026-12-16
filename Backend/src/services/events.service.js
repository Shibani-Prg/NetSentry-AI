
const pool = require("../db");

async function getEvents({
  userId,
  page = 1,
  limit = 100,
  severity,
  search,
} = {}) {
  if (!userId) throw new Error("User ID is required");

  const offset = (page - 1) * limit;
  const conditions = ["es.user_id = $1"];
  const values = [userId];

  if (severity) {
    values.push(severity);
    conditions.push(`UPPER(se.severity) = $${values.length}`);
  }

  if (search && search.trim()) {
    values.push(`%${search.trim()}%`);
    const searchParam = `$${values.length}`;

    conditions.push(`(
      CAST(se.source_ip AS TEXT) ILIKE ${searchParam}
      OR CAST(se.event_type AS TEXT) ILIKE ${searchParam}
      OR CAST(es.source_name AS TEXT) ILIKE ${searchParam}
    )`);
  }

  const whereClause = `WHERE ${conditions.join(" AND ")}`;

  const countQuery = `
    SELECT COUNT(*)::int AS total
    FROM security_events se
    INNER JOIN event_sources es ON es.id = se.source_id
    ${whereClause}
  `;

  const countResult = await pool.query(countQuery, values);
  const total = countResult.rows[0].total;

  const dataValues = [...values, limit, offset];

  const eventsQuery = `
    SELECT
      se.id,
      se.source_id,
      es.source_name,
      se.event_type,
      se.severity,
      se.source_ip,
      se.details,
      se.created_at
    FROM security_events se
    INNER JOIN event_sources es ON es.id = se.source_id
    ${whereClause}
    ORDER BY se.created_at DESC, se.id DESC
    LIMIT $${dataValues.length - 1}
    OFFSET $${dataValues.length}
  `;

  const eventsResult = await pool.query(eventsQuery, dataValues);

  return {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
    events: eventsResult.rows,
  };
}

async function createEvent({
  userId,
  source_id,
  event_type,
  severity,
  source_ip,
  details,
}) {
  if (!userId) throw new Error("User ID is required");

  const query = `
    INSERT INTO security_events
      (source_id, event_type, severity, source_ip, details)
    SELECT
      es.id, $3, $4, $5, $6
    FROM event_sources es
    WHERE es.id = $1 AND es.user_id = $2
    RETURNING
      id, source_id, event_type, severity,
      source_ip, details, created_at
  `;

  const result = await pool.query(query, [
    source_id,
    userId,
    event_type,
    severity,
    source_ip ?? null,
    details ?? {},
  ]);

  if (!result.rows.length) {
    const error = new Error("Event source not found or access denied");
    error.statusCode = 403;
    throw error;
  }

  return result.rows[0];
}

module.exports = {
  getEvents,
  createEvent,
};
