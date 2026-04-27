const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const {
  createUser,
  findUserByEmail,
  createLoginLog
} = require("../models/userModel");

const {
  normalizeName,
  normalizeEmail,
  isValidName,
  isValidEmail,
  isValidPassword
} = require("../utils/validation");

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

    return res.status(201).json({
      message: "Account created successfully. You can now log in.",
      user: newUser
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
      await createLoginLog(normalizedEmail || "missing email", "Missing email or password", ipAddress);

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
        role: user.role
      }
    });
  } catch (error) {
    console.error("Login error:", error.message);

    return res.status(500).json({
      message: "Internal server error."
    });
  }
};

module.exports = {
  register,
  login
};