'use client';

import { useState } from 'react';
import type { CharacterReference } from '@/types';

interface CharacterManagerProps {
  characters: CharacterReference[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onRefresh: () => void;
}

export default function CharacterManager({
  characters,
  selectedId,
  onSelect,
  onRefresh,
}: CharacterManagerProps) {
  const [newName, setNewName] = useState('');
  const [newStyle, setNewStyle] = useState('');
  const [creating, setCreating] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const handleCreate = async () => {
    if (!newName.trim()) return;
    setCreating(true);
    try {
      const res = await fetch('/api/character/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newName, styleDescriptor: newStyle }),
      });
      const data = await res.json();
      if (data.id) {
        onSelect(data.id);
        onRefresh();
        setNewName('');
        setNewStyle('');
        setShowForm(false);
      }
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    await fetch(`/api/character/${id}`, { method: 'DELETE' });
    if (selectedId === id) onSelect(null);
    onRefresh();
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-300">Characters</h3>
        <button
          onClick={() => setShowForm(!showForm)}
          className="rounded px-2 py-1 text-xs bg-blue-600 hover:bg-blue-700 text-white"
        >
          + New
        </button>
      </div>

      {showForm && (
        <div className="rounded-lg border border-gray-600 bg-gray-800 p-3 flex flex-col gap-2">
          <input
            className="rounded border border-gray-600 bg-gray-700 px-2 py-1 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:border-blue-500"
            placeholder="Character name"
            value={newName}
            onChange={e => setNewName(e.target.value)}
          />
          <textarea
            className="rounded border border-gray-600 bg-gray-700 px-2 py-1 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:border-blue-500 resize-none"
            rows={2}
            placeholder="Style description (e.g., young woman, short dark hair, red jacket)"
            value={newStyle}
            onChange={e => setNewStyle(e.target.value)}
          />
          <div className="flex gap-2">
            <button
              onClick={handleCreate}
              disabled={creating || !newName.trim()}
              className="flex-1 rounded bg-blue-600 hover:bg-blue-700 px-3 py-1 text-sm text-white disabled:opacity-50"
            >
              {creating ? 'Creating...' : 'Create'}
            </button>
            <button
              onClick={() => setShowForm(false)}
              className="rounded border border-gray-600 px-3 py-1 text-sm text-gray-300 hover:bg-gray-700"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-1 max-h-64 overflow-y-auto">
        <button
          onClick={() => onSelect(null)}
          className={`rounded px-3 py-2 text-sm text-left transition-colors ${
            selectedId === null
              ? 'bg-gray-600 text-white'
              : 'text-gray-400 hover:bg-gray-700 hover:text-white'
          }`}
        >
          No character (freestyle)
        </button>
        {characters.map(char => (
          <div
            key={char.id}
            onClick={() => onSelect(char.id)}
            className={`group flex items-center justify-between rounded px-3 py-2 text-sm cursor-pointer transition-colors ${
              selectedId === char.id
                ? 'bg-blue-700 text-white'
                : 'text-gray-300 hover:bg-gray-700'
            }`}
          >
            <div>
              <div className="font-medium">{char.name}</div>
              <div className="text-xs opacity-60 truncate max-w-[180px]">
                {char.referenceImages.length} ref image{char.referenceImages.length !== 1 ? 's' : ''}
              </div>
            </div>
            <button
              onClick={e => handleDelete(char.id, e)}
              className="hidden group-hover:block text-red-400 hover:text-red-300 px-1"
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
