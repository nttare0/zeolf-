import { createSlice, PayloadAction, createAsyncThunk } from '@reduxjs/toolkit';

export interface SocialPost {
  id: string | number;
  platform: string;
  content: string;
  imageUrl?: string;
  scheduledFor?: string;
  createdAt?: string;
  status?: string;
}

export interface SocialPostsState {
  posts: SocialPost[];
  loading: boolean;
}

const loadPosts = () => {
  try {
    const data = localStorage.getItem('socialPosts');
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

const initialState: SocialPostsState = {
  posts: loadPosts(),
  loading: false,
};

// Async thunk to fetch social posts from backend
export const fetchSocialPosts = createAsyncThunk(
  'socialPosts/fetchSocialPosts',
  async (_, { rejectWithValue }) => {
    try {
      const res = await fetch('/api/admin/social-posts', {
        credentials: 'include', // Ensure cookies/session are sent
      });
      if (!res.ok) throw new Error('Failed to fetch social posts');
      return await res.json();
    } catch (e: any) {
      return rejectWithValue(e.message);
    }
  }
);

// Async thunk to add a social post to backend
export const addSocialPost = createAsyncThunk(
  'socialPosts/addSocialPost',
  async (post: Omit<SocialPost, 'id'>, { rejectWithValue }) => {
    try {
      const res = await fetch('/api/admin/social-posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(post),
        credentials: 'include', // Ensure cookies/session are sent
      });
      if (!res.ok) throw new Error('Failed to add social post');
      return await res.json();
    } catch (e: any) {
      return rejectWithValue(e.message);
    }
  }
);

// Async thunk to delete a social post from backend
export const deleteSocialPost = createAsyncThunk(
  'socialPosts/deleteSocialPost',
  async (id: string | number, { rejectWithValue }) => {
    try {
      const res = await fetch(`/api/admin/social-posts/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to delete social post');
      return id;
    } catch (e: any) {
      return rejectWithValue(e.message);
    }
  }
);

// Async thunk to publish a social post
export const publishSocialPost = createAsyncThunk(
  'socialPosts/publishSocialPost',
  async (id: string | number, { rejectWithValue }) => {
    try {
      const res = await fetch(`/api/admin/social-posts/${id}/publish`, {
        method: 'POST',
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to publish social post');
      return await res.json();
    } catch (e: any) {
      return rejectWithValue(e.message);
    }
  }
);

// Async thunk to unpublish a social post
export const unpublishSocialPost = createAsyncThunk(
  'socialPosts/unpublishSocialPost',
  async (id: string | number, { rejectWithValue }) => {
    try {
      const res = await fetch(`/api/admin/social-posts/${id}/unpublish`, {
        method: 'POST',
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to unpublish social post');
      return await res.json();
    } catch (e: any) {
      return rejectWithValue(e.message);
    }
  }
);

const socialPostsSlice = createSlice({
  name: 'socialPosts',
  initialState,
  reducers: {
    setPosts: (state, action: PayloadAction<SocialPost[]>) => {
      state.posts = action.payload;
      localStorage.setItem('socialPosts', JSON.stringify(state.posts));
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    clearPosts: (state) => {
      state.posts = [];
      localStorage.removeItem('socialPosts');
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSocialPosts.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchSocialPosts.fulfilled, (state, action) => {
        state.posts = action.payload;
        state.loading = false;
        localStorage.setItem('socialPosts', JSON.stringify(state.posts));
      })
      .addCase(fetchSocialPosts.rejected, (state) => {
        state.loading = false;
      })
      .addCase(addSocialPost.fulfilled, (state, action) => {
        state.posts.push(action.payload);
        localStorage.setItem('socialPosts', JSON.stringify(state.posts));
      })
      .addCase(deleteSocialPost.fulfilled, (state, action) => {
        state.posts = state.posts.filter((post: SocialPost) => post.id !== action.payload);
        localStorage.setItem('socialPosts', JSON.stringify(state.posts));
      })
      .addCase(publishSocialPost.fulfilled, (state, action) => {
        const index = state.posts.findIndex((post: SocialPost) => post.id === action.payload.id);
        if (index !== -1) {
          state.posts[index] = action.payload;
          localStorage.setItem('socialPosts', JSON.stringify(state.posts));
        }
      })
      .addCase(unpublishSocialPost.fulfilled, (state, action) => {
        const index = state.posts.findIndex((post: SocialPost) => post.id === action.payload.id);
        if (index !== -1) {
          state.posts[index] = action.payload;
          localStorage.setItem('socialPosts', JSON.stringify(state.posts));
        }
      });
  },
});

export const { setPosts, setLoading, clearPosts } = socialPostsSlice.actions;
export default socialPostsSlice.reducer;
