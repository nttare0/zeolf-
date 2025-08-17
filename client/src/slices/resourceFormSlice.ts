import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface ResourceFormState {
  title: string;
  description: string;
}

const initialState: ResourceFormState = {
  title: '',
  description: '',
};

const resourceFormSlice = createSlice({
  name: 'resourceForm',
  initialState,
  reducers: {
    setFormField: (state, action: PayloadAction<{ field: string; value: string }>) => {
      (state as any)[action.payload.field] = action.payload.value;
    },
    setForm: (state, action: PayloadAction<ResourceFormState>) => {
      state.title = action.payload.title;
      state.description = action.payload.description;
    },
    clearForm: (state) => {
      state.title = '';
      state.description = '';
    },
  },
});

export const { setFormField, setForm, clearForm } = resourceFormSlice.actions;
export default resourceFormSlice.reducer;
