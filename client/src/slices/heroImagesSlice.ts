import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import type { RootState } from '@/store';

export interface HeroImage {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
}

interface HeroImagesState {
  images: HeroImage[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
}

const initialState: HeroImagesState = {
  images: [],
  status: 'idle',
  error: null,
};

// Fetch all hero images
export const fetchHeroImages = createAsyncThunk(
  'heroImages/fetchHeroImages',
  async () => {
    const response = await fetch('/api/hero-images');
    if (!response.ok) {
      throw new Error('Failed to fetch hero images');
    }
    return await response.json();
  }
);

// Add a new hero image
export const addHeroImage = createAsyncThunk(
  'heroImages/addHeroImage',
  async (imageData: FormData) => {
    const response = await fetch('/api/hero-images', {
      method: 'POST',
      body: imageData,
    });
    if (!response.ok) {
      throw new Error('Failed to add hero image');
    }
    return await response.json();
  }
);

// Update an existing hero image
export const updateHeroImage = createAsyncThunk(
  'heroImages/updateHeroImage',
  async ({ id, imageData }: { id: string; imageData: FormData }) => {
    const response = await fetch(`/api/hero-images/${id}`, {
      method: 'PUT',
      body: imageData,
    });
    if (!response.ok) {
      throw new Error('Failed to update hero image');
    }
    return await response.json();
  }
);

// Delete a hero image
export const deleteHeroImage = createAsyncThunk(
  'heroImages/deleteHeroImage',
  async (id: string) => {
    const response = await fetch(`/api/hero-images/${id}`, {
      method: 'DELETE',
    });
    if (!response.ok) {
      throw new Error('Failed to delete hero image');
    }
    return id;
  }
);

const heroImagesSlice = createSlice({
  name: 'heroImages',
  initialState,
  reducers: {
    setHeroImages: (state, action: PayloadAction<HeroImage[]>) => {
      state.images = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch hero images
      .addCase(fetchHeroImages.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchHeroImages.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.images = action.payload;
      })
      .addCase(fetchHeroImages.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message || 'Failed to fetch hero images';
      })
      // Add hero image
      .addCase(addHeroImage.fulfilled, (state, action) => {
        state.images.push(action.payload);
      })
      // Update hero image
      .addCase(updateHeroImage.fulfilled, (state, action) => {
        const index = state.images.findIndex((image) => image.id === action.payload.id);
        if (index !== -1) {
          state.images[index] = action.payload;
        }
      })
      // Delete hero image
      .addCase(deleteHeroImage.fulfilled, (state, action) => {
        state.images = state.images.filter((image) => image.id !== action.payload);
      });
  },
});

export const { setHeroImages } = heroImagesSlice.actions;

export const selectHeroImages = (state: RootState) => state.heroImages.images;
export const selectHeroImagesStatus = (state: RootState) => state.heroImages.status;
export const selectHeroImagesError = (state: RootState) => state.heroImages.error;

export default heroImagesSlice.reducer;