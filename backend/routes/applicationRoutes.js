const express = require("express");
const { body, param } = require("express-validator");
const applicationController = require("../controllers/applicationController");
const authMiddleware = require("../middleware/authMiddleware");
const requireRole = require("../middleware/roleMiddleware");
const validate = require("../middleware/validationMiddleware");

const router = express.Router();

router.use(authMiddleware);

router.post(
  "/",
  requireRole("client", "admin"),
  [
    body("serviceId").isInt().withMessage("Service is required"),
    body("fullName").trim().notEmpty().withMessage("Full name is required"),
    body("birthDate").isISO8601().withMessage("Birth date is required"),
    body("passportNumber").trim().notEmpty().withMessage("Passport number is required"),
    body("phone").trim().notEmpty().withMessage("Phone is required"),
    body("email").isEmail().normalizeEmail().withMessage("Valid email is required"),
    body("address").trim().notEmpty().withMessage("Address is required")
  ],
  validate,
  applicationController.createApplication
);

router.get("/my", applicationController.myApplications);
router.get("/", requireRole("admin"), applicationController.listApplications);
router.patch(
  "/:id/status",
  requireRole("admin"),
  [
    param("id").isInt(),
    body("status").isIn(["pending", "approved", "rejected", "issued"]).withMessage("Invalid status")
  ],
  validate,
  applicationController.updateApplicationStatus
);

module.exports = router;
