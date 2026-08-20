import { useEffect, useState } from "react";
import { X } from "lucide-react";

const emptyForm = {
  title: "",
  description: "",
  status: "PENDING",
  priority: "MEDIUM",
  dueDate: "",
  location: "",
  attachment: null
};

export default function TaskFormModal({ open, task, onClose, onSave }) {
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (task) {
      setForm({
        title: task.title || "",
        description: task.description || "",
        status: task.status || "PENDING",
        priority: task.priority || "MEDIUM",
        dueDate: task.dueDate ? task.dueDate.slice(0, 10) : "",
        location: task.location || "",
        attachment: null
      });
    } else {
      setForm(emptyForm);
    }
  }, [task, open]);

  if (!open) return null;

  const change = (e) => {
    const { name, value, files } = e.target;
    setForm((prev) => ({ ...prev, [name]: files ? files[0] : value }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(form, task?._id);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 z-50 grid place-items-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-5 border-b flex items-center justify-between">
          <h2 className="text-xl font-bold">{task ? "Edit task" : "Create task"}</h2>
          <button onClick={onClose}><X /></button>
        </div>

        <form onSubmit={submit} className="p-5 space-y-4">
          <div>
            <label className="label">Title *</label>
            <input name="title" value={form.title} onChange={change} required className="input" />
          </div>

          <div>
            <label className="label">Description</label>
            <textarea name="description" value={form.description} onChange={change} rows="4" className="input" />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Status</label>
              <select name="status" value={form.status} onChange={change} className="input">
                <option>PENDING</option>
                <option>IN_PROGRESS</option>
                <option>DONE</option>
              </select>
            </div>

            <div>
              <label className="label">Priority</label>
              <select name="priority" value={form.priority} onChange={change} className="input">
                <option>LOW</option>
                <option>MEDIUM</option>
                <option>HIGH</option>
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Due date</label>
              <input type="date" name="dueDate" value={form.dueDate} onChange={change} className="input" />
            </div>
            <div>
              <label className="label">Location / city</label>
              <input name="location" value={form.location} onChange={change} placeholder="Hyderabad" className="input" />
            </div>
          </div>

          <div>
            <label className="label">Attachment (max 5 MB)</label>
            <input type="file" name="attachment" onChange={change} className="block w-full text-sm" />
          </div>

          <button
            disabled={saving}
            className="w-full bg-indigo-600 text-white py-3 rounded-xl font-semibold hover:bg-indigo-700 disabled:opacity-60"
          >
            {saving ? "Saving..." : task ? "Update task" : "Create task"}
          </button>
        </form>
      </div>
    </div>
  );
}