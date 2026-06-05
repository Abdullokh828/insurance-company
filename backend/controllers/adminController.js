const userModel = require("../models/userModel");
const serviceModel = require("../models/serviceModel");
const applicationModel = require("../models/applicationModel");
const policyModel = require("../models/policyModel");
const contactModel = require("../models/contactModel");

async function dashboard(req, res, next) {
  try {
    const [users, services, applications, policies, messages] = await Promise.all([
      userModel.list(),
      serviceModel.list({ includeInactive: true }),
      applicationModel.listAll(),
      policyModel.listAll(),
      contactModel.listAll()
    ]);

    res.json({
      stats: {
        users: users.length,
        services: services.length,
        applications: applications.length,
        pendingApplications: applications.filter((item) => item.status === "pending").length,
        policies: policies.length,
        messages: messages.length
      },
      latest: {
        users: users.slice(0, 5),
        applications: applications.slice(0, 10),
        policies: policies.slice(0, 10),
        messages: messages.slice(0, 10)
      }
    });
  } catch (error) {
    next(error);
  }
}

async function stats(req, res, next) {
  try {
    const [users, services, applications, policies, messages] = await Promise.all([
      userModel.list(),
      serviceModel.list({ includeInactive: true }),
      applicationModel.listAll(),
      policyModel.listAll(),
      contactModel.listAll()
    ]);

    res.json({
      data: {
        users: users.length,
        services: services.length,
        applications: applications.length,
        pendingApplications: applications.filter((item) => item.status === "pending").length,
        policies: policies.length,
        messages: messages.length
      }
    });
  } catch (error) {
    next(error);
  }
}

async function applications(req, res, next) {
  try {
    res.json({ applications: await applicationModel.listAll() });
  } catch (error) {
    next(error);
  }
}

async function users(req, res, next) {
  try {
    res.json({ users: await userModel.list() });
  } catch (error) {
    next(error);
  }
}

async function policies(req, res, next) {
  try {
    res.json({ policies: await policyModel.listAll() });
  } catch (error) {
    next(error);
  }
}

async function approveApplication(req, res, next) {
  try {
    const application = await applicationModel.updateStatus(req.params.id, "approved");
    if (!application) return res.status(404).json({ message: "Application not found" });
    res.json({ application });
  } catch (error) {
    next(error);
  }
}

async function rejectApplication(req, res, next) {
  try {
    const application = await applicationModel.updateStatus(
      req.params.id,
      "rejected",
      req.body.rejection_reason || req.body.rejectionReason || "Отклонено администратором"
    );
    if (!application) return res.status(404).json({ message: "Application not found" });
    res.json({ application });
  } catch (error) {
    next(error);
  }
}

async function blockUser(req, res, next) {
  try {
    const user = await userModel.setBlocked(req.params.id, true);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ user });
  } catch (error) {
    next(error);
  }
}

async function unblockUser(req, res, next) {
  try {
    const user = await userModel.setBlocked(req.params.id, false);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ user });
  } catch (error) {
    next(error);
  }
}

async function updatePolicyStatus(req, res, next) {
  try {
    const policy = await policyModel.updateStatus(req.params.id, req.body.status);
    if (!policy) return res.status(404).json({ message: "Policy not found" });
    res.json({ policy });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  dashboard,
  stats,
  applications,
  users,
  policies,
  approveApplication,
  rejectApplication,
  blockUser,
  unblockUser,
  updatePolicyStatus
};
