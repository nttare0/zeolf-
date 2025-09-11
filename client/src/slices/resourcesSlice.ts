import { createSlice, PayloadAction, createAsyncThunk } from '@reduxjs/toolkit';

const loadResources = () => {
  try {
    const data = localStorage.getItem('resources');
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

export interface Resource {
  id: string | number;
  title: string;
  description: string;
  status?: 'draft' | 'published';
  type?: string;
  category?: string;
  author?: string;
  downloads?: number;
  createdAt?: number;
  updatedAt?: number;
}

export interface ResourcesState {
  resources: Resource[];
  loading: boolean;
  downloadCounts: { [key: string]: number };
}

const initialState: ResourcesState = {
  resources: loadResources(),
  loading: false,
  downloadCounts: {},
};

// Async thunk for tracking downloads
export const trackDownload = createAsyncThunk(
  'resources/trackDownload',
  async (resourceId: string | number, { rejectWithValue }) => {
    try {
      const res = await fetch(`/api/resources/${resourceId}/download`, {
        method: 'POST',
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to track download');
      return { resourceId, data: await res.json() };
    } catch (e: any) {
      return rejectWithValue(e.message);
    }
  }
);

// Async thunk to fetch resources from backend
export const fetchResources = createAsyncThunk(
  'resources/fetchResources',
  async (_, { rejectWithValue }) => {
    try {
      const res = await fetch('/api/resources', {
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to fetch resources');
      return await res.json();
    } catch (e: any) {
      return rejectWithValue(e.message);
    }
  }
);

// Async thunk to add a resource to backend
export const addResource = createAsyncThunk(
  'resources/addResource',
  async (resource: Omit<Resource, 'id'>, { rejectWithValue }) => {
    try {
      const res = await fetch('/api/resources', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(resource),
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to add resource');
      return await res.json();
    } catch (e: any) {
      return rejectWithValue(e.message);
    }
  }
);

export const updateResource = createAsyncThunk(
  'resources/updateResource',
  async (resource: Resource, { rejectWithValue }) => {
    try {
      const res = await fetch(`/api/resources/${resource.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(resource),
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to update resource');
      return await res.json();
    } catch (e: any) {
      return rejectWithValue(e.message);
    }
  }
);

export const deleteResource = createAsyncThunk(
  'resources/deleteResource',
  async (id: string | number, { rejectWithValue }) => {
    try {
      const res = await fetch(`/api/resources/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to delete resource');
      }
      return id;
    } catch (e: any) {
      return rejectWithValue(e.message);
    }
  }
);

export const publishResource = createAsyncThunk(
  'resources/publishResource',
  async (id: string | number, { rejectWithValue }) => {
    try {
      const res = await fetch(`/api/resources/${id}/publish`, {
        method: 'POST',
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to publish resource');
      return await res.json();
    } catch (e: any) {
      return rejectWithValue(e.message);
    }
  }
);

export const unpublishResource = createAsyncThunk(
  'resources/unpublishResource',
  async (id: string | number, { rejectWithValue }) => {
    try {
      const res = await fetch(`/api/resources/${id}/unpublish`, {
        method: 'POST',
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to unpublish resource');
      return await res.json();
    } catch (e: any) {
      return rejectWithValue(e.message);
    }
  }
);

const resourcesSlice = createSlice({
  name: 'resources',
  initialState,
  reducers: {
    setResources: (state, action: PayloadAction<Resource[]>) => {
      state.resources = action.payload;
      localStorage.setItem('resources', JSON.stringify(state.resources));
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    clearResources: (state) => {
      state.resources = [];
      localStorage.removeItem('resources');
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchResources.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchResources.fulfilled, (state, action) => {
        state.resources = action.payload;
        state.loading = false;
        localStorage.setItem('resources', JSON.stringify(state.resources));
      })
      .addCase(fetchResources.rejected, (state) => {
        state.loading = false;
      })
      .addCase(addResource.fulfilled, (state, action) => {
        state.resources.push(action.payload);
        localStorage.setItem('resources', JSON.stringify(state.resources));
      })
      .addCase(updateResource.fulfilled, (state, action) => {
        const idx = state.resources.findIndex(r => r.id === action.payload.id);
        if (idx !== -1) {
          state.resources[idx] = action.payload;
          localStorage.setItem('resources', JSON.stringify(state.resources));
        }
      })
      .addCase(deleteResource.fulfilled, (state, action) => {
        state.resources = state.resources.filter(r => r.id !== action.payload);
        localStorage.setItem('resources', JSON.stringify(state.resources));
      })
      .addCase(publishResource.fulfilled, (state, action) => {
        const idx = state.resources.findIndex(r => r.id === action.payload.id);
        if (idx !== -1) {
          state.resources[idx] = action.payload;
          localStorage.setItem('resources', JSON.stringify(state.resources));
        }
      })
      .addCase(unpublishResource.fulfilled, (state, action) => {
        const idx = state.resources.findIndex(r => r.id === action.payload.id);
        if (idx !== -1) {
          state.resources[idx] = action.payload;
          localStorage.setItem('resources', JSON.stringify(state.resources));
        }
      })
      .addCase(trackDownload.fulfilled, (state, action) => {
        const { resourceId, data } = action.payload;
        const resource = state.resources.find(r => r.id === resourceId);
        if (resource) {
          resource.downloads = (resource.downloads || 0) + 1;
          localStorage.setItem('resources', JSON.stringify(state.resources));
        }
      });
  },
});

export const { setResources, setLoading, clearResources } = resourcesSlice.actions;
export default resourcesSlice.reducer;
