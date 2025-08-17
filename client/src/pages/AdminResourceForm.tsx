import React, { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import type { AppDispatch, RootState } from "../store";
import { setFormField, setForm, clearForm } from "../slices/resourceFormSlice";
import { fetchResources } from "../slices/resourcesSlice";
function AdminResourceForm() {
  const dispatch = useDispatch<AppDispatch>();
  const formData = useSelector((state: RootState) => state.resourceForm);
  const resources = useSelector((state: RootState) => state.resources.resources);
  const loading = useSelector((state: RootState) => state.resources.loading);

  // Load unsaved form data from localStorage on mount (optional, for persistence)
  useEffect(() => {
    const saved = localStorage.getItem("adminResourceForm");
    if (saved) dispatch(setForm(JSON.parse(saved)));
    // Always fetch resources from backend on mount for persistence
    dispatch(fetchResources());
    // eslint-disable-next-line
  }, [dispatch]);

  // Save form data to localStorage on change (optional, for persistence)
  useEffect(() => {
    localStorage.setItem("adminResourceForm", JSON.stringify(formData));
  }, [formData]);

  // Save to backend
  const handleSave = async () => {
    try {
      const response = await fetch("/api/resources", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (response.ok) {
        dispatch(clearForm());   // Reset form
        fetchResources();        // Refetch resources
        alert("Resource saved!");
      } else {
        const err = await response.text();
        console.error("[handleSave] Error:", response.status, err);
        alert("Error saving resource: " + response.status);
      }
    } catch (e) {
      console.error("[handleSave] Network error:", e);
      alert("Network error while saving resource");
    }
  };

  // Clear form and localStorage
  const handleClearForm = () => {
    dispatch(clearForm());
    localStorage.removeItem("adminResourceForm");
  };

  return (
    <div>
      <h2>Add Resource</h2>
      <form>
        <input
          value={formData.title}
          onChange={e => dispatch(setFormField({ field: "title", value: e.target.value }))}
          placeholder="Title"
        />
        <textarea
          value={formData.description}
          onChange={e => dispatch(setFormField({ field: "description", value: e.target.value }))}
          placeholder="Description"
        />
        <button type="button" onClick={handleSave}>Save</button>
        <button type="button" onClick={handleClearForm} className="clear-form-btn">Clear Form</button>
      </form>
      <h3>Resources</h3>
      <div>Total resources: {resources.length}</div>
      {loading ? <div>Loading...</div> : (
        <ul>
      {resources.map((r: { id: string | number; title: string; description: string }) => (
        <li key={r.id}>{r.title}: {r.description}</li>
      ))}
        </ul>
      )}
    </div>
  );
}

export default AdminResourceForm;
