const Task = require('../models/Task');
const Notification = require('../models/Notification');

// @desc    Get all tasks
// @route   GET /api/tasks
// @access  Private
exports.getTasks = async (req, res, next) => {
  try {
    const { status, priority, assignedUser } = req.query;
    const query = {};

    if (req.user.role === 'AGENT') {
      query.assignedUser = req.user._id;
    } else if (assignedUser) {
      query.assignedUser = assignedUser;
    }

    if (status && status !== 'All') {
      query.status = status;
    }

    if (priority && priority !== 'All') {
      query.priority = priority;
    }

    const tasks = await Task.find(query)
      .populate('assignedUser', 'name email avatar')
      .populate('relatedLead', 'name phone')
      .populate('relatedCustomer', 'name phone')
      .populate('relatedProperty', 'propertyName location')
      .sort({ dueDate: 1 });

    res.status(200).json({ success: true, count: tasks.length, data: tasks });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new task
// @route   POST /api/tasks
// @access  Private
exports.createTask = async (req, res, next) => {
  try {
    const taskData = { ...req.body };
    if (!taskData.assignedUser) {
      taskData.assignedUser = req.user._id;
    }

    const task = await Task.create(taskData);

    if (task.assignedUser.toString() !== req.user._id.toString()) {
      await Notification.create({
        user: task.assignedUser,
        title: 'New Task Assigned',
        message: `Task: ${task.title} (Due: ${new Date(task.dueDate).toLocaleDateString()})`,
        type: 'task',
        link: '/activities/tasks',
      });
    }

    const populated = await Task.findById(task._id).populate('assignedUser', 'name email');
    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    next(error);
  }
};

// @desc    Update task status / info
// @route   PUT /api/tasks/:id
// @access  Private
exports.updateTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    const allowed = ['title', 'description', 'dueDate', 'priority', 'status', 'assignedUser', 'relatedLead', 'relatedCustomer', 'relatedProperty'];
    const wasCompleted = task.status === 'Completed';
    for (const key of allowed) {
      if (Object.prototype.hasOwnProperty.call(req.body || {}, key) && req.body[key] !== undefined) {
        task[key] = req.body[key];
      }
    }
    if (task.status === 'Completed' && !wasCompleted) {
      task.completedAt = new Date();
    } else if (task.status !== 'Completed') {
      task.completedAt = null;
    }
    await task.save();

    const updated = await Task.findById(task._id).populate('assignedUser', 'name email');
    res.status(200).json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete task
// @route   DELETE /api/tasks/:id
// @access  Private
exports.deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    await Task.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Task deleted' });
  } catch (error) {
    next(error);
  }
};