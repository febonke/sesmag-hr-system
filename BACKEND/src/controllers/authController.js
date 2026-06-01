const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");

const {
  createUser,
  findUserByEmail,
  createLoginLog,
  updateUserPassword,
  verifyUserEmail
} = require("../models/userModel");

const {
  createPasswordResetToken,
  findValidResetToken,
  markResetTokenUsed
} = require("../models/passwordResetModel");

const {
  createEmailVerificationToken,
  findValidEmailVerificationToken,
  markEmailVerificationTokenUsed
} = require("../models/emailVerificationModel");

const {
  sendPasswordResetEmail,
  sendVerificationEmail
} = require("../services/emailService");

const {
  normalizeName,
  normalizeEmail,
  isValidName,
  isValidEmail,
  isValidPassword
} = require("../utils/validation");

const createTokenHash = (token) => {
  return crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");
};

const createRandomToken = () => {
  return crypto.randomBytes(32).toString("hex");
};

const register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    const normalizedName = normalizeName(name);
    const normalizedEmail = normalizeEmail(email);

    if (!normalizedName || !normalizedEmail || !password) {
      return res.status(400).json({
        message: "Please fill in your name, email, and password."
      });
    }

    if (!isValidName(normalizedName)) {
      return res.status(400).json({
        message: "Name must be between 2 and 100 characters."
      });
    }

    if (!isValidEmail(normalizedEmail)) {
      return res.status(400).json({
        message: "Please enter a valid email address."
      });
    }

    if (!isValidPassword(password)) {
      return res.status(400).json({
        message: "Password must be at least 8 characters long."
      });
    }

    const existingEmail = await findUserByEmail(normalizedEmail);

    if (existingEmail) {
      return res.status(409).json({
        message: "This email is already used. Please try a different email."
      });
    }

    const selectedRole =
      role === "manager" || role === "employee" ? role : "employee";

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await createUser(
      normalizedName,
      normalizedEmail,
      hashedPassword,
      selectedRole
    );

    const verificationToken = createRandomToken();
    const tokenHash = createTokenHash(verificationToken);
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

    await createEmailVerificationToken(newUser.id, tokenHash, expiresAt);

    const verificationLink = `http://localhost:4200/verify-email/${verificationToken}`;

    const emailResult = await sendVerificationEmail(
      newUser.email,
      verificationLink
    );

    return res.status(201).json({
      message: "Account created successfully. Please verify your email before logging in.",
      user: newUser,
      previewUrl: emailResult.previewUrl
    });
  } catch (error) {
    console.error("Register error:", error.message);

    if (error.code === "23505") {
      return res.status(409).json({
        message: "This email is already used. Please try a different email."
      });
    }

    return res.status(500).json({
      message: "Internal server error."
    });
  }
};

const login = async (req, res) => {
  const ipAddress = req.ip || req.connection?.remoteAddress || "unknown";

  try {
    const { email, password } = req.body;
    const normalizedEmail = normalizeEmail(email);

    if (!normalizedEmail || !password) {
      await createLoginLog(
        normalizedEmail || "missing email",
        "Missing email or password",
        ipAddress
      );

      return res.status(400).json({
        message: "Email and password are required."
      });
    }

    if (!isValidEmail(normalizedEmail)) {
      await createLoginLog(normalizedEmail, "Invalid email format", ipAddress);

      return res.status(400).json({
        message: "A valid email address is required."
      });
    }

    const user = await findUserByEmail(normalizedEmail);

    if (!user) {
      await createLoginLog(normalizedEmail, "Email not found", ipAddress);

      return res.status(401).json({
        message: "Invalid credentials."
      });
    }

    if (!user.is_verified) {
      await createLoginLog(normalizedEmail, "Email not verified", ipAddress);

      return res.status(403).json({
        message: "Please verify your email before logging in."
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      await createLoginLog(normalizedEmail, "Wrong password", ipAddress);

      return res.status(401).json({
        message: "Invalid credentials."
      });
    }

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role
      },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    return res.status(200).json({
      message: "Login successful.",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        is_verified: user.is_verified
      }
    });
  } catch (error) {
    console.error("Login error:", error.message);

    return res.status(500).json({
      message: "Internal server error."
    });
  }
};

const verifyEmail = async (req, res) => {
  try {
    const { token } = req.params;

    if (!token) {
      return res.status(400).json({
        message: "Verification token is missing."
      });
    }

    const tokenHash = createTokenHash(token);

    const verificationRecord = await findValidEmailVerificationToken(tokenHash);

    if (!verificationRecord) {
      return res.status(400).json({
        message: "Verification link is invalid or expired."
      });
    }

    await verifyUserEmail(verificationRecord.user_id);

    await markEmailVerificationTokenUsed(verificationRecord.id);

    return res.status(200).json({
      message: "Email verified successfully. You can now log in."
    });
  } catch (error) {
    console.error("Verify email error:", error.message);

    return res.status(500).json({
      message: "Could not verify email."
    });
  }
};

const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const normalizedEmail = normalizeEmail(email);

    if (!normalizedEmail) {
      return res.status(400).json({
        message: "Please enter your email address."
      });
    }

    if (!isValidEmail(normalizedEmail)) {
      return res.status(400).json({
        message: "Please enter a valid email address."
      });
    }

    const user = await findUserByEmail(normalizedEmail);

    if (!user) {
      return res.status(200).json({
        message: "If this email exists, a password reset link has been sent."
      });
    }

    const resetToken = createRandomToken();
    const tokenHash = createTokenHash(resetToken);
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    await createPasswordResetToken(user.id, tokenHash, expiresAt);

    const resetLink = `http://localhost:4200/reset-password/${resetToken}`;

    const emailResult = await sendPasswordResetEmail(user.email, resetLink);

    return res.status(200).json({
      message: "If this email exists, a password reset link has been sent.",
      previewUrl: emailResult.previewUrl
    });
  } catch (error) {
    console.error("Forgot password error:", error.message);

    return res.status(500).json({
      message: "Could not send password reset email."
    });
  }
};

const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    if (!token) {
      return res.status(400).json({
        message: "Reset token is missing."
      });
    }

    if (!password) {
      return res.status(400).json({
        message: "Please enter a new password."
      });
    }

    if (!isValidPassword(password)) {
      return res.status(400).json({
        message: "Password must be at least 8 characters long."
      });
    }

    const tokenHash = createTokenHash(token);

    const resetRecord = await findValidResetToken(tokenHash);

    if (!resetRecord) {
      return res.status(400).json({
        message: "Reset link is invalid or expired."
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await updateUserPassword(resetRecord.user_id, hashedPassword);

    await markResetTokenUsed(resetRecord.id);

    return res.status(200).json({
      message: "Password reset successfully. You can now log in."
    });
  } catch (error) {
    console.error("Reset password error:", error.message);

    return res.status(500).json({
      message: "Could not reset password."
    });
  }
};

module.exports = {
  register,
  login,
  verifyEmail,
  forgotPassword,
  resetPassword
};