const pool = require("../config/db");

const createUser = async (name, email, hashedPassword, role = "employee") => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const userInsertQuery = `
      INSERT INTO users (email, password_hash, role_id, is_verified)
      VALUES (
        $1,
        $2,
        COALESCE(
          (SELECT id FROM roles WHERE role_name = $3),
          (SELECT id FROM roles WHERE role_name = 'employee')
        ),
        FALSE
      )
      RETURNING id
    `;

    const userInsertResult = await client.query(userInsertQuery, [
      email,
      hashedPassword,
      role
    ]);

    const userId = userInsertResult.rows[0].id;

    await client.query(
      `
        INSERT INTO profiles (user_id, full_name)
        VALUES ($1, $2)
      `,
      [userId, name]
    );

    const createdUserResult = await client.query(
      `
        SELECT
          u.id,
          p.full_name AS name,
          u.email,
          r.role_name AS role,
          u.is_verified
        FROM users u
        JOIN profiles p ON p.user_id = u.id
        JOIN roles r ON r.id = u.role_id
        WHERE u.id = $1
      `,
      [userId]
    );

    await client.query("COMMIT");
    return createdUserResult.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

const findUserByEmail = async (email) => {
  const result = await pool.query(
    `
      SELECT
        u.id,
        p.full_name AS name,
        u.email,
        u.password_hash AS password,
        r.role_name AS role,
        u.is_verified,
        p.phone,
        p.bio
      FROM users u
      JOIN profiles p ON p.user_id = u.id
      JOIN roles r ON r.id = u.role_id
      WHERE LOWER(u.email) = LOWER($1)
    `,
    [email]
  );

  return result.rows[0];
};

const getAllUsers = async () => {
  const result = await pool.query(
    `
      SELECT
        u.id,
        p.full_name AS name,
        u.email,
        r.role_name AS role,
        u.is_verified
      FROM users u
      JOIN profiles p ON p.user_id = u.id
      JOIN roles r ON r.id = u.role_id
      ORDER BY u.id ASC
    `
  );

  return result.rows;
};

const updateUserProfile = async (id, name, email) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    await client.query(
      `
        UPDATE users
        SET email = $1
        WHERE id = $2
      `,
      [email, id]
    );

    await client.query(
      `
        UPDATE profiles
        SET full_name = $1
        WHERE user_id = $2
      `,
      [name, id]
    );

    const result = await client.query(
      `
        SELECT
          u.id,
          p.full_name AS name,
          u.email,
          r.role_name AS role,
          u.is_verified
        FROM users u
        JOIN profiles p ON p.user_id = u.id
        JOIN roles r ON r.id = u.role_id
        WHERE u.id = $1
      `,
      [id]
    );

    await client.query("COMMIT");
    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

const updateUserPassword = async (userId, hashedPassword) => {
  const result = await pool.query(
    `
      UPDATE users
      SET password_hash = $1
      WHERE id = $2
      RETURNING id, email
    `,
    [hashedPassword, userId]
  );

  return result.rows[0];
};

const verifyUserEmail = async (userId) => {
  const result = await pool.query(
    `
      UPDATE users
      SET is_verified = TRUE
      WHERE id = $1
      RETURNING id, email, is_verified
    `,
    [userId]
  );

  return result.rows[0];
};

const createLoginLog = async (emailAttempted, reason, ipAddress) => {
  const result = await pool.query(
    `
      INSERT INTO login_logs (email_attempted, reason, ip_address)
      VALUES ($1, $2, $3)
      RETURNING id, email_attempted, reason, ip_address, created_at
    `,
    [emailAttempted, reason, ipAddress]
  );

  return result.rows[0];
};

const getLoginLogs = async () => {
  const result = await pool.query(
    `
      SELECT id, email_attempted, reason, ip_address, created_at
      FROM login_logs
      ORDER BY created_at DESC
    `
  );

  return result.rows;
};

module.exports = {
  createUser,
  findUserByEmail,
  getAllUsers,
  updateUserProfile,
  updateUserPassword,
  verifyUserEmail,
  createLoginLog,
  getLoginLogs
};