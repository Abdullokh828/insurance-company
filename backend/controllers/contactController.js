const contactModel = require("../models/contactModel");

async function createMessage(req, res, next) {
  try {
    const message = await contactModel.create(req.body);
    res.status(201).json({ message });
  } catch (error) {
    next(error);
  }
}

async function listMessages(req, res, next) {
  try {
    res.json({ messages: await contactModel.listAll() });
  } catch (error) {
    next(error);
  }
}

module.exports = { createMessage, listMessages };
