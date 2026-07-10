import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { X, Calendar, AlertTriangle, Trash2, Plus, CheckSquare, Square } from 'lucide-react';
import api from '../services/api.js';

const TaskModal = ({ 
  isOpen, 
  onClose, 
  mode, // 'create' | 'edit' | 'view'
  task = null, 
  projects = [], 
  defaultProjectId = '',
  onSave 
}) => {
  const [subtasksList, setSubtasksList] = useState([]);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');

  const { 
    register, 
    handleSubmit, 
    reset, 
    formState: { errors, isSubmitting } 
  } = useForm({
    defaultValues: {
      title: '',
      description: '',
      status: 'Todo',
      priority: 'Medium',
      dueDate: '',
      projectId: ''
    }
  });

  // Load task or defaults into form when modal opens or mode changes
  useEffect(() => {
    if (isOpen) {
      setNewSubtaskTitle('');
      if (mode === 'create') {
        reset({
          title: '',
          description: '',
          status: 'Todo',
          priority: 'Medium',
          dueDate: '',
          projectId: defaultProjectId || (projects.length > 0 ? projects[0]._id : '')
        });
        setSubtasksList([]);
      } else if (task) {
        reset({
          title: task.title || '',
          description: task.description || '',
          status: task.status || 'Todo',
          priority: task.priority || 'Medium',
          dueDate: task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '',
          projectId: task.project?._id || task.project || ''
        });
        setSubtasksList(task.subtasks || []);
      }
    }
  }, [isOpen, mode, task, defaultProjectId, projects, reset]);

  if (!isOpen) return null;

  // Form submit for create/edit
  const onSubmit = async (data) => {
    const payload = {
      ...data,
      subtasks: subtasksList
    };

    try {
      if (mode === 'create') {
        const res = await api.post('/tasks', payload);
        if (res.success) {
          onSave('Task created successfully!');
          onClose();
        }
      } else if (mode === 'edit' && task) {
        const res = await api.put(`/tasks/${task._id}`, payload);
        if (res.success) {
          onSave('Task updated successfully!');
          onClose();
        }
      }
    } catch (err) {
      alert(err.message || 'An error occurred while saving the task.');
    }
  };

  // Add subtask helper (local state only before submission)
  const handleAddSubtask = (e) => {
    e.preventDefault();
    if (!newSubtaskTitle.trim()) return;
    setSubtasksList([...subtasksList, { title: newSubtaskTitle.trim(), isCompleted: false }]);
    setNewSubtaskTitle('');
  };

  // Toggle subtask check (local state only before submission)
  const handleToggleSubtask = (index) => {
    const updated = [...subtasksList];
    updated[index].isCompleted = !updated[index].isCompleted;
    setSubtasksList(updated);
  };

  // Delete subtask helper (local state only before submission)
  const handleDeleteSubtask = (index) => {
    setSubtasksList(subtasksList.filter((_, i) => i !== index));
  };

  // Instant subtask check toggle in View Details mode
  const handleViewModeToggleSubtask = async (subtaskId) => {
    if (!task) return;
    const originalSubtasks = [...subtasksList];
    const updatedSubtasks = subtasksList.map(sub => 
      sub._id === subtaskId ? { ...sub, isCompleted: !sub.isCompleted } : sub
    );

    // Optimistic UI state update
    setSubtasksList(updatedSubtasks);

    try {
      const res = await api.put(`/tasks/${task._id}`, { subtasks: updatedSubtasks });
      if (res.success) {
        onSave('Subtask status updated!');
      } else {
        setSubtasksList(originalSubtasks);
      }
    } catch (err) {
      console.error(err);
      setSubtasksList(originalSubtasks);
      alert('Failed to update subtask checkmark status on backend.');
    }
  };

  const getPriorityBadge = (p) => {
    switch (p) {
      case 'High': return 'bg-red-950/40 text-red-400 border border-red-900/30';
      case 'Medium': return 'bg-amber-950/40 text-amber-400 border border-amber-900/30';
      case 'Low': return 'bg-emerald-950/40 text-emerald-400 border border-emerald-900/30';
      default: return 'bg-gray-800 text-gray-400';
    }
  };

  const getStatusBadge = (s) => {
    switch (s) {
      case 'Done': return 'bg-emerald-950/40 text-emerald-300 border border-emerald-900/30';
      case 'In Progress': return 'bg-blue-950/40 text-blue-300 border border-blue-900/30';
      case 'Todo': return 'bg-gray-950/40 text-gray-300 border border-gray-900/30';
      default: return 'bg-gray-800 text-gray-400';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn">
      <div className="bg-[#111827] border border-[#1f2937] w-full max-w-lg rounded-2xl overflow-hidden shadow-2xl relative">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#1f2937] flex items-center justify-between">
          <h3 className="text-lg font-bold text-white">
            {mode === 'create' && 'Create Task'}
            {mode === 'edit' && 'Edit Task'}
            {mode === 'view' && 'Task Details'}
          </h3>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-white p-1 rounded-lg hover:bg-gray-800 transition cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        {/* View Mode */}
        {mode === 'view' ? (
          <div className="p-6 space-y-4">
            <div>
              <span className="text-[10px] uppercase tracking-wider font-bold text-gray-500 block">Task Title</span>
              <h4 className="text-white text-lg font-bold mt-1 leading-snug">{task?.title}</h4>
            </div>

            <div>
              <span className="text-[10px] uppercase tracking-wider font-bold text-gray-500 block mb-1">Associated Project</span>
              <span className="text-xs bg-indigo-950/40 border border-indigo-900/30 text-indigo-300 px-3 py-1 rounded-lg inline-block font-semibold">
                {projects.find(p => p._id === (task?.project?._id || task?.project))?.title || 'Unknown Project'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="text-[10px] uppercase tracking-wider font-bold text-gray-500 block mb-1">Status</span>
                <span className={`text-xs px-2.5 py-1 rounded-full font-semibold inline-block ${getStatusBadge(task?.status)}`}>
                  {task?.status}
                </span>
              </div>
              <div>
                <span className="text-[10px] uppercase tracking-wider font-bold text-gray-500 block mb-1">Priority</span>
                <span className={`text-xs px-2.5 py-1 rounded-full font-semibold inline-block ${getPriorityBadge(task?.priority)}`}>
                  {task?.priority}
                </span>
              </div>
            </div>

            <div>
              <span className="text-[10px] uppercase tracking-wider font-bold text-gray-500 block">Due Date</span>
              <div className="flex items-center space-x-2 text-gray-300 text-xs mt-1">
                <Calendar size={14} className="text-gray-500" />
                <span>{task?.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No due date set'}</span>
              </div>
            </div>

            <div>
              <span className="text-[10px] uppercase tracking-wider font-bold text-gray-500 block">Description</span>
              <p className="text-gray-300 mt-1 whitespace-pre-wrap text-sm leading-relaxed max-h-[100px] overflow-y-auto bg-gray-900/10 p-2.5 rounded-lg border border-gray-800/30">
                {task?.description || 'No description provided for this task.'}
              </p>
            </div>

            {/* Subtasks View List */}
            <div className="border-t border-[#1f2937] pt-4">
              <span className="text-[10px] uppercase tracking-wider font-bold text-gray-500 block mb-2">
                Subtasks Checklist ({subtasksList.filter(s => s.isCompleted).length}/{subtasksList.length})
              </span>
              {subtasksList.length === 0 ? (
                <p className="text-gray-500 text-xs italic">No subtasks created for this task.</p>
              ) : (
                <div className="space-y-2 max-h-[150px] overflow-y-auto pr-1">
                  {subtasksList.map((sub) => (
                    <div 
                      key={sub._id}
                      onClick={() => handleViewModeToggleSubtask(sub._id)}
                      className="flex items-center space-x-3 p-2 bg-gray-900/20 border border-gray-800/40 rounded-xl cursor-pointer hover:bg-gray-800/30 transition-all"
                    >
                      {sub.isCompleted ? (
                        <CheckSquare size={16} className="text-emerald-400" />
                      ) : (
                        <Square size={16} className="text-gray-500" />
                      )}
                      <span className={`text-xs ${sub.isCompleted ? 'text-gray-500 line-through' : 'text-gray-300'}`}>
                        {sub.title}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-end pt-4 border-t border-[#1f2937]">
              <button
                onClick={onClose}
                className="bg-gray-800 hover:bg-gray-700 text-white px-5 py-2 rounded-xl text-sm font-semibold transition cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        ) : (
          /* Create / Edit Form */
          <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
            
            {/* Title */}
            <div>
              <label className="block text-[10px] uppercase tracking-wider font-bold text-gray-400 mb-1.5">
                Task Title *
              </label>
              <input
                type="text"
                placeholder="E.g. Code auth forms"
                {...register('title', { required: 'Task title is required' })}
                className="w-full px-4 py-2.5 bg-[#1f2937]/50 border border-[#374151] rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-sm"
              />
              {errors.title && (
                <p className="text-red-400 text-xs mt-1 flex items-center gap-1">
                  <AlertTriangle size={12} /> {errors.title.message}
                </p>
              )}
            </div>

            {/* Description */}
            <div>
              <label className="block text-[10px] uppercase tracking-wider font-bold text-gray-400 mb-1.5">
                Description
              </label>
              <textarea
                placeholder="Details of the work required..."
                rows={2}
                {...register('description')}
                className="w-full px-4 py-2.5 bg-[#1f2937]/50 border border-[#374151] rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-sm resize-none"
              />
            </div>

            {/* Project Selection */}
            <div>
              <label className="block text-[10px] uppercase tracking-wider font-bold text-gray-400 mb-1.5">
                Assign to Project *
              </label>
              <select
                disabled={mode === 'edit'}
                {...register('projectId', { required: 'Assigning a project is required' })}
                className="w-full px-4 py-2.5 bg-[#1f2937] border border-[#374151] rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-sm disabled:opacity-50 cursor-pointer"
              >
                {projects.map(proj => (
                  <option key={proj._id} value={proj._id} className="bg-[#111827]">
                    {proj.title}
                  </option>
                ))}
              </select>
              {errors.projectId && (
                <p className="text-red-400 text-xs mt-1 flex items-center gap-1">
                  <AlertTriangle size={12} /> {errors.projectId.message}
                </p>
              )}
            </div>

            {/* Status & Priority Row */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] uppercase tracking-wider font-bold text-gray-400 mb-1.5">
                  Status
                </label>
                <select
                  {...register('status')}
                  className="w-full px-4 py-2.5 bg-[#1f2937] border border-[#374151] rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-sm cursor-pointer"
                >
                  <option value="Todo" className="bg-[#111827]">Todo</option>
                  <option value="In Progress" className="bg-[#111827]">In Progress</option>
                  <option value="Done" className="bg-[#111827]">Done</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-wider font-bold text-gray-400 mb-1.5">
                  Priority
                </label>
                <select
                  {...register('priority')}
                  className="w-full px-4 py-2.5 bg-[#1f2937] border border-[#374151] rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-sm cursor-pointer"
                >
                  <option value="Low" className="bg-[#111827]">Low</option>
                  <option value="Medium" className="bg-[#111827]">Medium</option>
                  <option value="High" className="bg-[#111827]">High</option>
                </select>
              </div>
            </div>

            {/* Due Date & Subtasks Add Input */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] uppercase tracking-wider font-bold text-gray-400 mb-1.5">
                  Due Date
                </label>
                <input
                  type="date"
                  {...register('dueDate')}
                  className="w-full px-4 py-2.5 bg-[#1f2937]/50 border border-[#374151] rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-xs cursor-pointer"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-wider font-bold text-gray-400 mb-1.5">
                  Add Subtask
                </label>
                <div className="flex space-x-2">
                  <input
                    type="text"
                    placeholder="Subtask title..."
                    value={newSubtaskTitle}
                    onChange={(e) => setNewSubtaskTitle(e.target.value)}
                    className="flex-1 px-3 py-2.5 bg-[#1f2937]/50 border border-[#374151] rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs"
                  />
                  <button
                    onClick={handleAddSubtask}
                    className="bg-indigo-600 hover:bg-indigo-500 p-2.5 rounded-xl text-white transition flex-shrink-0 cursor-pointer"
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </div>
            </div>

            {/* Subtasks list in Form */}
            {subtasksList.length > 0 && (
              <div className="space-y-2 border-t border-[#1f2937] pt-3 mt-2">
                <span className="block text-[10px] uppercase tracking-wider font-bold text-gray-400">Subtask Items</span>
                <div className="space-y-1.5 max-h-[120px] overflow-y-auto pr-1">
                  {subtasksList.map((sub, idx) => (
                    <div 
                      key={idx}
                      className="flex items-center justify-between p-2 bg-gray-900/30 border border-gray-800/40 rounded-xl"
                    >
                      <div 
                        onClick={() => handleToggleSubtask(idx)}
                        className="flex items-center space-x-2.5 cursor-pointer flex-1"
                      >
                        {sub.isCompleted ? (
                          <CheckSquare size={14} className="text-emerald-400" />
                        ) : (
                          <Square size={14} className="text-gray-500" />
                        )}
                        <span className={`text-xs ${sub.isCompleted ? 'text-gray-500 line-through' : 'text-gray-300'}`}>
                          {sub.title}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteSubtask(idx)}
                        className="p-1 text-gray-500 hover:text-red-400 transition cursor-pointer"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex justify-end space-x-3 pt-4 border-t border-[#1f2937]">
              <button
                type="button"
                onClick={onClose}
                className="bg-gray-800 hover:bg-gray-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-700/50 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition flex items-center space-x-1.5 cursor-pointer"
              >
                {isSubmitting ? (
                  <span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></span>
                ) : (
                  <span>Save Task</span>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default TaskModal;
