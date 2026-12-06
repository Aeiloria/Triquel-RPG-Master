import React, { useState } from 'react';
import { NPC } from '../types/npc';
import { playClickSound, playDiceRollSound } from '../utils/audio';
import {
  User,
  Search,
  Trash2,
  Copy,
  Check,
  Bot,
  MapPin,
  Sparkles,
  Shield,
  Quote,
  Eye,
  EyeOff,
  ExternalLink,
  Plus,
  FileCode,
  FileText,
} from 'lucide-react';

interface SavedNpcListProps {
  npcs: NPC[];
  onDeleteNpc: (npcId: string) => void;
  onSelectNpc?: (npc: NPC) => void;
  onOpenGenerator: () => void;
  isParchment?: boolean;
}

export const SavedNpcList: React.FC<SavedNpcListProps> = ({
  npcs,
  onDeleteNpc,
  onSelectNpc,
  onOpenGenerator,
  isParchment = false,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRole, setSelectedRole] = useState('all');
  const [inspectingNpc, setInspectingNpc] = useState<NPC | null>(null);
  const [showSecret, setShowSecret] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const roles = Array.from(new Set(npcs.map((n) => n.role))).sort();

  const filteredNpcs = npcs.filter((npc) => {
    const matchesRole = selectedRole === 'all' || npc.role === selectedRole;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      q === '' ||
      npc.name.toLowerCase().includes(q) ||
      npc.title.toLowerCase().includes(q) ||
      npc.role.toLowerCase().includes(q) ||
      npc.race.toLowerCase().includes(q) ||
      npc.location.toLowerCase().includes(q) ||
      npc.personalityTraits.some((t) => t.toLowerCase().includes(q));

    return matchesRole && matchesSearch;
  });

  const handleCopyMarkdown = (npc: NPC, e: React.MouseEvent) => {
    e.stopPropagation();
    const md = `### 👤 NPC: ${npc.name} (${npc.title})
- **Role:** ${npc.role}
- **Race & Alignment:** ${npc.race} • ${npc.alignment}
- **Location:** ${npc.location}
${npc.faction ? `- **Faction:** ${npc.faction}\n` : ''}
**Appearance:**
${npc.appearance}

**Personality Traits:**
${npc.personalityTraits.map((t) => `- ${t}`).join('\n')}

- **Quirk:** ${npc.quirk}
- **Flaw:** ${npc.flaw}
- **Motivation:** ${npc.motivation}
- **Secret (GM Only):** ${npc.secret}

**Dialogue Hook:**
> ${npc.dialogueHook}

${npc.questHook ? `**Adventure Hook:** ${npc.questHook}\n` : ''}
${npc.notes ? `**GM Notes:** ${npc.notes}\n` : ''}`;

    navigator.clipboard.writeText(md);
    setCopiedId(npc.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleExportAllJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(npcs, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `npc_roster_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div id="saved-npc-roster-container" className="space-y-5">
      {/* Search & Filter Header */}
      <div
        className={`p-4 rounded-2xl border shadow-md flex items-center justify-between flex-wrap gap-3 ${
          isParchment ? 'bg-[#fffdf9] border-[#d6c7ab]' : 'bg-stone-900/90 border-stone-800'
        }`}
      >
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-stone-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search saved NPCs by name, role, traits..."
              className={`pl-8 pr-3 py-1.5 text-xs rounded-xl border focus:outline-none w-56 sm:w-72 ${
                isParchment
                  ? 'bg-[#faf4e8] border-[#d5c7a9] text-[#231f1d] placeholder-[#8c7e6c]'
                  : 'bg-stone-950 border-stone-800 text-stone-200 placeholder-stone-500'
              }`}
            />
          </div>

          {roles.length > 0 && (
            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className={`text-xs px-3 py-1.5 rounded-xl border focus:outline-none cursor-pointer ${
                isParchment
                  ? 'bg-[#faf4e8] border-[#d5c7a9] text-[#231f1d]'
                  : 'bg-stone-950 border-stone-800 text-stone-200'
              }`}
            >
              <option value="all">All Roles ({npcs.length})</option>
              {roles.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="flex items-center gap-2">
          {npcs.length > 0 && (
            <button
              type="button"
              onClick={handleExportAllJson}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium transition cursor-pointer ${
                isParchment
                  ? 'bg-[#ede0ca] border-[#d5c7a9] text-[#78350f]'
                  : 'bg-stone-800 border-stone-700 text-stone-300 hover:text-stone-100'
              }`}
              title="Download full NPC Roster as JSON"
            >
              <FileCode className="w-3.5 h-3.5 text-amber-400" />
              <span>Export JSON</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenGenerator}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-stone-950 font-bold text-xs shadow-sm transition active:scale-95 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Forge New NPC</span>
          </button>
        </div>
      </div>

      {/* Grid of Saved NPCs */}
      {filteredNpcs.length === 0 ? (
        <div
          className={`p-10 text-center rounded-2xl border space-y-3 ${
            isParchment ? 'bg-[#fffdf9] border-[#d6c7ab]' : 'bg-stone-900/60 border-stone-800'
          }`}
        >
          <div className="w-12 h-12 mx-auto rounded-full bg-stone-800 flex items-center justify-center text-stone-400">
            <User className="w-6 h-6" />
          </div>
          <div className="text-sm font-semibold text-stone-300">
            {npcs.length === 0 ? 'No NPCs in Hero Studio Roster Yet' : 'No NPCs Match Filters'}
          </div>
          <p className="text-xs text-stone-400 max-w-sm mx-auto">
            {npcs.length === 0
              ? 'Synthesize unique allies, informants, merchants, and villains using the AI NPC Generator.'
              : 'Try clearing your search query or role filter.'}
          </p>
          {npcs.length === 0 && (
            <button
              type="button"
              onClick={onOpenGenerator}
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs shadow-md transition"
            >
              Open NPC Generator
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredNpcs.map((npc) => {
            const isSecretVisible = !!showSecret[npc.id];

            return (
              <div
                key={npc.id}
                id={`saved-npc-card-${npc.id}`}
                className={`p-4 rounded-2xl border shadow-lg space-y-3 transition hover:border-amber-600/40 ${
                  isParchment ? 'bg-[#fffdf9] border-[#d6c7ab]' : 'bg-stone-900/80 border-stone-800'
                }`}
              >
                {/* Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-600 to-amber-800 p-0.5 flex items-center justify-center shrink-0">
                      <div
                        className={`w-full h-full rounded-[10px] flex items-center justify-center font-serif font-bold text-sm ${
                          isParchment ? 'bg-[#fffdf9] text-amber-800' : 'bg-stone-950 text-amber-400'
                        }`}
                      >
                        {npc.name.charAt(0)}
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h4
                          style={{ fontFamily: 'var(--font-cinzel)' }}
                          className={`font-bold text-sm ${
                            isParchment ? 'text-[#231f1d]' : 'text-stone-100'
                          }`}
                        >
                          {npc.name}
                        </h4>
                        {npc.isAiGenerated && (
                          <span className="text-[9px] font-mono px-1.5 py-0.2 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                            AI
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-amber-400 font-serif italic">
                        "{npc.title}"
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={(e) => handleCopyMarkdown(npc, e)}
                      className="p-1.5 rounded-lg text-stone-400 hover:text-stone-200 hover:bg-stone-800 transition"
                      title="Copy Markdown"
                    >
                      {copiedId === npc.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm(`Remove ${npc.name} from your saved NPC roster?`)) {
                          onDeleteNpc(npc.id);
                        }
                      }}
                      className="p-1.5 rounded-lg text-stone-500 hover:text-rose-400 hover:bg-rose-950/20 transition"
                      title="Delete NPC"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Subtitle / Role & Race */}
                <div className="flex items-center gap-2 flex-wrap text-xs">
                  <span className="px-2 py-0.5 rounded-md bg-stone-800 text-stone-300 font-mono text-[10px] border border-stone-700">
                    {npc.role}
                  </span>
                  <span className="text-stone-400">•</span>
                  <span className="text-amber-400/90 text-[11px]">{npc.race}</span>
                  <span className="text-stone-400">•</span>
                  <span className="text-stone-400 text-[11px]">{npc.alignment}</span>
                </div>

                {/* Personality Traits Pills */}
                <div className="flex flex-wrap gap-1.5">
                  {npc.personalityTraits.map((trait, idx) => (
                    <span
                      key={idx}
                      className="text-[10px] px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-300 border border-amber-500/20"
                    >
                      {trait}
                    </span>
                  ))}
                </div>

                {/* Dialogue Hook */}
                <div className="text-[11px] italic text-stone-300 bg-stone-950/60 p-2.5 rounded-lg border border-stone-800/80">
                  <Quote className="w-3 h-3 text-amber-400 inline mr-1" />
                  {npc.dialogueHook}
                </div>

                {/* Location & Secret */}
                <div className="pt-1 flex items-center justify-between text-[11px] text-stone-400 flex-wrap gap-1">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-sky-400" />
                    <span>{npc.location}</span>
                  </span>

                  <button
                    type="button"
                    onClick={() =>
                      setShowSecret((prev) => ({
                        ...prev,
                        [npc.id]: !prev[npc.id],
                      }))
                    }
                    className="text-amber-400 hover:underline flex items-center gap-1 text-[10px]"
                  >
                    {isSecretVisible ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                    <span>{isSecretVisible ? 'Hide Secret' : 'Show Secret'}</span>
                  </button>
                </div>

                {isSecretVisible && (
                  <div className="text-[11px] text-amber-300 p-2 rounded-lg bg-amber-950/30 border border-amber-800/30">
                    <strong>GM Secret:</strong> {npc.secret}
                  </div>
                )}

                {npc.notes && (
                  <div className="text-[10px] text-stone-400 font-mono italic pt-1 border-t border-stone-800">
                    Notes: {npc.notes}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
