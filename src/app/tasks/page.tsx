"use client";

import { useState, useEffect } from "react";

interface Task {
  id: number;
  parent_agent: string;
  sub_agent: string;
  task_type: string;
  description: string;
  status: string;
  iterations: number;
  code_snapshot: string;
  created_at: string;
  updated_at: string;
}

interface Review {
  id: number;
  task_id: number;
  reviewer: string;
  status: string;
  comments: string;
  code_snapshot: string;
  created_at: string;
}

const API_BASE = "http://localhost:5000";

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNewTask, setShowNewTask] = useState(false);
  const [showReview, setShowReview] = useState(false);
  const [newTask, setNewTask] = useState({ parent_agent: "backend", sub_agent: "", task_type: "feature", description: "", code_snapshot: "" });
  const [reviewComment, setReviewComment] = useState("");
  const [reviewStatus, setReviewStatus] = useState<"approved" | "changes_requested">("changes_requested");

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/tasks`);
      const data = await res.json();
      setTasks(data);
      setLoading(false);
    } catch (err) {
      console.error("Failed to fetch tasks:", err);
      setLoading(false);
    }
  };

  const selectTask = async (task: Task) => {
    setSelectedTask(task);
    try {
      const res = await fetch(`${API_BASE}/api/tasks/${task.id}`);
      const data = await res.json();
      setReviews(data.reviews || []);
    } catch (err) {
      console.error("Failed to fetch task details:", err);
      setReviews([]);
    }
  };

  const createTask = async () => {
    if (!newTask.description.trim()) return;
    try {
      const res = await fetch(`${API_BASE}/api/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newTask),
      });
      if (res.ok) {
        setNewTask({ parent_agent: "backend", sub_agent: "", task_type: "feature", description: "", code_snapshot: "" });
        setShowNewTask(false);
        fetchTasks();
      }
    } catch (err) {
      console.error("Failed to create task:", err);
    }
  };

  const submitReview = async () => {
    if (!selectedTask || !reviewComment.trim()) return;
    try {
      const res = await fetch(`${API_BASE}/api/tasks/${selectedTask.id}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reviewer: selectedTask.parent_agent,
          status: reviewStatus,
          comments: JSON.stringify([{ comment: reviewComment, severity: "medium" }]),
        }),
      });
      if (res.ok) {
        setReviewComment("");
        setShowReview(false);
        selectTask(selectedTask);
        fetchTasks();
      }
    } catch (err) {
      console.error("Failed to submit review:", err);
    }
  };

  const updateTaskStatus = async (taskId: number, status: string) => {
    try {
      await fetch(`${API_BASE}/api/tasks/${taskId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      fetchTasks();
      if (selectedTask?.id === taskId) {
        const res = await fetch(`${API_BASE}/api/tasks/${taskId}`);
        const data = await res.json();
        setSelectedTask(data);
      }
    } catch (err) {
      console.error("Failed to update task:", err);
    }
  };

  const statusColors: Record<string, string> = {
    pending: "#94a3b8",
    in_progress: "#fbbf24",
    reviewing: "#a78bfa",
    fixing: "#f472b6",
    completed: "#22d3ee",
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-cyan-400 text-xl">Loading tasks...</div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100">
      {/* Task List */}
      <div className="w-96 border-r border-slate-800 flex flex-col">
        <div className="p-4 border-b border-slate-800">
          <h1 className="text-xl font-bold text-cyan-400 mb-4">🔧 Task Board</h1>
          <button
            onClick={() => setShowNewTask(true)}
            className="w-full bg-cyan-600 hover:bg-cyan-500 text-white py-2 px-4 rounded-lg transition-colors"
          >
            + New Task
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {tasks.map((task) => (
            <div
              key={task.id}
              onClick={() => selectTask(task)}
              className={`p-4 border-b border-slate-800 cursor-pointer hover:bg-slate-800 transition-colors ${
                selectedTask?.id === task.id ? "bg-slate-800" : ""
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-medium">{task.parent_agent} → {task.sub_agent || "sub-agent"}</span>
                <span
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: statusColors[task.status] || "#94a3b8" }}
                />
              </div>
              <div className="text-slate-400 text-sm mt-1">{task.description.slice(0, 50)}...</div>
              <div className="flex gap-2 mt-2">
                <span className="text-xs bg-slate-700 px-2 py-0.5 rounded">{task.task_type}</span>
                <span className="text-xs bg-purple-900 text-purple-200 px-2 py-0.5 rounded">
                  iter {task.iterations}/3
                </span>
              </div>
            </div>
          ))}
          {tasks.length === 0 && (
            <div className="p-4 text-slate-500 text-center">No tasks yet</div>
          )}
        </div>
      </div>

      {/* Detail Panel */}
      <div className="flex-1 flex flex-col">
        {selectedTask ? (
          <>
            <div className="p-6 border-b border-slate-800">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold">{selectedTask.description}</h2>
                  <div className="flex gap-2 mt-2">
                    <span className="text-sm text-slate-400">Parent: {selectedTask.parent_agent}</span>
                    <span className="text-slate-600">|</span>
                    <span className="text-sm text-slate-400">Sub-agent: {selectedTask.sub_agent || "waiting"}</span>
                    <span className="text-slate-600">|</span>
                    <span className="text-sm text-slate-400">Type: {selectedTask.task_type}</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <span
                    className="px-3 py-1 rounded text-sm"
                    style={{ backgroundColor: statusColors[selectedTask.status] + "20", color: statusColors[selectedTask.status] }}
                  >
                    {selectedTask.status}
                  </span>
                </div>
              </div>

              {/* Code Snapshot */}
              {selectedTask.code_snapshot && (
                <div className="mt-4 p-4 bg-slate-900 rounded-lg border border-slate-700">
                  <h3 className="text-sm font-semibold text-slate-400 mb-2">Code</h3>
                  <pre className="text-xs overflow-x-auto text-green-400 whitespace-pre-wrap">
                    {selectedTask.code_snapshot.slice(0, 500)}
                  </pre>
                </div>
              )}
            </div>

            {/* Reviews */}
            <div className="flex-1 overflow-y-auto p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Reviews ({reviews.length})</h3>
                {selectedTask.status !== "completed" && (
                  <button
                    onClick={() => setShowReview(true)}
                    className="bg-purple-600 hover:bg-purple-500 text-white px-4 py-2 rounded-lg"
                  >
                    Add Review
                  </button>
                )}
              </div>

              <div className="space-y-4">
                {reviews.map((review) => (
                  <div key={review.id} className="bg-slate-900 p-4 rounded-lg border border-slate-800">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">{review.reviewer}</span>
                      <span
                        className={`px-2 py-0.5 rounded text-xs ${
                          review.status === "approved" ? "bg-green-900 text-green-200" : "bg-red-900 text-red-200"
                        }`}
                      >
                        {review.status}
                      </span>
                    </div>
                    {review.comments && (
                      <p className="text-slate-400 mt-2">{JSON.parse(review.comments)[0]?.comment}</p>
                    )}
                    <div className="text-xs text-slate-600 mt-2">
                      {new Date(review.created_at).toLocaleString()}
                    </div>
                  </div>
                ))}
                {reviews.length === 0 && (
                  <div className="text-slate-500 text-center py-8">No reviews yet</div>
                )}
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-slate-500">
            Select a task to view details
          </div>
        )}
      </div>

      {/* New Task Modal */}
      {showNewTask && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-slate-900 p-6 rounded-lg w-[480px] border border-slate-700">
            <h3 className="text-xl font-bold mb-4">New Task</h3>
            <select
              value={newTask.parent_agent}
              onChange={(e) => setNewTask({ ...newTask, parent_agent: e.target.value })}
              className="w-full bg-slate-800 border border-slate-700 rounded px-3 py-2 mb-3"
            >
              <option value="backend">Backend</option>
              <option value="frontend">Frontend</option>
              <option value="devops">DevOps</option>
            </select>
            <input
              type="text"
              placeholder="Sub-agent name (optional)"
              value={newTask.sub_agent}
              onChange={(e) => setNewTask({ ...newTask, sub_agent: e.target.value })}
              className="w-full bg-slate-800 border border-slate-700 rounded px-3 py-2 mb-3"
            />
            <select
              value={newTask.task_type}
              onChange={(e) => setNewTask({ ...newTask, task_type: e.target.value })}
              className="w-full bg-slate-800 border border-slate-700 rounded px-3 py-2 mb-3"
            >
              <option value="feature">Feature</option>
              <option value="bugfix">Bug Fix</option>
              <option value="refactor">Refactor</option>
            </select>
            <textarea
              placeholder="Task description"
              value={newTask.description}
              onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
              className="w-full bg-slate-800 border border-slate-700 rounded px-3 py-2 mb-3 h-24"
            />
            <textarea
              placeholder="Initial code (optional)"
              value={newTask.code_snapshot}
              onChange={(e) => setNewTask({ ...newTask, code_snapshot: e.target.value })}
              className="w-full bg-slate-800 border border-slate-700 rounded px-3 py-2 mb-4 h-32 font-mono text-xs"
            />
            <div className="flex gap-2">
              <button onClick={createTask} className="flex-1 bg-cyan-600 hover:bg-cyan-500 py-2 rounded">
                Create
              </button>
              <button onClick={() => setShowNewTask(false)} className="flex-1 bg-slate-700 hover:bg-slate-600 py-2 rounded">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Review Modal */}
      {showReview && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-slate-900 p-6 rounded-lg w-[480px] border border-slate-700">
            <h3 className="text-xl font-bold mb-4">Code Review</h3>
            <select
              value={reviewStatus}
              onChange={(e) => setReviewStatus(e.target.value as any)}
              className="w-full bg-slate-800 border border-slate-700 rounded px-3 py-2 mb-3"
            >
              <option value="changes_requested">Request Changes</option>
              <option value="approved">Approve</option>
            </select>
            <textarea
              placeholder="Review comment"
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded px-3 py-2 mb-4 h-32"
            />
            <div className="flex gap-2">
              <button onClick={submitReview} className="flex-1 bg-purple-600 hover:bg-purple-500 py-2 rounded">
                Submit Review
              </button>
              <button onClick={() => setShowReview(false)} className="flex-1 bg-slate-700 hover:bg-slate-600 py-2 rounded">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
