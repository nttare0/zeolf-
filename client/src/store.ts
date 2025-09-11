import { configureStore } from '@reduxjs/toolkit';
import resourceFormReducer from './slices/resourceFormSlice';
import resourcesReducer from './slices/resourcesSlice';
import socialPostsReducer from './slices/socialPostsSlice';
import heroImagesReducer from './slices/heroImagesSlice';

import type { ResourceFormState } from './slices/resourceFormSlice';
import type { ResourcesState } from './slices/resourcesSlice';



const store = configureStore({
  reducer: {
    resourceForm: resourceFormReducer,
    resources: resourcesReducer,
    socialPosts: socialPostsReducer,
    heroImages: heroImagesReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export default store;
