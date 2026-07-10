import { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { 
  Plus, 
  Search, 
  Calendar, 
  Edit3, 
  Trash2, 
  AlertCircle, 
  CheckSquare, 
  ArrowRight,
  ChevronRight,
  ChevronLeft
} from 'lucide-react';
import api from '../services/api.js';
import TaskModal from '../components/TaskModal.jsx';

const Tasks = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const projectParam = searchParams.get('project') || 'all';

  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Filtering states
  const [selectedProjectId, setSelectedProjectId] = useState(projectParam);
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('create'); // 'create' | 'edit' | 'view'
  const [selectedTask, setSelectedTask] = useState(null);

  // Sync state with URL params
  useEffect(() => {
    setSelectedProjectId(projectParam);
  }, [projectParam]);

  // Fetch projects and tasks
  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const [projRes, taskRes] = await Promise.all([
        api.get('/projects'),
        api.get('/tasks')
      ]);

      if (projRes.success) {
        setProjects(projRes.data);
      }
      if (taskRes.success) {
        setTasks(taskRes.data);
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch tasks data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Show temporary success message
  const triggerSuccess = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  // Handle Project Selector Change
  const handleProjectChange = (e) => {
    const val = e.target.value;
    setSelectedProjectId(val);
    if (val === 'all') {
      searchParams.delete('project');
    } else {
      searchParams.set('project', val);
    }
    setSearchParams(searchParams);
  };

  // Delete Task Handler
  const handleDeleteTask = async (e, taskId) => {
    e.stopPropagation(); // Avoid opening details modal
    if (!window.confirm('Are you sure you want to delete this task?')) return;

    try {
      const res = await api.delete(`/tasks/${taskId}`);
      if (res.success) {
        setTasks(prev => prev.filter(t => t._id !== taskId));
        triggerSuccess('Task deleted successfully!');
      }
    } catch (err) {
      setError(err.message || 'Failed to delete task');
    }
  };

  // Open modals helper
  const openTaskModal = (mode, task = null) => {
    setModalMode(mode);
    setSelectedTask(task);
    setIsModalOpen(true);
  };

  // HTML5 Drag and Drop Handlers
  const handleDragStart = (e, taskId) => {
    e.dataTransfer.setData('text/plain', taskId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDrop = async (e, targetStatus) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('text/plain');
    if (!taskId) return;

    // Optimistic UI Update
    const originalTasks = [...tasks];
    const taskToUpdate = tasks.find(t => t._id === taskId);
    if (!taskToUpdate || taskToUpdate.status === targetStatus) return;

    setTasks(prev => prev.map(t => t._id === taskId ? { ...t, status: targetStatus } : t));

    try {
      const res = await api.put(`/tasks/${taskId}`, { status: targetStatus });
      if (!res.success) {
        // Revert on failure
        setTasks(originalTasks);
        setError('Failed to update task status');
      } else {
        triggerSuccess(`Moved task to "${targetStatus}"`);
      }
    } catch (err) {
      setTasks(originalTasks);
      setError(err.message || 'Failed to sync task status with server');
    }
  };

  // Fallback status updater for mobile buttons
  const moveTaskStatus = async (e, task, direction) => {
    e.stopPropagation();
    const statuses = ['Todo', 'In Progress', 'Done'];
    const currentIndex = statuses.indexOf(task.status);
    let nextIndex = currentIndex + direction;

    if (nextIndex < 0 || nextIndex >= statuses.length) return;
    const targetStatus = statuses[nextIndex];

    const originalTasks = [...tasks];
    setTasks(prev => prev.map(t => t._id === task._id ? { ...t, status: targetStatus } : t));

    try {
      const res = await api.put(`/tasks/${task._id}`, { status: targetStatus });
      if (!res.success) {
        setTasks(originalTasks);
        setError('Failed to update task status');
      } else {
        triggerSuccess(`Moved task to "${targetStatus}"`);
      }
    } catch (err) {
      setTasks(originalTasks);
      setError(err.message || 'Failed to update task status');
    }
  };

  // Filter Tasks locally for high performance
  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      // Project match
      const projectMatches = selectedProjectId === 'all' || 
        task.project?._id === selectedProjectId || 
        task.project === selectedProjectId;

      // Title Search Match
      const searchMatches = task.title.toLowerCase().includes(searchQuery.toLowerCase());

      // Priority Match
      const priorityMatches = priorityFilter === 'all' || task.priority === priorityFilter;

      // Status Match (for filters bar, distinct from column separation)
      const statusMatches = statusFilter === 'all' || task.status === statusFilter;

      return projectMatches && searchMatches && priorityMatches && statusMatches;
    });
  }, [tasks, selectedProjectId, searchQuery, priorityFilter, statusFilter]);

  // Separate tasks into columns
  const columns = useMemo(() => {
    return {
      'Todo': filteredTasks.filter(t => t.status === 'Todo'),
      'In Progress': filteredTasks.filter(t => t.status === 'In Progress'),
      'Done': filteredTasks.filter(t => t.status === 'Done')
    };
  }, [filteredTasks]);

  const getPriorityStyle = (p) => {
    switch (p) {
      case 'High': return 'bg-red-950/40 text-red-400 border border-red-900/30';
      case 'Medium': return 'bg-amber-950/40 text-amber-400 border border-amber-900/30';
      case 'Low': return 'bg-emerald-950/40 text-emerald-400 border border-emerald-900/30';
      default: return 'bg-gray-800 text-gray-400';
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn relative">
      {/* Toast Notification */}
      {successMsg && (
        <div className="fixed bottom-6 right-6 z-50 p-4 bg-emerald-950/80 border border-emerald-950/50 backdrop-blur-md rounded-xl text-emerald-200 text-sm flex items-center space-x-2.5 shadow-2xl animate-slideIn">
          <CheckSquare className="w-5 h-5 flex-shrink-0 text-emerald-400" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Messages */}
      {error && (
        <div className="p-4 bg-red-950/40 border border-red-900/50 rounded-xl text-red-200 text-sm flex items-start space-x-2.5">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-400 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Toolbar & Filters */}
      <div className="bg-[#111827]/60 border border-[#1f2937] p-5 sm:p-6 rounded-2xl space-y-4 backdrop-blur-xl">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">Tasks Workspace</h1>
            <p className="text-gray-400 text-xs sm:text-sm mt-0.5">Manage, drag, and drop tasks to organize your sprint.</p>
          </div>
          <button
            onClick={() => openTaskModal('create')}
            disabled={projects.length === 0}
            className="flex items-center justify-center space-x-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:hover:bg-indigo-600 text-white font-semibold px-4.5 py-2.5 rounded-xl transition shadow-lg shadow-indigo-600/10 cursor-pointer text-sm"
          >
            <Plus size={16} />
            <span>Create Task</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
          {/* Project selector */}
          <div>
            <label className="block text-[11px] uppercase tracking-wider font-semibold text-gray-500 mb-1">Select Project</label>
            <select
              value={selectedProjectId}
              onChange={handleProjectChange}
              className="w-full px-3 py-2 bg-[#1f2937]/50 border border-[#374151] rounded-xl text-white text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
            >
              <option value="all">All Projects</option>
              {projects.map(p => (
                <option key={p._id} value={p._id}>{p.title}</option>
              ))}
            </select>
          </div>

          {/* Search bar */}
          <div className="relative">
            <label className="block text-[11px] uppercase tracking-wider font-semibold text-gray-500 mb-1">Search Tasks</label>
            <div className="relative">
              <input
                type="text"
                placeholder="Search by title..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-[#1f2937]/50 border border-[#374151] rounded-xl text-white text-xs placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
              <Search className="absolute left-3 top-2.5 text-gray-500 w-3.5 h-3.5" />
            </div>
          </div>

          {/* Priority filter */}
          <div>
            <label className="block text-[11px] uppercase tracking-wider font-semibold text-gray-500 mb-1">Priority</label>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="w-full px-3 py-2 bg-[#1f2937]/50 border border-[#374151] rounded-xl text-white text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
            >
              <option value="all">All Priorities</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>

          {/* Status filter */}
          <div>
            <label className="block text-[11px] uppercase tracking-wider font-semibold text-gray-500 mb-1">Column Status</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 bg-[#1f2937]/50 border border-[#374151] rounded-xl text-white text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
            >
              <option value="all">All Statuses</option>
              <option value="Todo">Todo</option>
              <option value="In Progress">In Progress</option>
              <option value="Done">Done</option>
            </select>
          </div>
        </div>
      </div>

      {/* Kanban Board Layout */}
      {loading ? (
        <div className="py-20 flex justify-center">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-indigo-500"></div>
        </div>
      ) : projects.length === 0 ? (
        <div className="bg-[#111827]/30 border border-dashed border-[#1f2937] rounded-2xl py-16 px-4 text-center">
          <CheckSquare className="w-12 h-12 text-gray-500 mx-auto mb-4" />
          <h3 className="text-white font-bold text-lg">Create a project first</h3>
          <p className="text-gray-400 mt-1 max-w-sm mx-auto text-sm">
            You must have at least one active project space before you can manage and build tasks.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {Object.entries(columns).map(([colStatus, colTasks]) => (
            <div 
              key={colStatus} 
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => handleDrop(e, colStatus)}
              className="bg-[#111827]/40 border border-[#1f2937] rounded-2xl p-4.5 flex flex-col min-h-[500px]"
            >
              {/* Column Header */}
              <div className="flex items-center justify-between mb-4 border-b border-[#1f2937] pb-3">
                <div className="flex items-center space-x-2">
                  <span className={`w-2 h-2 rounded-full ${
                    colStatus === 'Todo' ? 'bg-gray-400' :
                    colStatus === 'In Progress' ? 'bg-blue-400' : 'bg-emerald-400'
                  }`}></span>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">{colStatus}</h3>
                </div>
                <span className="bg-[#1f2937] text-[#f3f4f6] text-[11px] font-bold px-2 py-0.5 rounded-full">
                  {colTasks.length}
                </span>
              </div>

              {/* Task Cards Stack */}
              <div className="space-y-3.5 flex-1 overflow-y-auto">
                {colTasks.length === 0 ? (
                  <div className="py-12 text-center text-xs text-gray-500 border border-dashed border-[#1f2937]/50 rounded-xl bg-[#0b0f19]/25">
                    Drag tasks here
                  </div>
                ) : (
                  colTasks.map(task => (
                    <div
                      key={task._id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, task._id)}
                      onClick={() => openTaskModal('view', task)}
                      className="bg-[#111827]/90 border border-[#1f2937] hover:border-indigo-500/50 p-4.5 rounded-xl transition-all duration-200 cursor-pointer shadow-md group relative hover:-translate-y-[2px]"
                    >
                      {/* Project Tag & Overdue Alert */}
                      {(() => {
                        const isOverdue = task.status !== 'Done' && task.dueDate && new Date(task.dueDate) < new Date().setHours(0,0,0,0);
                        const totalSubtasks = task.subtasks?.length || 0;
                        const completedSubtasks = task.subtasks?.filter(s => s.isCompleted).length || 0;

                        return (
                          <>
                            <div className="flex flex-wrap gap-1.5 mb-2">
                              <span className="text-[10px] bg-indigo-950/50 text-indigo-300 px-2 py-0.5 rounded border border-indigo-900/30 font-semibold inline-block">
                                {projects.find(p => p._id === (task.project?._id || task.project))?.title || 'Task'}
                              </span>
                              {isOverdue && (
                                <span className="text-[10px] bg-red-950/40 text-red-400 px-2 py-0.5 rounded border border-red-900/30 font-bold inline-block animate-pulse">
                                  Overdue
                                </span>
                              )}
                            </div>

                            {/* Task Title */}
                            <h4 className="text-white font-bold text-sm tracking-tight line-clamp-2 leading-snug">
                              {task.title}
                            </h4>

                            {/* Subtasks Progress Bar */}
                            {totalSubtasks > 0 && (
                              <div className="mt-2.5 flex items-center space-x-2 text-[10px] text-gray-400 bg-gray-900/30 p-1.5 rounded-lg border border-gray-800/30">
                                <CheckSquare size={11} className={completedSubtasks === totalSubtasks ? "text-emerald-400" : "text-gray-400"} />
                                <span className="font-semibold">{completedSubtasks}/{totalSubtasks} Subtasks</span>
                                <div className="flex-1 bg-[#1f2937] h-1 rounded-full overflow-hidden">
                                  <div 
                                    className={`h-full rounded-full ${completedSubtasks === totalSubtasks ? 'bg-emerald-500' : 'bg-indigo-500'}`}
                                    style={{ width: `${(completedSubtasks / totalSubtasks) * 100}%` }}
                                  ></div>
                                </div>
                              </div>
                            )}
                          </>
                        );
                      })()}

                      {/* Due Date & Priority row */}
                      <div className="flex items-center justify-between mt-4">
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${getPriorityStyle(task.priority)}`}>
                          {task.priority}
                        </span>

                        {task.dueDate && (
                          <div className="flex items-center space-x-1.5 text-[10px] text-gray-500">
                            <Calendar size={11} />
                            <span>{new Date(task.dueDate).toLocaleDateString(undefined, {month: 'short', day: 'numeric'})}</span>
                          </div>
                        )}
                      </div>

                      {/* Hover Controls (Desktop) & Fallback Arrow Controls (Mobile) */}
                      <div className="flex items-center justify-between border-t border-[#1f2937] mt-3.5 pt-2.5">
                        {/* Mobile Status Buttons */}
                        <div className="flex items-center space-x-1">
                          <button
                            onClick={(e) => moveTaskStatus(e, task, -1)}
                            disabled={task.status === 'Todo'}
                            className="p-1 text-gray-500 hover:text-white disabled:opacity-30 rounded hover:bg-gray-800 transition cursor-pointer"
                            title="Move Back"
                          >
                            <ChevronLeft size={14} />
                          </button>
                          <span className="text-[10px] text-gray-500 block lg:hidden">Shift Status</span>
                          <button
                            onClick={(e) => moveTaskStatus(e, task, 1)}
                            disabled={task.status === 'Done'}
                            className="p-1 text-gray-500 hover:text-white disabled:opacity-30 rounded hover:bg-gray-800 transition cursor-pointer"
                            title="Move Forward"
                          >
                            <ChevronRight size={14} />
                          </button>
                        </div>

                        {/* Edit & Delete Action Buttons */}
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              openTaskModal('edit', task);
                            }}
                            className="p-1 text-gray-400 hover:text-white rounded hover:bg-gray-800 transition cursor-pointer"
                            title="Edit Task"
                          >
                            <Edit3 size={13} />
                          </button>
                          <button
                            onClick={(e) => handleDeleteTask(e, task._id)}
                            className="p-1 text-gray-400 hover:text-red-400 rounded hover:bg-red-950/20 transition cursor-pointer"
                            title="Delete Task"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Task Creation / Details Dialog */}
      <TaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        mode={modalMode}
        task={selectedTask}
        projects={projects}
        defaultProjectId={selectedProjectId !== 'all' ? selectedProjectId : ''}
        onSave={(msg) => {
          fetchData();
          triggerSuccess(msg);
        }}
      />
    </div>
  );
};

export default Tasks;
