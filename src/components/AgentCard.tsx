"use client";

import { motion } from "framer-motion";
import type { Agent } from "./OfficeLayout";

interface AgentCardProps {
  agent: Agent;
  isSelected?: boolean;
  onClick?: () => void;
}

export default function AgentCard({ agent, isSelected, onClick }: AgentCardProps) {
  const statusColors = {
    idle: "bg-gray-500",
    working: "bg-green-500",
    thinking: "bg-yellow-400",
  };

  const statusGlow = {
    idle: "shadow-gray-500/50",
    working: "shadow-green-500/50",
    thinking: "shadow-yellow-400/50",
  };

  return (
    <motion.div
      whileHover={{ scale: 1.02, y: -2 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`
        relative p-4 rounded-xl cursor-pointer transition-all duration-300
        bg-slate-800/80 border-2 backdrop-blur-sm
        ${isSelected ? "border-cyan-400 shadow-lg shadow-cyan-400/30" : "border-slate-700 hover:border-slate-600"}
      `}
      style={{ boxShadow: `0 0 20px -5px ${agent.color}40` }}
    >
      {/* Status indicator */}
      <div className="absolute top-3 right-3">
        <motion.div
          animate={{
            scale: agent.status === "thinking" ? [1, 1.2, 1] : 1,
            opacity: agent.status === "idle" ? 0.5 : 1,
          }}
          transition={{
            duration: agent.status === "thinking" ? 1.5 : 0.5,
            repeat: agent.status === "thinking" ? Infinity : 0,
          }}
          className={`w-3 h-3 rounded-full ${statusColors[agent.status]} ${statusGlow[agent.status]} shadow-lg`}
        />
      </div>

      {/* Avatar */}
      <div className="flex items-center gap-3 mb-3">
        <motion.div
          className="w-12 h-12 rounded-lg flex items-center justify-center text-2xl"
          style={{ backgroundColor: `${agent.color}30` }}
          animate={agent.status === "working" ? { rotate: [0, 2, -2, 0] } : {}}
          transition={{ duration: 2, repeat: Infinity }}
        >
          {agent.avatar}
        </motion.div>
        <div>
          <h3 className="font-semibold text-white text-sm">{agent.name}</h3>
          <span className="text-xs text-slate-400">{agent.role}</span>
        </div>
      </div>

      {/* Current task */}
      <div className="space-y-1">
        <p className="text-xs text-slate-500 uppercase tracking-wider">Current Task</p>
        <p className="text-sm text-slate-200 line-clamp-2">{agent.currentTask}</p>
      </div>

      {/* Status label */}
      <div className="mt-3 flex items-center gap-2">
        <span className={`text-xs px-2 py-0.5 rounded-full ${
          agent.status === "working" ? "bg-green-500/20 text-green-400" :
          agent.status === "thinking" ? "bg-yellow-400/20 text-yellow-400" :
          "bg-gray-500/20 text-gray-400"
        }`}>
          {agent.status === "working" && "⚡ "}
          {agent.status === "thinking" && "💭 "}
          {agent.status === "idle" && "💤 "}
          {agent.status.charAt(0).toUpperCase() + agent.status.slice(1)}
        </span>
      </div>
    </motion.div>
  );
}
