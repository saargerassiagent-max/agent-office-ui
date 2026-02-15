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

interface OfficeLayoutProps {
  agents: Agent[];
  selectedAgentId?: string;
  onAgentSelect: (agentId: string) => void;
}

export default function OfficeLayout({ agents, selectedAgentId, onAgentSelect }: OfficeLayoutProps) {
  // Calculate isometric positions for desks
  const getDeskPosition = (index: number) => {
    const cols = 3;
    const row = Math.floor(index / cols);
    const col = index % cols;
    return {
      x: col * 180 + 100,
      y: row * 140 + 80,
    };
  };

  // Generate message line between agents
  const MessageLines = () => {
    const lines = [];
    const workingAgents = agents.filter(a => a.status === "working");
    
    for (let i = 0; i < workingAgents.length - 1; i++) {
      const fromAgent = workingAgents[i];
      const toAgent = workingAgents[i + 1];
      const fromIdx = agents.findIndex(a => a.id === fromAgent.id);
      const toIdx = agents.findIndex(a => a.id === toAgent.id);
      const fromPos = getDeskPosition(fromIdx);
      const toPos = getDeskPosition(toIdx);

      lines.push(
        <motion.div
          key={`line-${fromAgent.id}-${toAgent.id}`}
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 0.6 }}
          transition={{ duration: 1.5, delay: 0.5 }}
          className="absolute pointer-events-none"
          style={{
            left: fromPos.x + 60,
            top: fromPos.y + 40,
            width: Math.sqrt(Math.pow(toPos.x - fromPos.x, 2) + Math.pow(toPos.y - fromPos.y, 2)),
            height: 2,
            background: `linear-gradient(90deg, ${fromAgent.color}, ${toAgent.color})`,
            transform: `rotate(${Math.atan2(toPos.y - fromPos.y, toPos.x - fromPos.x)}rad)`,
            transformOrigin: "left center",
          }}
        >
          <motion.div
            animate={{ x: [0, "100%", 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="absolute right-0 w-2 h-2 rounded-full"
            style={{ backgroundColor: toAgent.color, boxShadow: `0 0 10px ${toAgent.color}` }}
          />
        </motion.div>
      );
    }
    return lines;
  };

  return (
    <div className="relative w-full h-full min-h-[500px] bg-slate-900/50 rounded-2xl overflow-hidden border border-slate-800">
      {/* Background grid */}
      <div 
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: `
            linear-gradient(to right, #334155 1px, transparent 1px),
            linear-gradient(to bottom, #334155 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px',
        }}
      />

      {/* Isometric floor effect */}
      <div 
        className="absolute inset-0 opacity-10"
        style={{
          background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
        }}
      />

      {/* Office walls hint */}
      <div className="absolute top-0 left-0 right-0 h-16 bg-gradient-to-b from-slate-800/30 to-transparent" />

      {/* Message lines between agents */}
      <MessageLines />

      {/* Desk positions */}
      {agents.map((agent, index) => {
        const pos = getDeskPosition(index);
        const isSelected = selectedAgentId === agent.id;

        return (
          <motion.div
            key={agent.id}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.1 }}
            className="absolute cursor-pointer"
            style={{ left: pos.x, top: pos.y }}
            onClick={() => onAgentSelect(agent.id)}
          >
            {/* Desk base */}
            <motion.div
              whileHover={{ y: -2 }}
              className={`
                relative w-32 h-24 rounded-lg transition-all duration-300
                ${isSelected ? "ring-2 ring-cyan-400" : ""}
              `}
              style={{
                backgroundColor: `${agent.color}20`,
                border: `2px solid ${agent.color}40`,
                boxShadow: isSelected 
                  ? `0 0 30px ${agent.color}40, inset 0 0 20px ${agent.color}20`
                  : `0 0 15px ${agent.color}20`,
              }}
            >
              {/* Desk top */}
              <div 
                className="absolute -top-3 left-2 right-2 h-4 rounded-sm"
                style={{ 
                  backgroundColor: `${agent.color}60`,
                  transform: 'perspective(100px) rotateX(30deg)',
                  boxShadow: `0 4px 15px ${agent.color}30`,
                }}
              />

              {/* Agent avatar on desk */}
              <motion.div
                className="absolute -top-8 left-1/2 -translate-x-1/2 w-12 h-12 rounded-xl flex items-center justify-center text-xl"
                style={{ 
                  backgroundColor: `${agent.color}40`,
                  border: `2px solid ${agent.color}`,
                  boxShadow: `0 0 20px ${agent.color}60`,
                }}
                animate={agent.status === "thinking" ? { scale: [1, 1.1, 1] } : {}}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                {agent.avatar}
              </motion.div>

              {/* Agent name plate */}
              <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap">
                <span className="text-xs font-medium" style={{ color: agent.color }}>
                  {agent.name}
                </span>
              </div>

              {/* Status indicator on desk */}
              <motion.div
                className="absolute top-2 right-2 w-2.5 h-2.5 rounded-full"
                style={{
                  backgroundColor: agent.status === "working" ? "#22c55e" : 
                                   agent.status === "thinking" ? "#eab308" : "#6b7280",
                  boxShadow: `0 0 10px ${
                    agent.status === "working" ? "#22c55e" : 
                    agent.status === "thinking" ? "#eab308" : "#6b7280"
                  }`,
                }}
                animate={
                  agent.status === "working" ? { scale: [1, 1.3, 1] } :
                  agent.status === "thinking" ? { scale: [1, 1.2, 1], opacity: [1, 0.6, 1] } :
                  { opacity: 0.5 }
                }
                transition={{ duration: agent.status === "thinking" ? 1.5 : 1, repeat: Infinity }}
              />
            </motion.div>
          </motion.div>
        );
      })}

      {/* Decorative elements */}
      <div className="absolute bottom-4 right-4 flex gap-2">
        <div className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse" />
        <div className="w-2 h-2 rounded-full bg-purple-500 animate-pulse" style={{ animationDelay: '0.5s' }} />
        <div className="w-2 h-2 rounded-full bg-pink-500 animate-pulse" style={{ animationDelay: '1s' }} />
      </div>
    </div>
  );
}
