import { useState, useEffect } from 'react';
import useAuth from '../hooks/useAuth.js';
import api from '../services/api.js';
import { 
  Plus, 
  Edit3, 
  Trash2, 
  Folder, 
  Calendar, 
  AlertCircle, 
  X, 
  LayoutDashboard,
  CheckCircle2
} from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('create'); // 'create' | 'edit' | 'view'
  const [selectedProject, setSelectedProject] = useState(null);
  const [formData, setFormData] = useState({ title: '', description: '' });
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  // Fetch all projects
  const fetchProjects = async () => {
    setLoading(true);
    try {
      const res = await api.get('/projects');
      if (res.success) {
        setProjects(res.data);
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch projects');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  // Show temporary success message
  const triggerSuccess = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  // Open modal helper
  const openModal = (mode, project = null) => {
    setModalMode(mode);
    setFormError('');
    if (project) {
      setSelectedProject(project);
      setFormData({ title: project.title, description: project.description });
    } else {
      setSelectedProject(null);
      setFormData({ title: '', description: '' });
    }
    setIsModalOpen(true);
  };

  // Close modal
  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedProject(null);
    setFormData({ title: '', description: '' });
  };

  // Handle Form Input Changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Handle Create or Update Submit
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!formData.title.trim()) {
      setFormError('Project title is required');
      return;
    }
    
    setSaving(true);
    try {
      if (modalMode === 'create') {
        const res = await api.post('/projects', formData);
        if (res.success) {
          setProjects([res.data, ...projects]);
          triggerSuccess('Project created successfully!');
          closeModal();
        }
      } else if (modalMode === 'edit') {
        const res = await api.put(`/projects/${selectedProject._id}`, formData);
        if (res.success) {
          setProjects(projects.map(p => p._id === selectedProject._id ? res.data : p));
          triggerSuccess('Project updated successfully!');
          closeModal();
        }
      }
    } catch (err) {
      setFormError(err.message || 'Operation failed');
    } finally {
      setSaving(false);
    }
  };

  // Handle Delete Project
  const handleDeleteProject = async (projectId) => {
    if (!window.confirm('Are you sure you want to delete this project?')) return;
    try {
      const res = await api.delete(`/projects/${projectId}`);
      if (res.success) {
        setProjects(projects.filter(p => p._id !== projectId));
        triggerSuccess('Project deleted successfully!');
      }
    } catch (err) {
      setError(err.message || 'Failed to delete project');
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn relative">
      {/* Messages */}
      {error && (
        <div className="p-4 bg-red-950/40 border border-red-900/50 rounded-xl text-red-200 text-sm flex items-start space-x-2.5">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-400 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="fixed bottom-6 right-6 z-50 p-4 bg-emerald-950/80 border border-emerald-950/50 backdrop-blur-md rounded-xl text-emerald-200 text-sm flex items-center space-x-2.5 shadow-2xl animate-slideIn">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0 text-emerald-400" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Welcome & Stats Banner */}
      <div className="bg-[#111827]/60 border border-[#1f2937] rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center md:justify-between gap-6 relative overflow-hidden backdrop-blur-xl">
        <div className="absolute top-[-20%] right-[-10%] w-[30%] h-[150%] bg-indigo-500/5 rounded-full blur-[80px] pointer-events-none"></div>
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Welcome back, {user?.name}!
          </h1>
          <p className="text-gray-400 mt-1.5 text-sm sm:text-base">
            Here's an overview of your projects and task spaces.
          </p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="bg-indigo-950/40 border border-indigo-900/50 px-6 py-4 rounded-xl text-center min-w-[120px]">
            <span className="block text-xs font-semibold uppercase tracking-wider text-gray-400">Total Projects</span>
            <span className="text-3xl font-black text-indigo-400 mt-1 block">{projects.length}</span>
          </div>
          <button
            onClick={() => openModal('create')}
            className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-5 py-3 rounded-xl transition-all duration-200 shadow-lg shadow-indigo-600/20 hover:shadow-indigo-600/30 cursor-pointer text-sm sm:text-base"
          >
            <Plus size={18} />
            <span>Create Project</span>
          </button>
        </div>
      </div>

      {/* Projects List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white flex items-center space-x-2">
            <LayoutDashboard className="text-indigo-400 w-5 h-5" />
            <span>Recent Projects</span>
          </h2>
        </div>

        {loading ? (
          <div className="py-20 flex justify-center">
            <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-indigo-500"></div>
          </div>
        ) : projects.length === 0 ? (
          <div className="bg-[#111827]/30 border border-dashed border-[#1f2937] rounded-2xl py-16 px-4 text-center">
            <div className="bg-gray-900 w-14 h-14 rounded-2xl flex items-center justify-center mx-auto text-gray-500 mb-4">
              <Folder size={24} />
            </div>
            <h3 className="text-white font-bold text-lg">No projects yet</h3>
            <p className="text-gray-400 mt-1 max-w-sm mx-auto text-sm">
              Get started by creating your very first project space to manage tasks efficiently.
            </p>
            <button
              onClick={() => openModal('create')}
              className="mt-5 inline-flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-500 text-white font-medium px-4 py-2 rounded-xl text-sm transition-all cursor-pointer"
            >
              <Plus size={16} />
              <span>Create Project</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project) => (
              <div 
                key={project._id}
                className="bg-[#111827]/60 border border-[#1f2937] hover:border-indigo-500/50 rounded-2xl p-6 transition-all duration-300 flex flex-col justify-between group shadow-lg"
              >
                <div>
                  <div className="flex justify-between items-start mb-4">
                    <span className="bg-indigo-950/50 text-indigo-300 text-xs px-2.5 py-1 rounded-full font-medium border border-indigo-900/30">
                      Active
                    </span>
                    {/* Hover Actions */}
                    <div className="flex items-center space-x-1 opacity-80 md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-200">
                      <button
                        onClick={() => openModal('edit', project)}
                        className="p-1.5 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition"
                        title="Edit Project"
                      >
                        <Edit3 size={15} />
                      </button>
                      <button
                        onClick={() => handleDeleteProject(project._id)}
                        className="p-1.5 text-gray-400 hover:text-red-400 hover:bg-red-950/20 rounded-lg transition"
                        title="Delete Project"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                  <h3 
                    onClick={() => openModal('view', project)}
                    className="text-white font-bold text-lg hover:text-indigo-400 transition cursor-pointer line-clamp-1"
                  >
                    {project.title}
                  </h3>
                  <p className="text-gray-400 mt-2 text-sm line-clamp-3 min-h-[60px]">
                    {project.description || 'No description provided.'}
                  </p>
                </div>

                <div className="border-t border-[#1f2937] mt-6 pt-4 flex items-center text-xs text-gray-500 space-x-2">
                  <Calendar size={14} />
                  <span>Created {new Date(project.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* CRUD Modal Dialog */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
          <div className="bg-[#111827] border border-[#1f2937] w-full max-w-lg rounded-2xl overflow-hidden shadow-2xl relative">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-[#1f2937] flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">
                {modalMode === 'create' && 'New Project'}
                {modalMode === 'edit' && 'Edit Project'}
                {modalMode === 'view' && 'Project Details'}
              </h3>
              <button 
                onClick={closeModal}
                className="text-gray-400 hover:text-white p-1 rounded-lg hover:bg-gray-800 transition"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Content */}
            {modalMode === 'view' ? (
              <div className="p-6 space-y-4">
                <div>
                  <span className="text-xs uppercase tracking-wider font-semibold text-gray-500">Project Title</span>
                  <h4 className="text-white text-xl font-bold mt-1">{selectedProject?.title}</h4>
                </div>
                <div>
                  <span className="text-xs uppercase tracking-wider font-semibold text-gray-500">Description</span>
                  <p className="text-gray-300 mt-1 whitespace-pre-wrap text-sm leading-relaxed">
                    {selectedProject?.description || 'No description provided.'}
                  </p>
                </div>
                <div className="flex justify-end pt-4 border-t border-[#1f2937]">
                  <button
                    onClick={closeModal}
                    className="bg-gray-800 hover:bg-gray-700 text-white px-5 py-2 rounded-xl text-sm font-semibold transition"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleFormSubmit} className="p-6 space-y-6">
                {formError && (
                  <div className="p-3 bg-red-950/40 border border-red-900/50 rounded-xl text-red-200 text-xs flex items-center space-x-2">
                    <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-400" />
                    <span>{formError}</span>
                  </div>
                )}

                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold text-gray-400 mb-2">
                    Project Title
                  </label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    placeholder="E.g. Portfolio Website"
                    className="w-full px-4 py-3 bg-[#1f2937]/50 border border-[#374151] rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold text-gray-400 mb-2">
                    Description
                  </label>
                  <textarea
                    name="description"
                    rows={4}
                    value={formData.description}
                    onChange={handleInputChange}
                    placeholder="Brief details about the project goals..."
                    className="w-full px-4 py-3 bg-[#1f2937]/50 border border-[#374151] rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  />
                </div>

                <div className="flex justify-end space-x-3 pt-4 border-t border-[#1f2937]">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="bg-gray-800 hover:bg-gray-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-700/50 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition flex items-center space-x-1.5 cursor-pointer"
                  >
                    {saving ? (
                      <span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></span>
                    ) : (
                      <span>Save Project</span>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
