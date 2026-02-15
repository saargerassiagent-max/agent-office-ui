"use client";

import { useState, useEffect } from "react";
import Sidebar, { Agent } from "@/components/Sidebar";
import OfficeLayout from "@/components/OfficeLayout";
import ActivityPanel, { ActivityLog } from "@/components/ActivityPanel";

// Map backend status to frontend status
const mapStatus = (status: string): "working" | "thinking" | "idle" => {
  if (status === "busy" || status === "online") return "working";
  if (status === "away") return "thinking";
  return "idle";
};

// Colors for agents
const agentColors: Record<string, string> = {
  main: "#22d3ee",   // cyan
  cto: "#a78bfa",    // violet
  cpo: "#f472b6",    // pink
  cfo: "#34d399",    // emerald
  forge: "#fbbf24",  // amber
  backend: "#60a5fa", // blue
  frontend: "#f87171", // red
  devops: "#4ade80",  // green
  data: "#c084fc",    // purple
  support: "#fb923c", // orange
  sales: "#22d3ee",  // cyan
};

export default function Home() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [activity, setActivity] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedAgentId, setSelectedAgentId] = useState<string | undefined>(undefined);
  const [filterStatus, setFilterStatus] = useState<"all" | "working" | "thinking" | "idle">("all");

  useEffect(() => {
    // Fetch agents from backend
    fetch("http://localhost:3001/api/agents")
      .then((res) => res.json())
      .then((data) => {
        const mappedAgents: Agent[] = data.map((agent: any) => ({
          id: agent.id,
          name: agent.name,
          role: agent.role,
          avatar: agent.emoji,
          status: mapStatus(agent.status),
          currentTask: agent.currentTask || "Ready",
          color: agentColors[agent.id] || "#22d3ee",
        }));
        setAgents(mappedAgents);
        setLoading(false);
        
        // Generate initial activity logs
        const logs: ActivityLog[] = mappedAgents.slice(0, 5).map((agent, index) => ({
          id: `log-${index}`,
          agentId: agent.id,
          agentName: agent.name,
          agentColor: agent.color,
          action: "is online and ready",
          timestamp: new Date(Date.now() - index * 60000),
        }));
        setActivity(logs);
      })
      .catch((err) => {
        console.error("Failed to fetch agents:", err);
        setError("Failed to connect to backend at localhost:3001");
        setLoading(false);
      });
  }, []);

  const handleAgentSelect = (agentId: string) => {
    setSelectedAgentId(agentId);
  };

  const handleFilterChange = (status: "all" | "working" | "thinking" | "idle") => {
    setFilterStatus(status);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-cyan-400 text-xl">Loading agents...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-red-400 text-xl">{error}</div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-slate-950">
      <Sidebar 
        agents={agents} 
        selectedAgentId={selectedAgentId} 
        onAgentSelect={handleAgentSelect}
        filterStatus={filterStatus}
        onFilterChange={handleFilterChange}
      />
      <main className="flex-1 flex flex-col">
        <OfficeLayout 
          agents={agents} 
          selectedAgentId={selectedAgentId}
          onAgentSelect={handleAgentSelect}
        />
        <ActivityPanel logs={activity} />
      </main>
    </div>
  );
}
