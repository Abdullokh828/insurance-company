const serviceModel = require("../models/serviceModel");

async function listServices(req, res, next) {
  try {
    const includeInactive = req.user?.role === "admin" && req.query.includeInactive === "true";
    res.json({ services: await serviceModel.list({ includeInactive }) });
  } catch (error) {
    next(error);
  }
}

async function getService(req, res, next) {
  try {
    const service = await serviceModel.findById(req.params.id, { includeInactive: req.user?.role === "admin" });
    if (!service) return res.status(404).json({ message: "Service not found" });
    res.json({ service });
  } catch (error) {
    next(error);
  }
}

async function createService(req, res, next) {
  try {
    const service = await serviceModel.create(req.body);
    res.status(201).json({ service });
  } catch (error) {
    next(error);
  }
}

async function updateService(req, res, next) {
  try {
    const service = await serviceModel.update(req.params.id, req.body);
    if (!service) return res.status(404).json({ message: "Service not found" });
    res.json({ service });
  } catch (error) {
    next(error);
  }
}

async function deleteService(req, res, next) {
  try {
    await serviceModel.remove(req.params.id);
    res.status(204).end();
  } catch (error) {
    next(error);
  }
}

module.exports = { listServices, getService, createService, updateService, deleteService };
