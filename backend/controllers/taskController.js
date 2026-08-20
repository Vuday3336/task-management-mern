const Task = require("../models/Task");
const User = require("../models/User");
const { sendTaskEmail } = require("../utils/emailService");
const { getWeatherByCity } = require("../utils/weatherService");

const getTasks = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      status,
      priority,
      search,
      startDate,
      endDate
    } = req.query;

    const numericPage = Math.max(Number(page) || 1, 1);
    const numericLimit = Math.min(Math.max(Number(limit) || 10, 1), 100);
    const query = { user: req.user._id };

    if (status) query.status = status;
    if (priority) query.priority = priority;

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        { location: { $regex: search, $options: "i" } }
      ];
    }

    if (startDate || endDate) {
      query.dueDate = {};
      if (startDate) query.dueDate.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        query.dueDate.$lte = end;
      }
    }

    const skip = (numericPage - 1) * numericLimit;

    const [tasks, total] = await Promise.all([
      Task.find(query).sort({ createdAt: -1 }).skip(skip).limit(numericLimit),
      Task.countDocuments(query)
    ]);

    res.json({
      data: tasks,
      meta: {
        total,
        page: numericPage,
        limit: numericLimit,
        lastPage: Math.max(Math.ceil(total / numericLimit), 1)
      }
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

const createTask = async (req, res) => {
  try {
    const { title, description, status, priority, dueDate, location } = req.body;

    if (!title) {
      return res.status(400).json({ message: "Title is required." });
    }

    const task = await Task.create({
      user: req.user._id,
      title,
      description,
      status: status || "PENDING",
      priority: priority || "MEDIUM",
      dueDate: dueDate || undefined,
      location,
      fileUrl: req.file?.path,
      fileName: req.file?.originalname
    });

    const user = await User.findById(req.user._id);

    await sendTaskEmail({
      to: user.email,
      subject: `Task created: ${task.title}`,
      text: `Hi ${user.name},\n\nYour task "${task.title}" was created successfully.\n\nStatus: ${task.status}\nPriority: ${task.priority}\nLocation: ${task.location || "Not provided"}\n\nTask Management App`
    }).catch((emailError) => console.error("Creation email failed:", emailError.message));

    res.status(201).json({ message: "Task created successfully.", task });
  } catch (error) {
    res.status(500).json({ message: "Could not create task.", error: error.message });
  }
};

const updateTask = async (req, res) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!task) return res.status(404).json({ message: "Task not found." });

    const oldStatus = task.status;
    const allowed = ["title", "description", "status", "priority", "dueDate", "location"];

    allowed.forEach((field) => {
      if (req.body[field] !== undefined) task[field] = req.body[field];
    });

    if (req.file) {
      task.fileUrl = req.file.path;
      task.fileName = req.file.originalname;
    }

    await task.save();

    if (oldStatus !== "DONE" && task.status === "DONE") {
      const user = await User.findById(req.user._id);

      await sendTaskEmail({
        to: user.email,
        subject: `Task completed: ${task.title}`,
        text: `Hi ${user.name},\n\nYour task "${task.title}" has been marked as DONE.\n\nTask Management App`
      }).catch((emailError) => console.error("Completion email failed:", emailError.message));
    }

    res.json({ message: "Task updated successfully.", task });
  } catch (error) {
    res.status(500).json({ message: "Could not update task.", error: error.message });
  }
};

const deleteTask = async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id
    });

    if (!task) return res.status(404).json({ message: "Task not found." });

    res.json({ message: "Task deleted successfully." });
  } catch (error) {
    res.status(500).json({ message: "Could not delete task.", error: error.message });
  }
};

const getTaskWeather = async (req, res) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!task) return res.status(404).json({ message: "Task not found." });

    const weather = await getWeatherByCity(task.location);
    res.json({ weather });
  } catch (error) {
    res.status(500).json({ message: "Could not fetch weather.", error: error.message });
  }
};

module.exports = {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
  getTaskWeather
};