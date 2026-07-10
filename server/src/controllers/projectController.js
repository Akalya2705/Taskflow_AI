import Project from '../models/Project.js';
import Task from '../models/Task.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendResponse } from '../utils/apiResponse.js';

// @desc    Create a new project
// @route   POST /api/projects
// @access  Private
export const createProject = asyncHandler(async (req, res) => {
  const { title, description } = req.body;

  const project = await Project.create({
    title,
    description,
    owner: req.user._id,
  });

  return sendResponse(res, 201, true, 'Project created successfully', project);
});

// @desc    Get all projects for the logged-in user
// @route   GET /api/projects
// @access  Private
export const getProjects = asyncHandler(async (req, res) => {
  const projects = await Project.find({ owner: req.user._id }).sort({ createdAt: -1 });
  return sendResponse(res, 200, true, 'Projects retrieved successfully', projects);
});

// @desc    Update a project
// @route   PUT /api/projects/:id
// @access  Private
export const updateProject = asyncHandler(async (req, res) => {
  const { title, description } = req.body;

  let project = await Project.findById(req.params.id);

  if (!project) {
    return sendResponse(res, 404, false, 'Project not found');
  }

  // Ensure user owns the project
  if (project.owner.toString() !== req.user._id.toString()) {
    return sendResponse(res, 403, false, 'Not authorized to update this project');
  }

  project.title = title || project.title;
  project.description = description !== undefined ? description : project.description;

  const updatedProject = await project.save();

  return sendResponse(res, 200, true, 'Project updated successfully', updatedProject);
});

// @desc    Delete a project
// @route   DELETE /api/projects/:id
// @access  Private
export const deleteProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);

  if (!project) {
    return sendResponse(res, 404, false, 'Project not found');
  }

  // Ensure user owns the project
  if (project.owner.toString() !== req.user._id.toString()) {
    return sendResponse(res, 403, false, 'Not authorized to delete this project');
  }

  // Delete all tasks in the project
  await Task.deleteMany({ project: req.params.id });

  await Project.findByIdAndDelete(req.params.id);

  return sendResponse(res, 200, true, 'Project deleted successfully');
});
