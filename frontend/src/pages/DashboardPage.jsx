import { useEffect, useState } from "react";
import { Plus, Search, ChevronLeft, ChevronRight } from "lucide-react";
import Navbar from "../components/Navbar";
import TaskCard from "../components/TaskCard";
import TaskFormModal from "../components/TaskFormModal";
import API from "../services/api";

export default function DashboardPage() {
  const [tasks, setTasks] = useState([]);
  const [meta, setMeta] = useState({ page: 1, lastPage: 1, total: 0 });
  const [filters, setFilters] = useState({
    search: "",
    status: "",
    priority: "",
    startDate: "",
    endDate: ""
  });
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [weatherMap, setWeatherMap] = useState({});
  const [weatherLoading, setWeatherLoading] = useState({});
  const [error, setError] = useState("");

  const loadTasks = async () => {
    try {
      const { data } = await API.get("/tasks", {
        params: { ...filters, page, limit: 6 }
      });
      setTasks(data.data);
      setMeta(data.meta);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Could not load tasks.");
    }
  };

  useEffect(() => {
    loadTasks();
  }, [page, filters.search, filters.status, filters.priority, filters.startDate, filters.endDate]);

  useEffect(() => {
    tasks.forEach(async (task) => {
      if (!task.location || weatherMap[task._id]) return;

      setWeatherLoading((prev) => ({ ...prev, [task._id]: true }));
      try {
        const { data } = await API.get(`/tasks/${task._id}/weather`);
        setWeatherMap((prev) => ({ ...prev, [task._id]: data.weather }));
      } finally {
        setWeatherLoading((prev) => ({ ...prev, [task._id]: false }));
      }
    });
  }, [tasks]);

  const saveTask = async (form, id) => {
    const body = new FormData();

    Object.entries(form).forEach(([key, value]) => {
      if (key === "attachment") {
        if (value) body.append("attachment", value);
      } else if (value !== "") {
        body.append(key, value);
      }
    });

    if (id) {
      await API.put(`/tasks/${id}`, body, {
        headers: { "Content-Type": "multipart/form-data" }
      });
    } else {
      await API.post("/tasks", body, {
        headers: { "Content-Type": "multipart/form-data" }
      });
    }

    setWeatherMap({});
    await loadTasks();
  };

  const deleteTask = async (id) => {
    if (!window.confirm("Delete this task?")) return;
    await API.delete(`/tasks/${id}`);
    setWeatherMap({});
    await loadTasks();
  };

  const updateFilter = (key, value) => {
    setPage(1);
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="min-h-screen">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">My Tasks</h1>
            <p className="text-slate-500 mt-1">{meta.total} task(s)</p>
          </div>
          <button
            onClick={() => { setEditing(null); setModalOpen(true); }}
            className="flex items-center justify-center gap-2 bg-indigo-600 text-white px-5 py-3 rounded-xl font-semibold"
          >
            <Plus size={18} /> New task
          </button>
        </div>

        <section className="bg-white border rounded-2xl p-4 mb-6">
          <div className="grid md:grid-cols-5 gap-3">
            <div className="md:col-span-2 relative">
              <Search className="absolute left-3 top-3.5 text-slate-400" size={17} />
              <input
                className="input pl-9"
                placeholder="Search title, description, location..."
                value={filters.search}
                onChange={(e) => updateFilter("search", e.target.value)}
              />
            </div>

            <select className="input" value={filters.status} onChange={(e) => updateFilter("status", e.target.value)}>
              <option value="">All statuses</option>
              <option value="PENDING">Pending</option>
              <option value="IN_PROGRESS">In progress</option>
              <option value="DONE">Done</option>
            </select>

            <select className="input" value={filters.priority} onChange={(e) => updateFilter("priority", e.target.value)}>
              <option value="">All priorities</option>
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
            </select>

            <div className="grid grid-cols-2 gap-2">
              <input type="date" className="input" value={filters.startDate} onChange={(e) => updateFilter("startDate", e.target.value)} />
              <input type="date" className="input" value={filters.endDate} onChange={(e) => updateFilter("endDate", e.target.value)} />
            </div>
          </div>
        </section>

        {error && <div className="mb-5 bg-red-50 text-red-700 border border-red-200 rounded-xl p-3 text-sm">{error}</div>}

        {tasks.length === 0 ? (
          <div className="bg-white border rounded-2xl p-12 text-center text-slate-500">
            No tasks found. Create your first task.
          </div>
        ) : (
          <div className="grid lg:grid-cols-2 gap-5">
            {tasks.map((task) => (
              <TaskCard
                key={task._id}
                task={task}
                weather={weatherMap[task._id]}
                weatherLoading={weatherLoading[task._id]}
                onEdit={(item) => { setEditing(item); setModalOpen(true); }}
                onDelete={deleteTask}
              />
            ))}
          </div>
        )}

        <div className="flex items-center justify-center gap-4 mt-8">
          <button
            disabled={meta.page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="p-2 border rounded-lg disabled:opacity-40"
          >
            <ChevronLeft />
          </button>
          <span className="text-sm text-slate-600">Page {meta.page} of {meta.lastPage}</span>
          <button
            disabled={meta.page >= meta.lastPage}
            onClick={() => setPage((p) => p + 1)}
            className="p-2 border rounded-lg disabled:opacity-40"
          >
            <ChevronRight />
          </button>
        </div>
      </main>

      <TaskFormModal
        open={modalOpen}
        task={editing}
        onClose={() => { setModalOpen(false); setEditing(null); }}
        onSave={saveTask}
      />
    </div>
  );
}