"use client";

import { motion } from "framer-motion";

export interface Agent {
  id: string;
  name: string;
  role: string;
  avatar: string;
  status: "idle" | "working" | "thinking";
  currentTask: string;
  color: string;
}

interface SidebarProps {
  agents: Agent[];
  selectedAgentId?: string;
  onAgentSelect: (agentId: string) => void;
  filterStatus: "all" | "working" | "thinking" | "idle";
  onFilterChange: (status: "all" | "working" | "thinking" | "idle") => void;
}

export default function Sidebar({ agents, selectedAgentId, onAgentSelect, filterStatus, onFilterChange }: SidebarProps) {
  const filteredAgents = filterStatus === "all" 
    ? agents 
    : agents.filter(a => a.status === filterStatus);

  const statusCounts = {
    all: agents.length,
    working: agents.filter(a => a.status === "working").length,
    thinking: agents.filter(a => a.status === "thinking").length,
    idle: agents.filter(a => a.status === "idle").length,
  };

  const filterButtons: { status: "all" | "working" | "thinking" | "idle"; label: string; color: string }[] = [
    { status: "all", label: "All", color: "bg-slate-700" },
    { status: "working", label: "Working", color: "bg-green-500" },
    { status: "thinking", label: "Thinking", color: "bg-yellow-400" },
    { status: "idle", label: "Idle", color: "bg-gray-500" },
  ];

  return (
    <div className="w-72 bg-slate-800/50 backdrop-blur-sm border-r border-slate-700 flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-slate-700">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <span className="text-xl">🤖</span>
          Agent Office
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          {agents.length} agents online
        </p>
      </div>

      {/* Filters */}
      <div className="p-3 border-b border-slate-700">
        <div className="flex flex-wrap gap-2">
          {filterButtons.map(({ status, label, color }) => (
            <motion.button
              key={status}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onFilterChange(status)}
              className={`
                px-3 py-1.5 rounded-lg text-xs font-medium transition-all
                ${filterStatus === status 
                  ? "bg-cyan-500 text-white shadow-lg shadow-cyan-500/30" 
                  : "bg-slate-700 text-slate-300 hover:bg-slate-600"}
              `}
            >
              {label}
              <span className="ml-1.5 opacity-60">({statusCounts[status]})</span>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Agent list */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {filteredAgents.map((agent, index) => (
          <motion.div
            key={agent.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
            onClick={() => onAgentSelect(agent.id)}
            className={`
              p-3 rounded-xl cursor-pointer transition-all duration-200
              ${selectedAgentId === agent.id 
                ? "bg-slate-700 border-2 border-cyan-400/50 shadow-lg shadow-cyan-400/10" 
                : "bg-slate-800/50 border-2 border-transparent hover:bg-slate-700 hover:border-slate-600"}
            `}
          >
            <div className="flex items-center gap-3">
              {/* Avatar with status ring */}
              <div className="relative">
                <div 
                  className="w-10 h-10 rounded-lg flex items-center justify-center text-lg"
                  style={{ 
                    backgroundColor: `${agent.color}30`,
                    boxShadow: `0 0 15px ${agent.color}40`,
                  }}
                >
                  {agent.avatar}
                </div>
                {/* Status dot */}
                <motion.div
                  className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-slate-800"
                  style={{
                    backgroundColor: agent.status === "working" ? "#22c55e" : 
                                     agent.status === "thinking" ? "#eab308" : "#6b7280",
                  }}
                  animate={agent.status === "working" ? { scale: [1, 1.2, 1] } : {}}
                  transition={{ duration: 1, repeat: Infinity }}
                />
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <h3 className="font-medium text-white text-sm truncate">{agent.name}</h3>
                  <span className={`text-xs px-1.5 py-0.5 rounded ${
                    agent.status === "working" ? "bg-green-500/20 text-green-400" :
                    agent.status === "thinking" ? "bg-yellow-400/20 text-yellow-400" :
                    "bg-gray-500/20 text-gray-400"
                  }`}>
                    {agent.status === "working" && "⚡"}
                    {agent.status === "thinking" && "💭"}
                    {agent.status === "idle" && "💤"}
                  </span>
                </div>
                <p className="text-xs text-slate-400 truncate mt-0.5">{agent.currentTask}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Footer */}
      <div className="p-3 border-t border-slate-700">
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>Office Status</span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            Active
          </span>
        </div>
      </div>
    </div>
  );
}
