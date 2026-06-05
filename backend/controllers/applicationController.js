const applicationModel = require("../models/applicationModel");
const policyModel = require("../models/policyModel");
const serviceModel = require("../models/serviceModel");

async function createApplication(req, res, next) {
  try {
    const service = await serviceModel.findById(req.body.serviceId);
    if (!service) return res.status(404).json({ message: "Service not found" });

    const application = await applicationModel.create({
      userId: req.user.id,
      serviceId: req.body.serviceId,
      fullName: req.body.fullName,
      birthDate: req.body.birthDate,
      passportNumber: req.body.passportNumber,
      phone: req.body.phone,
      email: req.body.email,
      address: req.body.address,
      comment: req.body.comment
    });

    res.status(201).json({ application });
  } catch (error) {
    next(error);
  }
}

async function myApplications(req, res, next) {
  try {
    res.json({ applications: await applicationModel.listByUser(req.user.id) });
  } catch (error) {
    next(error);
  }
}

async function listApplications(req, res, next) {
  try {
    res.json({ applications: await applicationModel.listAll() });
  } catch (error) {
    next(error);
  }
}

async function updateApplicationStatus(req, res, next) {
  try {
    const application = await applicationModel.updateStatus(
      req.params.id,
      req.body.status,
      req.body.rejectionReason || null
    );

    if (!application) return res.status(404).json({ message: "Application not found" });

    let policy = null;
    if (req.body.status === "issued") {
      try {
        policy = await policyModel.createFromApplication(application);
      } catch (error) {
        if (error.code !== "ER_DUP_ENTRY") throw error;
      }
    }

    res.json({ application, policy });
  } catch (error) {
    next(error);
  }
}

module.exports = { createApplication, myApplications, listApplications, updateApplicationStatus };
