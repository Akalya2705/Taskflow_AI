import express from 'express';
import { createProject, getProjects, updateProject, deleteProject } from '../controllers/projectController.js';
import { getTasksByProject } from '../controllers/taskController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateProject } from '../middleware/validationMiddleware.js';

const router = express.Router();

// All project routes require authentication
router.use(protect);

router.route('/')
  .get(getProjects)
  .post(validateProject, createProject);

router.route('/:id')
  .put(validateProject, updateProject)
  .delete(deleteProject);

// Tasks belonging to project
router.route('/:projectId/tasks')
  .get(getTasksByProject);

export default router;

