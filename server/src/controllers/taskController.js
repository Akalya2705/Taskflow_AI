import Task from '../models/Task.js';
import Project from '../models/Project.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendResponse } from '../utils/apiResponse.js';

// @desc    Create a new task
// @route   POST /api/tasks
// @access  Private
export const createTask = asyncHandler(async (req, res) => {
  const { title, description, status, priority, dueDate, projectId, subtasks } = req.body;

  // Verify project exists
  const project = await Project.findById(projectId);
  if (!project) {
    return sendResponse(res, 404, false, 'Project not found');
  }

  // Ensure logged-in user owns the project
  if (project.owner.toString() !== req.user._id.toString()) {
    return sendResponse(res, 403, false, 'Not authorized to add tasks to this project');
  }

  const task = await Task.create({
    title,
    description,
    status: status || 'Todo',
    priority: priority || 'Medium',
    dueDate: dueDate || null,
    project: projectId,
    owner: req.user._id,
    subtasks: subtasks || [],
  });

  return sendResponse(res, 201, true, 'Task created successfully', task);
});

// @desc    Get all tasks for projects owned by user
// @route   GET /api/tasks
// @access  Private
export const getTasks = asyncHandler(async (req, res) => {
  // Find all projects owned by this user
  const userProjects = await Project.find({ owner: req.user._id });
  const projectIds = userProjects.map(p => p._id);

  // Fetch tasks belonging to these projects
  const tasks = await Task.find({ project: { $in: projectIds } })
    .populate('project', 'title')
    .sort({ createdAt: -1 });

  return sendResponse(res, 200, true, 'Tasks retrieved successfully', tasks);
});

// @desc    Get tasks for a specific project
// @route   GET /api/projects/:projectId/tasks
// @access  Private
export const getTasksByProject = asyncHandler(async (req, res) => {
  const { projectId } = req.params;

  // Check project existence & ownership
  const project = await Project.findById(projectId);
  if (!project) {
    return sendResponse(res, 404, false, 'Project not found');
  }

  if (project.owner.toString() !== req.user._id.toString()) {
    return sendResponse(res, 403, false, 'Not authorized to access tasks for this project');
  }

  const tasks = await Task.find({ project: projectId }).sort({ createdAt: -1 });
  return sendResponse(res, 200, true, 'Project tasks retrieved successfully', tasks);
});

// @desc    Get a single task by ID
// @route   GET /api/tasks/:id
// @access  Private
export const getTaskById = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id).populate('project');

  if (!task) {
    return sendResponse(res, 404, false, 'Task not found');
  }

  // Ensure owner check
  if (task.owner.toString() !== req.user._id.toString()) {
    return sendResponse(res, 403, false, 'Not authorized to access this task');
  }

  return sendResponse(res, 200, true, 'Task retrieved successfully', task);
});

// @desc    Update a task
// @route   PUT /api/tasks/:id
// @access  Private
export const updateTask = asyncHandler(async (req, res) => {
  const { title, description, status, priority, dueDate, subtasks } = req.body;

  let task = await Task.findById(req.params.id);
  if (!task) {
    return sendResponse(res, 404, false, 'Task not found');
  }

  // Ensure task owner matches
  if (task.owner.toString() !== req.user._id.toString()) {
    return sendResponse(res, 403, false, 'Not authorized to update this task');
  }

  task.title = title !== undefined ? title : task.title;
  task.description = description !== undefined ? description : task.description;
  task.status = status !== undefined ? status : task.status;
  task.priority = priority !== undefined ? priority : task.priority;
  task.dueDate = dueDate !== undefined ? dueDate : task.dueDate;
  task.subtasks = subtasks !== undefined ? subtasks : task.subtasks;

  const updatedTask = await task.save();

  return sendResponse(res, 200, true, 'Task updated successfully', updatedTask);
});

// @desc    Delete a task
// @route   DELETE /api/tasks/:id
// @access  Private
export const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) {
    return sendResponse(res, 404, false, 'Task not found');
  }

  // Ensure task owner matches
  if (task.owner.toString() !== req.user._id.toString()) {
    return sendResponse(res, 403, false, 'Not authorized to delete this task');
  }

  await Task.findByIdAndDelete(req.params.id);

  return sendResponse(res, 200, true, 'Task deleted successfully');
});
