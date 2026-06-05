const userModel = require("../models/userModel");
const applicationModel = require("../models/applicationModel");
const policyModel = require("../models/policyModel");

async function profile(req, res, next) {
  try {
    const applicationsCount = await applicationModel.countByUser(req.user.id);
    const activePoliciesCount = await policyModel.countActiveByUser(req.user.id);
    res.json({
      user: userModel.sanitizeUser(req.user),
      stats: { applicationsCount, activePoliciesCount }
    });
  } catch (error) {
    next(error);
  }
}

async function listUsers(req, res, next) {
  try {
    res.json({ users: await userModel.list() });
  } catch (error) {
    next(error);
  }
}

async function setBlocked(req, res, next) {
  try {
    const user = await userModel.setBlocked(req.params.id, req.body.isBlocked);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ user });
  } catch (error) {
    next(error);
  }
}

module.exports = { profile, listUsers, setBlocked };
