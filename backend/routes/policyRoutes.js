const express = require("express");
const policyController = require("../controllers/policyController");
const authMiddleware = require("../middleware/authMiddleware");
const requireRole = require("../middleware/roleMiddleware");

const router = express.Router();

router.use(authMiddleware);
router.get("/my", policyController.myPolicies);
router.get("/", requireRole("admin"), policyController.listPolicies);

module.exports = router;
