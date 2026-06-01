const pool = require("../config/db");

const createEmailVerificationToken = async (userId, tokenHash, expiresAt) => {
  await pool.query(
    `
      UPDATE email_verification_tokens
      SET used = TRUE
      WHERE user_id = $1 AND used = FALSE
    `,
    [userId]
  );

  const result = await pool.query(
    `
      INSERT INTO email_verification_tokens (user_id, token_hash, expires_at)
      VALUES ($1, $2, $3)
      RETURNING id, user_id, token_hash, expires_at, used, created_at
    `,
    [userId, tokenHash, expiresAt]
  );

  return result.rows[0];
};

const findValidEmailVerificationToken = async (tokenHash) => {
  const result = await pool.query(
    `
      SELECT
        evt.id,
        evt.user_id,
        evt.token_hash,
        evt.expires_at,
        evt.used,
        u.email
      FROM email_verification_tokens evt
      JOIN users u ON u.id = evt.user_id
      WHERE evt.token_hash = $1
        AND evt.used = FALSE
        AND evt.expires_at > NOW()
      LIMIT 1
    `,
    [tokenHash]
  );

  return result.rows[0];
};

const markEmailVerificationTokenUsed = async (tokenId) => {
  const result = await pool.query(
    `
      UPDATE email_verification_tokens
      SET used = TRUE
      WHERE id = $1
      RETURNING id
    `,
    [tokenId]
  );

  return result.rows[0];
};

module.exports = {
  createEmailVerificationToken,
  findValidEmailVerificationToken,
  markEmailVerificationTokenUsed
};