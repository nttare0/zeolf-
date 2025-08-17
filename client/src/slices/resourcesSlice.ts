import { createSlice, PayloadAction, createAsyncThunk } from '@reduxjs/toolkit';

export interface Resource {
  id: string | number;
  title: string;
  description: string;
  status?: 'draft' | 'published';
  createdAt?: number;
  updatedAt?: number;
}

export interface ResourcesState {
  resources: Resource[];
  loading: boolean;
}


const loadResources = () => {
  try {
    const data = localStorage.getItem('resources');
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

const initialState: ResourcesState = {
  resources: loadResources(),
  loading: false,
};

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

// Async thunk to update a resource in backend
export const updateResource = createAsyncThunk(
  'resources/updateResource',
  async (resource: Resource, { rejectWithValue }) => {
    try {
      const res = await fetch(`/api/admin/resources/${resource.id}`, {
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
    // Fetch resources
    builder
      .addCase(fetchResources.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchResources.fulfilled, (state, action) => {
        state.loading = false;
        state.resources = action.payload;
        localStorage.setItem('resources', JSON.stringify(state.resources));
      })
      .addCase(fetchResources.rejected, (state) => {
        state.loading = false;
      });

    // Add resource
    builder
      .addCase(addResource.pending, (state) => {
        state.loading = true;
      })
      .addCase(addResource.fulfilled, (state, action) => {
        state.loading = false;
        state.resources.push(action.payload);
        localStorage.setItem('resources', JSON.stringify(state.resources));
      })
      .addCase(addResource.rejected, (state) => {
        state.loading = false;
      });

    // Update resource
    builder
      .addCase(updateResource.pending, (state) => {
        state.loading = true;
      })
      .addCase(updateResource.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.resources.findIndex((r: Resource) => r.id === action.payload.id);
        if (index !== -1) {
          state.resources[index] = action.payload;
          localStorage.setItem('resources', JSON.stringify(state.resources));
        }
      })
      .addCase(updateResource.rejected, (state) => {
        state.loading = false;
      });
  },
});

export const { setResources, setLoading, clearResources } = resourcesSlice.actions;
export default resourcesSlice.reducer;

// ---
// USAGE EXAMPLE: Add this to your component (e.g., AdminResourceForm.tsx or admin.tsx)
//
// import { useEffect } from 'react';
// import { useDispatch, useSelector } from 'react-redux';
// import { fetchResources } from './slices/resourcesSlice';
//
// const dispatch = useDispatch<AppDispatch>();
// const resources = useSelector((state) => state.resources.resources);
//
// useEffect(() => {
//   dispatch(fetchResources());
// }, [dispatch]);
//
// Now, 'resources' will always reflect the backend and persist on reload.
