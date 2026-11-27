import { ProjectData } from './exportUtils';
import { FLOWSHEET_TEMPLATES } from '../data/templates';

const STORAGE_KEY_CURRENT = 'metalflow_active_project';
const STORAGE_KEY_LIBRARY = 'metalflow_projects_library';

export interface SavedProject {
  id: string;
  name: string;
  updatedAt: string;
  nodeCount: number;
  edgeCount: number;
  circuitType?: string;
  description?: string;
  data: ProjectData;
}

/**
 * Autosave current active working flowsheet
 */
export function saveCurrentProject(project: ProjectData): void {
  try {
    localStorage.setItem(STORAGE_KEY_CURRENT, JSON.stringify(project));
  } catch (e) {
    console.error('Error saving current project to localStorage', e);
  }
}

export function loadCurrentProject(): ProjectData | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CURRENT);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (e) {
    console.error('Error loading current project from localStorage', e);
    return null;
  }
}

/**
 * Retrieve all flowsheets in the user's project library.
 * If empty, seeds with default standard concentrator plant circuits.
 */
export function getProjectsLibrary(): SavedProject[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_LIBRARY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (e) {
    console.error('Error reading project library', e);
  }

  // Initial seeding with standard templates
  const initialLibrary: SavedProject[] = FLOWSHEET_TEMPLATES.slice(0, 4).map((tmpl, idx) => ({
    id: `project_init_${tmpl.id}_${idx}`,
    name: tmpl.name,
    updatedAt: new Date(Date.now() - idx * 3600000).toISOString(),
    nodeCount: tmpl.nodes.length,
    edgeCount: tmpl.edges.length,
    circuitType: tmpl.circuitType,
    description: tmpl.description,
    data: {
      version: '1.0.0',
      projectName: tmpl.name,
      updatedAt: new Date().toISOString(),
      nodes: tmpl.nodes,
      edges: tmpl.edges,
      pageSettings: { pageSize: '16:9', orientation: 'landscape' },
    },
  }));

  try {
    localStorage.setItem(STORAGE_KEY_LIBRARY, JSON.stringify(initialLibrary));
  } catch (e) {
    console.error('Error seeding initial library', e);
  }

  return initialLibrary;
}

/**
 * Save or update a flowsheet into the permanent library
 */
export function saveProjectToLibrary(
  project: ProjectData,
  customName?: string,
  customDesc?: string
): SavedProject {
  const library = getProjectsLibrary();
  const projectName = (customName || project.projectName || 'Flowsheet Sin Título').trim();
  const existingIdx = library.findIndex((p) => p.name.toLowerCase() === projectName.toLowerCase());

  const savedItem: SavedProject = {
    id: existingIdx >= 0 ? library[existingIdx].id : `proj_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
    name: projectName,
    updatedAt: new Date().toISOString(),
    nodeCount: project.nodes.length,
    edgeCount: project.edges.length,
    circuitType: 'Circuito Metalúrgico',
    description: customDesc || (existingIdx >= 0 ? library[existingIdx].description : 'Diagrama de flujo de proceso'),
    data: {
      ...project,
      projectName,
      updatedAt: new Date().toISOString(),
    },
  };

  if (existingIdx >= 0) {
    library[existingIdx] = savedItem;
  } else {
    library.unshift(savedItem);
  }

  try {
    localStorage.setItem(STORAGE_KEY_LIBRARY, JSON.stringify(library));
  } catch (e) {
    console.error('Error saving to library', e);
  }

  return savedItem;
}

/**
 * Delete a project from the library by ID
 */
export function deleteProjectFromLibrary(id: string): SavedProject[] {
  const library = getProjectsLibrary();
  const filtered = library.filter((p) => p.id !== id);
  try {
    localStorage.setItem(STORAGE_KEY_LIBRARY, JSON.stringify(filtered));
  } catch (e) {
    console.error('Error deleting from library', e);
  }
  return filtered;
}

/**
 * Duplicate a project in the library
 */
export function duplicateProjectInLibrary(id: string): SavedProject | null {
  const library = getProjectsLibrary();
  const original = library.find((p) => p.id === id);
  if (!original) return null;

  const duplicated: SavedProject = {
    ...original,
    id: `proj_copy_${Date.now()}`,
    name: `${original.name} (Copia)`,
    updatedAt: new Date().toISOString(),
    data: {
      ...original.data,
      projectName: `${original.data.projectName} (Copia)`,
      updatedAt: new Date().toISOString(),
    },
  };

  library.unshift(duplicated);
  try {
    localStorage.setItem(STORAGE_KEY_LIBRARY, JSON.stringify(library));
  } catch (e) {
    console.error('Error duplicating in library', e);
  }

  return duplicated;
}

/**
 * Rename a project in the library
 */
export function renameProjectInLibrary(id: string, newName: string): SavedProject[] {
  const library = getProjectsLibrary();
  const proj = library.find((p) => p.id === id);
  if (proj && newName.trim()) {
    proj.name = newName.trim();
    proj.updatedAt = new Date().toISOString();
    proj.data.projectName = newName.trim();
    try {
      localStorage.setItem(STORAGE_KEY_LIBRARY, JSON.stringify(library));
    } catch (e) {
      console.error('Error renaming in library', e);
    }
  }
  return library;
}

/**
 * Download flowsheet project as a standalone JSON/metalflow file
 */
export function exportProjectAsJsonFile(project: ProjectData, customFileName?: string): void {
  const safeName = (customFileName || project.projectName || 'flowsheet')
    .toLowerCase()
    .replace(/[^a-z0-9_-]/gi, '_');
  const filename = `${safeName}_${new Date().toISOString().slice(0, 10)}.metalflow`;

  const blob = new Blob([JSON.stringify(project, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Parse and validate uploaded flowsheet JSON file
 */
export function importProjectFromFile(file: File): Promise<ProjectData> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const parsed = JSON.parse(content);
        if (!parsed || !Array.isArray(parsed.nodes) || !Array.isArray(parsed.edges)) {
          throw new Error('El archivo no contiene un formato de flowsheet válido (nodos o líneas faltantes).');
        }
        resolve(parsed as ProjectData);
      } catch (err: any) {
        reject(new Error(err?.message || 'Error al procesar el archivo.'));
      }
    };
    reader.onerror = () => reject(new Error('Error al leer el archivo.'));
    reader.readAsText(file);
  });
}
