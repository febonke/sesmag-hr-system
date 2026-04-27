const express = require("express");
const router = express.Router();

const {
  getUsers,
  getProfile,
  updateProfile,
  getBadLoginLogs
} = require("../controllers/userController");

const {
  verifyToken,
  verifyManager
} = require("../middleware/authMiddleware");

router.get("/profile", verifyToken, getProfile);
router.put("/profile", verifyToken, updateProfile);
router.get("/", verifyToken, verifyManager, getUsers);
router.get("/login-logs", verifyToken, verifyManager, getBadLoginLogs);

module.exports = router;