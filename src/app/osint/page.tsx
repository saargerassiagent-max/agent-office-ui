"use client";

import { useState, useEffect } from "react";

interface Entity {
  id: number;
  name: string;
  type: "person" | "company" | "domain" | "property" | "other";
  tags: string[];
  notes: string;
  property_data?: {
    address?: string;
    price?: string;
    sqm?: string;
    rooms?: string;
    floor?: string;
    year_built?: string;
    property_type?: string;
    location?: string;
    listing_date?: string;
    source?: string;
    status?: string;
  };
  created_at: string;
  updated_at: string;
}

interface Finding {
  id: number;
  entity_id: number;
  title: string;
  content: string;
  source: string;
  url: string;
  tags: string[];
  created_at: string;
}

const API_BASE = "http://localhost:5000";

export default function OsintTracker() {
  const [entities, setEntities] = useState<Entity[]>([]);
  const [selectedEntity, setSelectedEntity] = useState<Entity | null>(null);
  const [findings, setFindings] = useState<Finding[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddEntity, setShowAddEntity] = useState(false);
  const [showAddFinding, setShowAddFinding] = useState(false);
  const [filter, setFilter] = useState<"all" | "person" | "company" | "domain" | "property">("all");

  // Form states
  const [newEntity, setNewEntity] = useState({ 
    name: "", 
    type: "person" as const, 
    tags: "", 
    notes: "",
    property_data: {
      address: "",
      price: "",
      sqm: "",
      rooms: "",
      floor: "",
      year_built: "",
      property_type: "",
      location: "",
      listing_date: "",
      source: "",
      status: "for_sale"
    }
  });
  const [newFinding, setNewFinding] = useState({ title: "", content: "", source: "", url: "", tags: "" });

  useEffect(() => {
    fetchEntities();
  }, []);

  const fetchEntities = async () => {
    try {
      const res = await fetch(`${API_BASE}/entities`);
      const data = await res.json();
      setEntities(data);
      setLoading(false);
    } catch (err) {
      console.error("Failed to fetch entities:", err);
      setLoading(false);
    }
  };

  const selectEntity = async (entity: Entity) => {
    setSelectedEntity(entity);
    try {
      const res = await fetch(`${API_BASE}/entities/${entity.id}/findings`);
      const data = await res.json();
      setFindings(data);
    } catch (err) {
      console.error("Failed to fetch findings:", err);
      setFindings([]);
    }
  };

  const addEntity = async () => {
    if (!newEntity.name.trim()) return;
    try {
      const res = await fetch(`${API_BASE}/entities`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newEntity.name,
          type: newEntity.type,
          tags: newEntity.tags.split(",").map(t => t.trim()).filter(Boolean),
          notes: newEntity.notes,
          property_data: newEntity.type === "property" ? newEntity.property_data : {},
        }),
      });
      if (res.ok) {
        setNewEntity({ 
          name: "", 
          type: "person", 
          tags: "", 
          notes: "",
          property_data: {
            address: "",
            price: "",
            sqm: "",
            rooms: "",
            floor: "",
            year_built: "",
            property_type: "",
            location: "",
            listing_date: "",
            source: "",
            status: "for_sale"
          }
        });
        setShowAddEntity(false);
        fetchEntities();
      }
    } catch (err) {
      console.error("Failed to add entity:", err);
    }
  };

  const addFinding = async () => {
    if (!newFinding.title.trim() || !selectedEntity) return;
    try {
      const res = await fetch(`${API_BASE}/entities/${selectedEntity.id}/findings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newFinding.title,
          content: newFinding.content,
          source: newFinding.source,
          url: newFinding.url,
          tags: newFinding.tags.split(",").map(t => t.trim()).filter(Boolean),
        }),
      });
      if (res.ok) {
        setNewFinding({ title: "", content: "", source: "", url: "", tags: "" });
        setShowAddFinding(false);
        selectEntity(selectedEntity);
      }
    } catch (err) {
      console.error("Failed to add finding:", err);
    }
  };

  const deleteEntity = async (id: number) => {
    if (!confirm("Delete this entity and all its findings?")) return;
    try {
      await fetch(`${API_BASE}/entities/${id}`, { method: "DELETE" });
      setSelectedEntity(null);
      fetchEntities();
    } catch (err) {
      console.error("Failed to delete entity:", err);
    }
  };

  const filteredEntities = filter === "all" ? entities : entities.filter(e => e.type === filter);

  const typeColors: Record<string, string> = {
    person: "#22d3ee",
    company: "#a78bfa",
    domain: "#34d399",
    property: "#f59e0b",
    other: "#94a3b8",
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-cyan-400 text-xl">Loading OSINT Tracker...</div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100">
      {/* Entity List Panel */}
      <div className="w-80 border-r border-slate-800 flex flex-col">
        <div className="p-4 border-b border-slate-800">
          <h1 className="text-xl font-bold text-cyan-400 mb-4">🎯 OSINT Tracker</h1>
          <button
            onClick={() => setShowAddEntity(true)}
            className="w-full bg-cyan-600 hover:bg-cyan-500 text-white py-2 px-4 rounded-lg transition-colors"
          >
            + Add Entity
          </button>
        </div>

        {/* Filters */}
        <div className="p-3 border-b border-slate-800 flex gap-2 flex-wrap">
          {["all", "person", "company", "domain", "property"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f as any)}
              className={`px-3 py-1 rounded-full text-sm ${
                filter === f ? "bg-cyan-600" : "bg-slate-800 hover:bg-slate-700"
              }`}
            >
              {f === "all" ? "All" : f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        {/* Entity List */}
        <div className="flex-1 overflow-y-auto">
          {filteredEntities.map((entity) => (
            <div
              key={entity.id}
              onClick={() => selectEntity(entity)}
              className={`p-4 border-b border-slate-800 cursor-pointer hover:bg-slate-800 transition-colors ${
                selectedEntity?.id === entity.id ? "bg-slate-800" : ""
              }`}
            >
              <div className="flex items-center gap-2">
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: typeColors[entity.type] }}
                />
                <span className="font-medium">{entity.name}</span>
              </div>
              <div className="text-slate-400 text-sm mt-1 capitalize">{entity.type}</div>
              {entity.tags.length > 0 && (
                <div className="flex gap-1 mt-2 flex-wrap">
                  {entity.tags.map((tag, i) => (
                    <span key={i} className="text-xs bg-slate-700 px-2 py-0.5 rounded">
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
          {filteredEntities.length === 0 && (
            <div className="p-4 text-slate-500 text-center">No entities yet</div>
          )}
        </div>
      </div>

      {/* Detail Panel */}
      <div className="flex-1 flex flex-col">
        {selectedEntity ? (
          <>
            {/* Entity Header */}
            <div className="p-6 border-b border-slate-800">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold">{selectedEntity.name}</h2>
                  <span
                    className="inline-block px-2 py-1 rounded text-sm mt-2"
                    style={{ backgroundColor: typeColors[selectedEntity.type] + "20", color: typeColors[selectedEntity.type] }}
                  >
                    {selectedEntity.type}
                  </span>
                </div>
                <button
                  onClick={() => deleteEntity(selectedEntity.id)}
                  className="bg-red-900 hover:bg-red-800 text-red-200 px-4 py-2 rounded-lg"
                >
                  Delete
                </button>
              </div>
              {selectedEntity.notes && (
                <p className="text-slate-400 mt-4">{selectedEntity.notes}</p>
              )}
              
              {/* Property Details Display */}
              {selectedEntity.type === "property" && selectedEntity.property_data && Object.keys(selectedEntity.property_data).length > 0 && (
                <div className="mt-4 bg-slate-800 p-4 rounded-lg">
                  <h4 className="text-sm font-semibold text-amber-400 mb-3">Property Details</h4>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    {selectedEntity.property_data.address && (
                      <div><span className="text-slate-500">Address:</span> <span className="text-slate-200">{selectedEntity.property_data.address}</span></div>
                    )}
                    {selectedEntity.property_data.location && (
                      <div><span className="text-slate-500">Location:</span> <span className="text-slate-200">{selectedEntity.property_data.location}</span></div>
                    )}
                    {selectedEntity.property_data.price && (
                      <div><span className="text-slate-500">Price:</span> <span className="text-green-400 font-semibold">{selectedEntity.property_data.price}</span></div>
                    )}
                    {selectedEntity.property_data.status && (
                      <div><span className="text-slate-500">Status:</span> 
                        <span className={`ml-1 px-2 py-0.5 rounded text-xs ${
                          selectedEntity.property_data.status === 'for_sale' ? 'bg-green-900 text-green-200' :
                          selectedEntity.property_data.status === 'for_rent' ? 'bg-blue-900 text-blue-200' :
                          'bg-gray-700 text-gray-300'
                        }`}>
                          {selectedEntity.property_data.status.replace('_', ' ')}
                        </span>
                      </div>
                    )}
                    {selectedEntity.property_data.property_type && (
                      <div><span className="text-slate-500">Type:</span> <span className="text-slate-200 capitalize">{selectedEntity.property_data.property_type}</span></div>
                    )}
                    {selectedEntity.property_data.sqm && (
                      <div><span className="text-slate-500">Area:</span> <span className="text-slate-200">{selectedEntity.property_data.sqm} sqm</span></div>
                    )}
                    {selectedEntity.property_data.rooms && (
                      <div><span className="text-slate-500">Rooms:</span> <span className="text-slate-200">{selectedEntity.property_data.rooms}</span></div>
                    )}
                    {selectedEntity.property_data.floor && (
                      <div><span className="text-slate-500">Floor:</span> <span className="text-slate-200">{selectedEntity.property_data.floor}</span></div>
                    )}
                    {selectedEntity.property_data.year_built && (
                      <div><span className="text-slate-500">Built:</span> <span className="text-slate-200">{selectedEntity.property_data.year_built}</span></div>
                    )}
                    {selectedEntity.property_data.source && (
                      <div><span className="text-slate-500">Source:</span> <span className="text-slate-200">{selectedEntity.property_data.source}</span></div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Findings */}
            <div className="flex-1 overflow-y-auto p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Findings ({findings.length})</h3>
                <button
                  onClick={() => setShowAddFinding(true)}
                  className="bg-purple-600 hover:bg-purple-500 text-white px-4 py-2 rounded-lg"
                >
                  + Add Finding
                </button>
              </div>

              <div className="space-y-4">
                {findings.map((finding) => (
                  <div key={finding.id} className="bg-slate-900 p-4 rounded-lg border border-slate-800">
                    <h4 className="font-semibold">{finding.title}</h4>
                    {finding.content && <p className="text-slate-400 mt-2">{finding.content}</p>}
                    {finding.source && (
                      <div className="text-sm text-slate-500 mt-2">
                        Source: {finding.url ? <a href={finding.url} className="text-cyan-400 hover:underline">{finding.source}</a> : finding.source}
                      </div>
                    )}
                    {finding.tags.length > 0 && (
                      <div className="flex gap-1 mt-2">
                        {finding.tags.map((tag, i) => (
                          <span key={i} className="text-xs bg-purple-900 text-purple-200 px-2 py-0.5 rounded">
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                    <div className="text-xs text-slate-600 mt-2">
                      {new Date(finding.created_at).toLocaleString()}
                    </div>
                  </div>
                ))}
                {findings.length === 0 && (
                  <div className="text-slate-500 text-center py-8">No findings yet</div>
                )}
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-slate-500">
            Select an entity to view details
          </div>
        )}
      </div>

      {/* Add Entity Modal */}
      {showAddEntity && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-slate-900 p-6 rounded-lg w-[480px] border border-slate-700 max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold mb-4">Add Entity</h3>
            <input
              type="text"
              placeholder="Name"
              value={newEntity.name}
              onChange={(e) => setNewEntity({ ...newEntity, name: e.target.value })}
              className="w-full bg-slate-800 border border-slate-700 rounded px-3 py-2 mb-3"
            />
            <select
              value={newEntity.type}
              onChange={(e) => setNewEntity({ ...newEntity, type: e.target.value as any })}
              className="w-full bg-slate-800 border border-slate-700 rounded px-3 py-2 mb-3"
            >
              <option value="person">Person</option>
              <option value="company">Company</option>
              <option value="domain">Domain</option>
              <option value="property">Property</option>
              <option value="other">Other</option>
            </select>
            
            {/* Property-specific fields */}
            {newEntity.type === "property" && (
              <div className="bg-slate-800 p-3 rounded mb-3 space-y-2">
                <div className="text-sm font-semibold text-amber-400 mb-2">Property Details</div>
                <input
                  type="text"
                  placeholder="Address"
                  value={newEntity.property_data.address}
                  onChange={(e) => setNewEntity({ ...newEntity, property_data: { ...newEntity.property_data, address: e.target.value } })}
                  className="w-full bg-slate-700 border border-slate-600 rounded px-3 py-2 mb-2"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Price"
                    value={newEntity.property_data.price}
                    onChange={(e) => setNewEntity({ ...newEntity, property_data: { ...newEntity.property_data, price: e.target.value } })}
                    className="bg-slate-700 border border-slate-600 rounded px-3 py-2"
                  />
                  <select
                    value={newEntity.property_data.status}
                    onChange={(e) => setNewEntity({ ...newEntity, property_data: { ...newEntity.property_data, status: e.target.value } })}
                    className="bg-slate-700 border border-slate-600 rounded px-3 py-2"
                  >
                    <option value="for_sale">For Sale</option>
                    <option value="for_rent">For Rent</option>
                    <option value="sold">Sold</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Area (sqm)"
                    value={newEntity.property_data.sqm}
                    onChange={(e) => setNewEntity({ ...newEntity, property_data: { ...newEntity.property_data, sqm: e.target.value } })}
                    className="bg-slate-700 border border-slate-600 rounded px-3 py-2"
                  />
                  <input
                    type="text"
                    placeholder="Rooms"
                    value={newEntity.property_data.rooms}
                    onChange={(e) => setNewEntity({ ...newEntity, property_data: { ...newEntity.property_data, rooms: e.target.value } })}
                    className="bg-slate-700 border border-slate-600 rounded px-3 py-2"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Floor"
                    value={newEntity.property_data.floor}
                    onChange={(e) => setNewEntity({ ...newEntity, property_data: { ...newEntity.property_data, floor: e.target.value } })}
                    className="bg-slate-700 border border-slate-600 rounded px-3 py-2"
                  />
                  <input
                    type="text"
                    placeholder="Year Built"
                    value={newEntity.property_data.year_built}
                    onChange={(e) => setNewEntity({ ...newEntity, property_data: { ...newEntity.property_data, year_built: e.target.value } })}
                    className="bg-slate-700 border border-slate-600 rounded px-3 py-2"
                  />
                </div>
                <select
                  value={newEntity.property_data.property_type}
                  onChange={(e) => setNewEntity({ ...newEntity, property_data: { ...newEntity.property_data, property_type: e.target.value } })}
                  className="w-full bg-slate-700 border border-slate-600 rounded px-3 py-2"
                >
                  <option value="">Property Type</option>
                  <option value="apartment">Apartment</option>
                  <option value="house">House</option>
                  <option value="villa">Villa</option>
                  <option value="commercial">Commercial</option>
                </select>
                <input
                  type="text"
                  placeholder="Location (city, neighborhood)"
                  value={newEntity.property_data.location}
                  onChange={(e) => setNewEntity({ ...newEntity, property_data: { ...newEntity.property_data, location: e.target.value } })}
                  className="w-full bg-slate-700 border border-slate-600 rounded px-3 py-2"
                />
                <input
                  type="text"
                  placeholder="Source"
                  value={newEntity.property_data.source}
                  onChange={(e) => setNewEntity({ ...newEntity, property_data: { ...newEntity.property_data, source: e.target.value } })}
                  className="w-full bg-slate-700 border border-slate-600 rounded px-3 py-2"
                />
              </div>
            )}
            
            <input
              type="text"
              placeholder="Tags (comma separated)"
              value={newEntity.tags}
              onChange={(e) => setNewEntity({ ...newEntity, tags: e.target.value })}
              className="w-full bg-slate-800 border border-slate-700 rounded px-3 py-2 mb-3"
            />
            <textarea
              placeholder="Notes"
              value={newEntity.notes}
              onChange={(e) => setNewEntity({ ...newEntity, notes: e.target.value })}
              className="w-full bg-slate-800 border border-slate-700 rounded px-3 py-2 mb-4 h-24"
            />
            <div className="flex gap-2">
              <button onClick={addEntity} className="flex-1 bg-cyan-600 hover:bg-cyan-500 py-2 rounded">
                Add
              </button>
              <button onClick={() => setShowAddEntity(false)} className="flex-1 bg-slate-700 hover:bg-slate-600 py-2 rounded">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Finding Modal */}
      {showAddFinding && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-slate-900 p-6 rounded-lg w-[480px] border border-slate-700">
            <h3 className="text-xl font-bold mb-4">Add Finding</h3>
            <input
              type="text"
              placeholder="Title"
              value={newFinding.title}
              onChange={(e) => setNewFinding({ ...newFinding, title: e.target.value })}
              className="w-full bg-slate-800 border border-slate-700 rounded px-3 py-2 mb-3"
            />
            <textarea
              placeholder="Content"
              value={newFinding.content}
              onChange={(e) => setNewFinding({ ...newFinding, content: e.target.value })}
              className="w-full bg-slate-800 border border-slate-700 rounded px-3 py-2 mb-3 h-24"
            />
            <div className="flex gap-2 mb-3">
              <input
                type="text"
                placeholder="Source"
                value={newFinding.source}
                onChange={(e) => setNewFinding({ ...newFinding, source: e.target.value })}
                className="flex-1 bg-slate-800 border border-slate-700 rounded px-3 py-2"
              />
              <input
                type="text"
                placeholder="URL"
                value={newFinding.url}
                onChange={(e) => setNewFinding({ ...newFinding, url: e.target.value })}
                className="flex-1 bg-slate-800 border border-slate-700 rounded px-3 py-2"
              />
            </div>
            <input
              type="text"
              placeholder="Tags (comma separated)"
              value={newFinding.tags}
              onChange={(e) => setNewFinding({ ...newFinding, tags: e.target.value })}
              className="w-full bg-slate-800 border border-slate-700 rounded px-3 py-2 mb-4"
            />
            <div className="flex gap-2">
              <button onClick={addFinding} className="flex-1 bg-purple-600 hover:bg-purple-500 py-2 rounded">
                Add
              </button>
              <button onClick={() => setShowAddFinding(false)} className="flex-1 bg-slate-700 hover:bg-slate-600 py-2 rounded">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
