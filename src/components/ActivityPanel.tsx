"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

export interface ActivityLog {
  id: string;
  agentId: string;
  agentName: string;
  agentColor: string;
  action: string;
  timestamp: Date;
}

interface ActivityPanelProps {
  logs: ActivityLog[];
}

export default function ActivityPanel({ logs }: ActivityPanelProps) {
  const [filter, setFilter] = useState<"all" | "agent">("all");
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom on new logs
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  const filteredLogs = filter === "all" || !selectedAgentId
    ? logs
    : logs.filter(log => log.agentId === selectedAgentId);

  const uniqueAgents = Array.from(
    new Map(logs.map(log => [log.agentId, { id: log.agentId, name: log.agentName, color: log.agentColor }])).values()
  );

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString("en-US", { 
      hour12: false, 
      hour: "2-digit", 
      minute: "2-digit", 
      second: "2-digit" 
    });
  };

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm border-t border-slate-700 h-64 flex flex-col">
      {/* Header */}
      <div className="px-4 py-2 border-b border-slate-700 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-white">Activity Log</span>
          <span className="text-xs text-slate-500">({filteredLogs.length} events)</span>
        </div>
        
        <div className="flex items-center gap-2">
          {/* Agent filter */}
          <select
            value={selectedAgentId || ""}
            onChange={(e) => {
              setSelectedAgentId(e.target.value || null);
              setFilter(e.target.value ? "agent" : "all");
            }}
            className="bg-slate-700 border border-slate-600 text-xs text-white rounded-lg px-2 py-1 outline-none focus:border-cyan-400"
          >
            <option value="">All Agents</option>
            {uniqueAgents.map(agent => (
              <option key={agent.id} value={agent.id}>{agent.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Log list */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-2 space-y-1">
        <AnimatePresence initial={false}>
          {filteredLogs.slice().reverse().map((log, index) => (
            <motion.div
              key={log.id}
              initial={{ opacity: 0, y: -10, height: 0 }}
              animate={{ opacity: 1, y: 0, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="flex items-start gap-3 px-3 py-2 rounded-lg hover:bg-slate-700/30 transition-colors"
            >
              {/* Timestamp */}
              <span className="text-xs text-slate-500 font-mono shrink-0">
                {formatTime(log.timestamp)}
              </span>

              {/* Agent indicator */}
              <motion.div
                className="w-2 h-2 rounded-full mt-1.5 shrink-0"
                style={{ 
                  backgroundColor: log.agentColor,
                  boxShadow: `0 0 8px ${log.agentColor}`,
                }}
              />

              {/* Agent name */}
              <span 
                className="text-xs font-medium shrink-0"
                style={{ color: log.agentColor }}
              >
                {log.agentName}
              </span>

              {/* Action */}
              <span className="text-xs text-slate-300">
                {log.action}
              </span>
            </motion.div>
          ))}
        </AnimatePresence>

        {filteredLogs.length === 0 && (
          <div className="flex items-center justify-center h-full text-slate-500 text-sm">
            No activity yet
          </div>
        )}
      </div>

      {/* Live indicator */}
      <div className="px-4 py-1.5 border-t border-slate-700 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          <span className="text-xs text-slate-500">Live</span>
        </div>
        <span className="text-xs text-slate-600">
          Socket: Connected
        </span>
      </div>
    </div>
  );
}
