import React, { useState } from 'react';
import { Priority, ProjectTask, PromptsConfig } from '../types';
import { generateProjectTasks } from '../services/geminiService';

interface ProjectsViewProps {
    projects: Priority[];
    setProjects: (projects: Priority[]) => void;
    prompts: PromptsConfig;
}

export const ProjectsView: React.FC<ProjectsViewProps> = ({ projects, setProjects, prompts }) => {
  const [expandedProjectId, setExpandedProjectId] = useState<string | null>(null);
  
  // New Project State
  const [isCreating, setIsCreating] = useState(false);
  const [newProjectData, setNewProjectData] = useState({ title: '', context: '' });

  // Task Generation Modal State
  const [surveyProject, setSurveyProject] = useState<Priority | null>(null);
  const [surveyData, setSurveyData] = useState({ category: 'Personal growth', purpose: '', successCriteria: '', dueDate: '', blockers: '' });
  const [isGeneratingTasks, setIsGeneratingTasks] = useState(false);

  // Task Editor Modal State
  const [editingTasksProject, setEditingTasksProject] = useState<Priority | null>(null);
  const [editedTasks, setEditedTasks] = useState<ProjectTask[]>([]);

  // Helpers
  const addProject = () => {
      if (!newProjectData.title.trim()) return;
      const newProj: Priority = {
          id: Date.now().toString(),
          title: newProjectData.title,
          context: newProjectData.context,
          completed: false,
          projectDetails: { status: 'NOT_STARTED', progress: 0, goalDate: 'TBD', tasks: [], links: [] }
      };
      setProjects([...projects, newProj]);
      setIsCreating(false);
      setNewProjectData({ title: '', context: '' });
  };

  const handleProjectClick = (project: Priority) => {
      if (project.projectDetails.tasks.length === 0) {
          setSurveyProject(project);
      } else {
          setExpandedProjectId(expandedProjectId === project.id ? null : project.id);
      }
  };

  const submitSurvey = async () => {
      if (!surveyProject) return;
      setIsGeneratingTasks(true);
      const tasks = await generateProjectTasks(
          { 
              title: surveyProject.title, 
              ...surveyData 
          }, 
          prompts.projectBreakdown
      );
      
      const updatedProject = {
          ...surveyProject,
          category: surveyData.category,
          projectDetails: { ...surveyProject.projectDetails, tasks, goalDate: surveyData.dueDate }
      };
      
      // Update locally and open editor
      setIsGeneratingTasks(false);
      setSurveyProject(null);
      setEditingTasksProject(updatedProject);
      setEditedTasks(tasks);
  };

  const saveTasks = () => {
      if (!editingTasksProject) return;
      // Recalculate progress
      const completed = editedTasks.filter(t => t.completed).length;
      const progress = editedTasks.length > 0 ? Math.round((completed / editedTasks.length) * 100) : 0;
      
      const updated = {
          ...editingTasksProject,
          projectDetails: { ...editingTasksProject.projectDetails, tasks: editedTasks, progress }
      };
      
      setProjects(projects.map(p => p.id === updated.id ? updated : p));
      setEditingTasksProject(null);
  };

  const toggleTaskComplete = (projectId: string, taskId: string) => {
      const proj = projects.find(p => p.id === projectId);
      if (!proj) return;
      const updatedTasks = proj.projectDetails.tasks.map(t => t.id === taskId ? { ...t, completed: !t.completed } : t);
      const completed = updatedTasks.filter(t => t.completed).length;
      const progress = Math.round((completed / updatedTasks.length) * 100);
      const updatedProj = { ...proj, projectDetails: { ...proj.projectDetails, tasks: updatedTasks, progress } };
      setProjects(projects.map(p => p.id === projectId ? updatedProj : p));
  };

  // Status Logic
  const getStatus = (proj: Priority) => {
      if (proj.completed) return { label: 'Completed', color: 'bg-stone-800' };
      if (proj.projectDetails.progress >= 100) return { label: 'Completed', color: 'bg-emerald-500' };
      // Simple logic based on tasks due
      const overdue = proj.projectDetails.tasks.some(t => !t.completed && new Date(t.deadline) < new Date());
      if (overdue) return { label: 'Behind', color: 'bg-red-500' };
      return { label: 'On Track', color: 'bg-emerald-500' };
  };

  return (
    <div className="min-h-screen pb-24 pt-8">
        <div className="flex justify-between items-end mb-12">
            <div>
                <p className="text-stone-400 text-xs tracking-widest uppercase font-medium mb-2">Deep Dives</p>
                <h2 className="font-serif text-3xl md:text-4xl text-stone-800 leading-tight">Active Projects</h2>
            </div>
            <button onClick={() => setIsCreating(true)} className="text-xs uppercase tracking-widest text-stone-500 hover:text-stone-800 border-b border-stone-300 pb-1">
                + Add Project
            </button>
        </div>

        {/* Project List */}
        <div className="space-y-6">
            {projects.map((project, idx) => {
                const isExpanded = expandedProjectId === project.id;
                const status = getStatus(project);

                return (
                    <div key={project.id} className={`bg-white border transition-all duration-500 overflow-hidden rounded-sm ${isExpanded ? 'shadow-md border-stone-300' : 'shadow-sm border-stone-200 hover:border-stone-300'}`}>
                        <div onClick={() => handleProjectClick(project)} className="p-8 cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-8">
                            <div className="flex-1">
                                <span className="text-[10px] text-stone-400 uppercase tracking-widest block mb-2 font-medium">Project 0{idx + 1}</span>
                                <h3 className="font-serif text-2xl text-stone-800 mb-2">{project.title}</h3>
                                <p className="text-sm text-stone-500 font-light truncate max-w-md">{project.context}</p>
                            </div>
                            <div className="flex items-center gap-8 min-w-[240px]">
                                <div className="flex-1">
                                    <div className="flex justify-between text-[10px] uppercase tracking-wide text-stone-400 mb-2">
                                        <span>Goal: {project.projectDetails.goalDate}</span>
                                        <span>{project.projectDetails.progress}%</span>
                                    </div>
                                    <div className="h-1.5 w-full bg-stone-100 rounded-full overflow-hidden">
                                        <div className={`h-full ${status.color} transition-all duration-1000 ease-out`} style={{ width: `${project.projectDetails.progress}%` }}></div>
                                    </div>
                                </div>
                                <div className={`w-3 h-3 rounded-full ${status.color}`} title={status.label}></div>
                            </div>
                        </div>
                        
                        {isExpanded && (
                            <div className="px-8 pb-10 pt-2 animate-in slide-in-from-top-2 duration-300">
                                <div className="h-px w-full bg-stone-100 mb-8"></div>
                                <div className="flex justify-between mb-6">
                                    <h4 className="font-sans text-xs font-medium tracking-widest uppercase text-stone-400">Upcoming Tasks</h4>
                                    <button onClick={() => { setEditingTasksProject(project); setEditedTasks(project.projectDetails.tasks); }} className="text-[10px] uppercase tracking-widest text-stone-400 hover:text-stone-600">Edit Tasks</button>
                                </div>
                                <div className="space-y-3">
                                    {project.projectDetails.tasks.map(task => (
                                        <div key={task.id} className="flex items-center gap-4 group">
                                            <input 
                                                type="checkbox" 
                                                checked={task.completed} 
                                                onChange={() => toggleTaskComplete(project.id, task.id)}
                                                className="accent-stone-800 w-4 h-4"
                                            />
                                            <div className="flex-1">
                                                <p className={`text-sm ${task.completed ? 'line-through text-stone-300' : 'text-stone-700'}`}>{task.title}</p>
                                                {(task.notes || task.link) && <p className="text-xs text-stone-400 mt-0.5">{task.notes} {task.link && <a href={task.link} target="_blank" className="underline decoration-stone-200">Link</a>}</p>}
                                            </div>
                                            <span className="text-xs text-stone-400 font-mono">{task.deadline}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                );
            })}
        </div>

        {/* Create Project Modal */}
        {isCreating && (
            <div className="fixed inset-0 z-50 bg-stone-900/20 backdrop-blur-sm flex items-center justify-center p-6">
                <div className="bg-white w-full max-w-md p-8 rounded-sm shadow-xl">
                    <h3 className="font-serif text-2xl mb-6">New Project</h3>
                    <input className="w-full border-b border-stone-200 py-2 mb-4 outline-none font-serif text-lg" placeholder="Project Title" value={newProjectData.title} onChange={e => setNewProjectData({...newProjectData, title: e.target.value})} autoFocus />
                    <input className="w-full border-b border-stone-200 py-2 mb-8 outline-none text-sm" placeholder="Short context/description" value={newProjectData.context} onChange={e => setNewProjectData({...newProjectData, context: e.target.value})} />
                    <div className="flex justify-end gap-4">
                        <button onClick={() => setIsCreating(false)} className="text-xs uppercase text-stone-400 hover:text-stone-600">Cancel</button>
                        <button onClick={addProject} className="bg-stone-800 text-white px-6 py-2 text-xs uppercase rounded-sm">Add</button>
                    </div>
                </div>
            </div>
        )}

        {/* Survey Modal */}
        {surveyProject && (
            <div className="fixed inset-0 z-50 bg-stone-900/40 backdrop-blur-sm flex items-center justify-center p-6">
                <div className="bg-[#FAF9F6] w-full max-w-lg p-10 rounded-sm shadow-2xl overflow-y-auto max-h-[90vh]">
                    <h3 className="font-serif text-3xl mb-2 text-stone-800">{surveyProject.title}</h3>
                    <p className="text-stone-400 text-sm mb-8">Let's break this down.</p>
                    
                    <div className="space-y-6">
                        <div>
                            <label className="text-xs uppercase tracking-widest text-stone-400 block mb-2">Category</label>
                            <select className="w-full bg-white border border-stone-200 p-2 text-sm" value={surveyData.category} onChange={e => setSurveyData({...surveyData, category: e.target.value})}>
                                <option>Personal growth / confidence</option>
                                <option>Education / learning</option>
                                <option>Creativity / art</option>
                                <option>Social / relationships</option>
                                <option>Other</option>
                            </select>
                        </div>
                        <div>
                            <label className="text-xs uppercase tracking-widest text-stone-400 block mb-2">Purpose</label>
                            <textarea className="w-full bg-white border border-stone-200 p-2 text-sm h-20" value={surveyData.purpose} onChange={e => setSurveyData({...surveyData, purpose: e.target.value})} />
                        </div>
                        <div>
                            <label className="text-xs uppercase tracking-widest text-stone-400 block mb-2">Success Criteria</label>
                            <input className="w-full bg-white border border-stone-200 p-2 text-sm" value={surveyData.successCriteria} onChange={e => setSurveyData({...surveyData, successCriteria: e.target.value})} />
                        </div>
                        <div>
                            <label className="text-xs uppercase tracking-widest text-stone-400 block mb-2">Due Date</label>
                            <input type="date" className="w-full bg-white border border-stone-200 p-2 text-sm" value={surveyData.dueDate} onChange={e => setSurveyData({...surveyData, dueDate: e.target.value})} />
                        </div>
                        <div>
                            <label className="text-xs uppercase tracking-widest text-stone-400 block mb-2">Blockers / Concerns</label>
                            <textarea className="w-full bg-white border border-stone-200 p-2 text-sm h-20" value={surveyData.blockers} onChange={e => setSurveyData({...surveyData, blockers: e.target.value})} />
                        </div>
                    </div>
                    
                    <div className="flex justify-end gap-4 mt-8">
                        <button onClick={() => setSurveyProject(null)} className="text-xs uppercase text-stone-400 hover:text-stone-600">Cancel</button>
                        <button onClick={submitSurvey} className="bg-stone-800 text-white px-8 py-3 text-xs uppercase rounded-sm hover:bg-stone-700">
                            {isGeneratingTasks ? 'Generating Plan...' : 'Generate Plan'}
                        </button>
                    </div>
                </div>
            </div>
        )}

        {/* Task Editor Modal */}
        {editingTasksProject && (
            <div className="fixed inset-0 z-50 bg-stone-900/40 backdrop-blur-sm flex items-center justify-center p-6">
                <div className="bg-white w-full max-w-2xl p-8 rounded-sm shadow-2xl h-[80vh] flex flex-col">
                    <h3 className="font-serif text-2xl mb-6">Edit Plan: {editingTasksProject.title}</h3>
                    
                    <div className="flex-1 overflow-y-auto pr-2">
                        <table className="w-full text-left text-sm">
                            <thead className="text-xs uppercase text-stone-400 border-b border-stone-100">
                                <tr>
                                    <th className="pb-2 font-medium">Task</th>
                                    <th className="pb-2 font-medium w-24">Duration</th>
                                    <th className="pb-2 font-medium w-32">Due</th>
                                    <th className="pb-2 font-medium w-10"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-stone-50">
                                {editedTasks.map((task, i) => (
                                    <tr key={task.id} className="group hover:bg-stone-50">
                                        <td className="py-2">
                                            <input className="w-full bg-transparent outline-none" value={task.title} onChange={e => { const n=[...editedTasks]; n[i].title=e.target.value; setEditedTasks(n); }} />
                                        </td>
                                        <td className="py-2">
                                            <input className="w-full bg-transparent outline-none" value={task.duration || ''} onChange={e => { const n=[...editedTasks]; n[i].duration=e.target.value; setEditedTasks(n); }} />
                                        </td>
                                        <td className="py-2">
                                            <input type="date" className="w-full bg-transparent outline-none text-xs" value={task.deadline} onChange={e => { const n=[...editedTasks]; n[i].deadline=e.target.value; setEditedTasks(n); }} />
                                        </td>
                                        <td className="py-2 text-right">
                                            <button onClick={() => setEditedTasks(editedTasks.filter(t => t.id !== task.id))} className="text-stone-300 hover:text-red-400">×</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        <button 
                            onClick={() => setEditedTasks([...editedTasks, { id: Date.now().toString(), title: '', deadline: '', completed: false }])}
                            className="mt-4 text-xs uppercase tracking-widest text-stone-500 border-b border-stone-200 pb-0.5"
                        >
                            + Add Task
                        </button>
                    </div>

                    <div className="flex justify-end gap-4 mt-6 pt-4 border-t border-stone-100">
                        <button onClick={() => setEditingTasksProject(null)} className="text-xs uppercase text-stone-400">Cancel</button>
                        <button onClick={saveTasks} className="bg-stone-800 text-white px-6 py-2 text-xs uppercase rounded-sm">Save Plan</button>
                    </div>
                </div>
            </div>
        )}
    </div>
  );
};
