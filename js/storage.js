/**
 * BotForge Storage Module
 * Manages saved bot projects and user configurations in LocalStorage.
 */
const StorageManager = {
  STORAGE_KEY: 'botforge_projects_v1',
  ACTIVE_PROJECT_KEY: 'botforge_active_project_id',
  THEME_KEY: 'botforge_theme',

  /**
   * Retrieve all saved projects
   */
  getAllProjects() {
    try {
      const data = localStorage.getItem(this.STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error('Failed to load projects from storage:', e);
      return [];
    }
  },

  /**
   * Get single project by ID
   */
  getProjectById(id) {
    const projects = this.getAllProjects();
    return projects.find(p => p.id === id) || null;
  },

  /**
   * Save or update a project
   */
  saveProject(project) {
    try {
      const projects = this.getAllProjects();
      const existingIdx = projects.findIndex(p => p.id === project.id);
      
      const now = new Date().toISOString();
      const projectToSave = {
        ...project,
        updatedAt: now,
        createdAt: project.createdAt || now
      };

      if (existingIdx >= 0) {
        projects[existingIdx] = projectToSave;
      } else {
        projects.unshift(projectToSave);
      }

      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(projects));
      this.setActiveProjectId(projectToSave.id);
      return projectToSave;
    } catch (e) {
      console.error('Failed to save project:', e);
      throw new Error('Storage quota exceeded or storage unavailable.');
    }
  },

  /**
   * Delete a project by ID
   */
  deleteProject(id) {
    const projects = this.getAllProjects().filter(p => p.id !== id);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(projects));
    if (this.getActiveProjectId() === id) {
      localStorage.removeItem(this.ACTIVE_PROJECT_KEY);
    }
    return true;
  },

  /**
   * Duplicate an existing project
   */
  duplicateProject(id) {
    const project = this.getProjectById(id);
    if (!project) return null;

    const cloned = JSON.parse(JSON.stringify(project));
    cloned.id = 'proj_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6);
    cloned.name = `${project.name} (Copy)`;
    cloned.createdAt = new Date().toISOString();
    cloned.updatedAt = new Date().toISOString();

    return this.saveProject(cloned);
  },

  /**
   * Toggle favorite status
   */
  toggleFavorite(id) {
    const project = this.getProjectById(id);
    if (!project) return null;
    project.favorite = !project.favorite;
    return this.saveProject(project);
  },

  /**
   * Active project session ID
   */
  getActiveProjectId() {
    return localStorage.getItem(this.ACTIVE_PROJECT_KEY);
  },

  setActiveProjectId(id) {
    localStorage.setItem(this.ACTIVE_PROJECT_KEY, id);
  },

  /**
   * Theme persistence
   */
  getTheme() {
    return localStorage.getItem(this.THEME_KEY) || 'dark';
  },

  setTheme(theme) {
    localStorage.setItem(this.THEME_KEY, theme);
  }
};

window.StorageManager = StorageManager;
