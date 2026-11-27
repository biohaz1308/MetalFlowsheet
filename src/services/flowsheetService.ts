import { getSupabase } from '../lib/supabase';
import { AuthUser } from '../context/AuthContext';

export interface SavedFlowsheet {
  id: string;
  user_id: string;
  name: string;
  description?: string;
  nodes: any[];
  edges: any[];
  thumbnail?: string;
  created_at: string;
  updated_at: string;
}

const LOCAL_STORAGE_KEY = 'metalflow_cloud_projects';

// Helper for local demo storage when Supabase is not connected
const getLocalProjects = (userId: string): SavedFlowsheet[] => {
  try {
    const raw = localStorage.getItem(`${LOCAL_STORAGE_KEY}_${userId}`);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error(e);
    return [];
  }
};

const saveLocalProjects = (userId: string, projects: SavedFlowsheet[]) => {
  localStorage.setItem(`${LOCAL_STORAGE_KEY}_${userId}`, JSON.stringify(projects));
};

export const flowsheetService = {
  // List all flowsheets belonging to user
  async list(user: AuthUser): Promise<{ data: SavedFlowsheet[]; error?: string }> {
    const supabase = getSupabase();

    if (!supabase) {
      // Local fallback
      return { data: getLocalProjects(user.id) };
    }

    try {
      const { data, error } = await supabase
        .from('flowsheets')
        .select('*')
        .eq('user_id', user.id)
        .order('updated_at', { ascending: false });

      if (error) {
        console.warn('Supabase query error, falling back to local:', error);
        return { data: getLocalProjects(user.id) };
      }

      return { data: data || [] };
    } catch (e: any) {
      return { data: getLocalProjects(user.id), error: e.message };
    }
  },

  // Save or update flowsheet
  async save(
    flowsheet: {
      id?: string;
      name: string;
      nodes: any[];
      edges: any[];
      thumbnail?: string;
    },
    user: AuthUser
  ): Promise<{ data?: SavedFlowsheet; error?: string }> {
    const supabase = getSupabase();
    const existingList = (await this.list(user)).data;
    const isNew = !flowsheet.id || !existingList.some((f) => f.id === flowsheet.id);

    // Freemium Limit Enforcement (2 flowsheets)
    if (isNew && user.plan === 'free' && existingList.length >= user.maxFlowsheets) {
      return {
        error: `Límite del Plan Gratuito alcanzado (${user.maxFlowsheets} de ${user.maxFlowsheets} proyectos). Para guardar nuevos diagramas en la nube, actualiza a MetalFlow Pro o elimina un proyecto existente.`,
      };
    }

    const now = new Date().toISOString();
    const flowsheetId = flowsheet.id || `fs_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    const payload: SavedFlowsheet = {
      id: flowsheetId,
      user_id: user.id,
      name: flowsheet.name || 'Flowsheet Sin Título',
      nodes: flowsheet.nodes || [],
      edges: flowsheet.edges || [],
      thumbnail: flowsheet.thumbnail,
      created_at: isNew ? now : existingList.find((f) => f.id === flowsheetId)?.created_at || now,
      updated_at: now,
    };

    if (!supabase) {
      // Save locally in demo mode
      const updatedList = isNew
        ? [payload, ...existingList]
        : existingList.map((f) => (f.id === flowsheetId ? payload : f));
      saveLocalProjects(user.id, updatedList);
      return { data: payload };
    }

    try {
      const { data, error } = await supabase
        .from('flowsheets')
        .upsert({
          id: payload.id,
          user_id: payload.user_id,
          name: payload.name,
          nodes: payload.nodes,
          edges: payload.edges,
          thumbnail: payload.thumbnail,
          updated_at: payload.updated_at,
        })
        .select()
        .single();

      if (error) {
        console.warn('Error saving to Supabase, saving to local storage:', error);
        const updatedList = isNew
          ? [payload, ...existingList]
          : existingList.map((f) => (f.id === flowsheetId ? payload : f));
        saveLocalProjects(user.id, updatedList);
        return { data: payload };
      }

      return { data };
    } catch (e: any) {
      return { error: e.message || 'Error al guardar el flowsheet en la nube' };
    }
  },

  // Delete flowsheet
  async delete(id: string, user: AuthUser): Promise<{ error?: string }> {
    const supabase = getSupabase();

    if (!supabase) {
      const list = getLocalProjects(user.id);
      saveLocalProjects(
        user.id,
        list.filter((f) => f.id !== id)
      );
      return {};
    }

    try {
      const { error } = await supabase.from('flowsheets').delete().eq('id', id).eq('user_id', user.id);
      if (error) {
        console.warn('Error deleting from Supabase, removing locally:', error);
        const list = getLocalProjects(user.id);
        saveLocalProjects(
          user.id,
          list.filter((f) => f.id !== id)
        );
      }
      return {};
    } catch (e: any) {
      return { error: e.message };
    }
  },
};
