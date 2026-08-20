import { Calendar, MapPin, Paperclip, Pencil, Trash2 } from "lucide-react";
import WeatherBadge from "./WeatherBadge";

export default function TaskCard({ task, weather, weatherLoading, onEdit, onDelete }) {
  const statusClass = {
    PENDING: "bg-amber-100 text-amber-700",
    IN_PROGRESS: "bg-blue-100 text-blue-700",
    DONE: "bg-emerald-100 text-emerald-700"
  }[task.status];

  const priorityClass = {
    LOW: "text-slate-600",
    MEDIUM: "text-amber-600",
    HIGH: "text-red-600"
  }[task.priority];

  return (
    <article className="bg-white border rounded-2xl p-5 shadow-sm">
      <div className="flex justify-between gap-4">
        <div>
          <h3 className="font-bold text-lg text-slate-900">{task.title}</h3>
          {task.description && (
            <p className="text-sm text-slate-600 mt-2 whitespace-pre-wrap">{task.description}</p>
          )}
        </div>

        <div className="flex gap-2 shrink-0">
          <button onClick={() => onEdit(task)} className="p-2 rounded-lg hover:bg-slate-100" title="Edit">
            <Pencil size={16} />
          </button>
          <button onClick={() => onDelete(task._id)} className="p-2 rounded-lg hover:bg-red-50 text-red-600" title="Delete">
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mt-4 text-xs">
        <span className={`px-2.5 py-1.5 rounded-full font-semibold ${statusClass}`}>{task.status}</span>
        <span className={`px-2.5 py-1.5 rounded-full bg-slate-100 font-semibold ${priorityClass}`}>
          {task.priority}
        </span>

        {task.dueDate && (
          <span className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-600">
            <Calendar size={14} />
            {new Date(task.dueDate).toLocaleDateString()}
          </span>
        )}

        {task.location && (
          <span className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-600">
            <MapPin size={14} />
            {task.location}
          </span>
        )}
      </div>

      <div className="flex flex-wrap gap-2 mt-3">
        <WeatherBadge weather={weather} loading={weatherLoading} />

        {task.fileUrl && (
          <a
            href={task.fileUrl}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-medium"
          >
            <Paperclip size={14} />
            {task.fileName || "Attachment"}
          </a>
        )}
      </div>
    </article>
  );
}