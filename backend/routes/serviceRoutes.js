const express = require("express");
const { body, param } = require("express-validator");
const serviceController = require("../controllers/serviceController");
const authMiddleware = require("../middleware/authMiddleware");
const requireRole = require("../middleware/roleMiddleware");
const validate = require("../middleware/validationMiddleware");

const router = express.Router();

const serviceValidation = [
  body("title").trim().notEmpty().withMessage("Title is required"),
  body("description").trim().notEmpty().withMessage("Description is required"),
  body("category").trim().notEmpty().withMessage("Category is required"),
  body("price").isFloat({ min: 0 }).withMessage("Price must be positive"),
  body("durationMonths").isInt({ min: 1 }).withMessage("Duration is required"),
  body("conditions").trim().notEmpty().withMessage("Conditions are required"),
  body("requiredDocuments").trim().notEmpty().withMessage("Required documents are required")
];

router.get("/", serviceController.listServices);
router.get("/:id", param("id").isInt(), validate, serviceController.getService);
router.post("/", authMiddleware, requireRole("admin"), serviceValidation, validate, serviceController.createService);
router.put("/:id", authMiddleware, requireRole("admin"), param("id").isInt(), serviceValidation, validate, serviceController.updateService);
router.delete("/:id", authMiddleware, requireRole("admin"), param("id").isInt(), validate, serviceController.deleteService);

module.exports = router;
