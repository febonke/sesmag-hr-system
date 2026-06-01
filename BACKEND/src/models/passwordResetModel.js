const pool = require("../config/db");

const createPasswordResetToken = async (userId, tokenHash, expiresAt) => {
  await pool.query(
    `
      UPDATE password_reset_tokens
      SET used = TRUE
      WHERE user_id = $1 AND used = FALSE
    `,
    [userId]
  );

  const result = await pool.query(
    `
      INSERT INTO password_reset_tokens (user_id, token_hash, expires_at)
      VALUES ($1, $2, $3)
      RETURNING id, user_id, token_hash, expires_at, used, created_at
    `,
    [userId, tokenHash, expiresAt]
  );

  return result.rows[0];
};

const findValidResetToken = async (tokenHash) => {
  const result = await pool.query(
    `
      SELECT
        prt.id,
        prt.user_id,
        prt.token_hash,
        prt.expires_at,
        prt.used,
        u.email
      FROM password_reset_tokens prt
      JOIN users u ON u.id = prt.user_id
      WHERE prt.token_hash = $1
        AND prt.used = FALSE
        AND prt.expires_at > NOW()
      LIMIT 1
    `,
    [tokenHash]
  );

  return result.rows[0];
};

const markResetTokenUsed = async (tokenId) => {
  const result = await pool.query(
    `
      UPDATE password_reset_tokens
      SET used = TRUE
      WHERE id = $1
      RETURNING id
    `,
    [tokenId]
  );

  return result.rows[0];
};

module.exports = {
  createPasswordResetToken,
  findValidResetToken,
  markResetTokenUsed
};