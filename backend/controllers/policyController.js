const policyModel = require("../models/policyModel");

async function myPolicies(req, res, next) {
  try {
    res.json({ policies: await policyModel.listByUser(req.user.id) });
  } catch (error) {
    next(error);
  }
}

async function listPolicies(req, res, next) {
  try {
    res.json({ policies: await policyModel.listAll() });
  } catch (error) {
    next(error);
  }
}

module.exports = { myPolicies, listPolicies };
