const express = require("express");
const {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
  getTaskWeather
} = require("../controllers/taskController");
const { protect } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

const router = express.Router();

router.use(protect);

router.get("/", getTasks);
router.post("/", upload.single("attachment"), createTask);
router.get("/:id/weather", getTaskWeather);
router.put("/:id", upload.single("attachment"), updateTask);
router.delete("/:id", deleteTask);

module.exports = router;