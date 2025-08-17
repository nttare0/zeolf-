import React, { useState, useEffect } from "react";

function AdminEventForm() {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    date: "",
    type: "webinar"
  });
  type Event = { id: string | number; title: string; description: string; date: string; type: string };
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(false);

  // Load unsaved form data from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("adminEventForm");
    if (saved) setFormData(JSON.parse(saved));
  }, []);

  // Save form data to localStorage on change
  useEffect(() => {
    localStorage.setItem("adminEventForm", JSON.stringify(formData));
  }, [formData]);

  // Fetch events from backend
  const fetchEvents = async () => {
    setLoading(true);
    const res = await fetch("/api/events");
    if (res.ok) {
      setEvents(await res.json());
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  // Save to backend
  const handleSave = async () => {
    const response = await fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    });
    if (response.ok) {
      setFormData({ title: "", description: "", date: "", type: "webinar" }); // Reset form
      fetchEvents();
      alert("Event saved!");
    } else {
      alert("Error saving event");
    }
  };

  // Clear form and localStorage
  const handleClearForm = () => {
    setFormData({ title: "", description: "", date: "", type: "webinar" });
    localStorage.removeItem("adminEventForm");
  };

  return (
    <div>
      <h2>Add Event</h2>
      <form>
        <input
          value={formData.title}
          onChange={e => setFormData({ ...formData, title: e.target.value })}
          placeholder="Title"
          aria-label="Event Title"
        />
        <textarea
          value={formData.description}
          onChange={e => setFormData({ ...formData, description: e.target.value })}
          placeholder="Description"
          aria-label="Event Description"
        />
        <input
          type="date"
          value={formData.date}
          onChange={e => setFormData({ ...formData, date: e.target.value })}
          aria-label="Event Date"
        />
        <select
          value={formData.type}
          onChange={e => setFormData({ ...formData, type: e.target.value })}
          aria-label="Event Type"
        >
          <option value="webinar">Webinar</option>
          <option value="workshop">Workshop</option>
          <option value="conference">Conference</option>
        </select>
        <button type="button" onClick={handleSave}>Save</button>
        <button type="button" onClick={handleClearForm} className="clear-form-btn">Clear Form</button>
      </form>
      <h3>Events</h3>
      <div>Total events: {events.length}</div>
      {loading ? <div>Loading...</div> : (
        <ul>
          {events.map(e => (
            <li key={e.id}>{e.title} ({e.type}) - {e.date}: {e.description}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default AdminEventForm;
