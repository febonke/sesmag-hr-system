const {
  getAllUsers,
  updateUserProfile,
  getLoginLogs
} = require("../models/userModel");

const getUsers = async (req, res) => {
  try {
    const users = await getAllUsers();
    return res.status(200).json(users);
  } catch (error) {
    console.error("Get users error:", error.message);
    return res.status(500).json({
      message: "Internal server error."
    });
  }
};

const getProfile = async (req, res) => {
  return res.status(200).json({
    message: "Protected profile route accessed successfully.",
    user: req.user
  });
};

const updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { name, email } = req.body;

    if (!name || !email) {
      return res.status(400).json({
        message: "Name and email are required."
      });
    }

    const updatedUser = await updateUserProfile(userId, name, email);

    return res.status(200).json({
      message: "Profile updated successfully.",
      user: updatedUser
    });
  } catch (error) {
    console.error("Update profile error:", error.message);
    return res.status(500).json({
      message: "Internal server error."
    });
  }
};

const getBadLoginLogs = async (req, res) => {
  try {
    const logs = await getLoginLogs();
    return res.status(200).json(logs);
  } catch (error) {
    console.error("Get login logs error:", error.message);
    return res.status(500).json({
      message: "Internal server error."
    });
  }
};

module.exports = {
  getUsers,
  getProfile,
  updateProfile,
  getBadLoginLogs
};