import React, { useState } from 'react';
import { NPC, NpcGenerationParams } from '../types/npc';
import { generateProceduralNpc } from '../utils/npcGenerator';
import { playCoinChime, playDiceRollSound, playSuccessChime } from '../utils/audio';
import {
  Sparkles,
  Bot,
  Wand2,
  Save,
  Check,
  Copy,
  User,
  Quote,
  Eye,
  EyeOff,
  MapPin,
  Shield,
  Scroll,
  HelpCircle,
  AlertCircle,
  Loader2,
  RefreshCw,
  Edit3,
} from 'lucide-react';

interface NpcGeneratorProps {
  onSaveNpc: (npc: NPC) => void;
  savedNpcIds?: string[];
  className?: string;
  isParchment?: boolean;
}

const COMMON_ROLES = [
  'Village Blacksmith & Armorer',
  'Mysterious Guild Fence & Antiquarian',
  'Arcane Alchemist & Potion Brewer',
  'Disgraced Inquisitor & Occultist',
  'Tavern Inkeeper & Rumor Broker',
  'Forest Hermit & Herbalist',
  'Bounty Broker & Mercenary Captain',
  'Court Diplomat & Master of Whispers',
  'Clockwork Artificer & Tinkerer',
  'Catacomb Gravekeeper & Spirit Medium',
  'Smuggler Captain & River Pilot',
  'High Priest of the Dawn',
];

const SETTING_THEMES = [
  'Dark Fantasy & Gritty Realism',
  'High Fantasy & Arcane Wonders',
  'Frontier Wilderness & Outpost',
  'Intrigue & Urban Shadows',
  'Ancient Ruins & Forgotten Crypts',
];

export const NpcGenerator: React.FC<NpcGeneratorProps> = ({
  onSaveNpc,
  savedNpcIds = [],
  className = '',
  isParchment = false,
}) => {
  // Generation parameters
  const [selectedRole, setSelectedRole] = useState<string>('');
  const [customRole, setCustomRole] = useState<string>('');
  const [selectedTheme, setSelectedTheme] = useState<string>(SETTING_THEMES[0]);
  const [customPrompt, setCustomPrompt] = useState<string>('');
  const [threatLevel, setThreatLevel] = useState<string>('Adventurer Tier (Level 1-10)');

  // Currently generated NPC
  const [currentNpc, setCurrentNpc] = useState<NPC>(() => generateProceduralNpc());
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [quotaNotice, setQuotaNotice] = useState<boolean>(false);

  // UI state
  const [showSecret, setShowSecret] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [editNotes, setEditNotes] = useState<string>('');

  const isAlreadySaved = savedNpcIds.includes(currentNpc.id);

  // Generate NPC via AI endpoint with automatic graceful procedural fallback
  const handleGenerateAi = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    setQuotaNotice(false);
    playDiceRollSound();

    const roleParam = customRole.trim() || selectedRole || undefined;
    const params: NpcGenerationParams = {
      role: roleParam,
      setting: selectedTheme,
      tone: threatLevel,
      customPrompt: customPrompt.trim() || undefined,
    };

    try {
      const response = await fetch('/api/generate-npc', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        if (response.status === 429 || errorData.isQuota || errorData.code === 'QUOTA_EXCEEDED') {
          // AI quota limit hit -> Notify user and fallback to rich procedural generation
          setQuotaNotice(true);
          const fallbackNpc = generateProceduralNpc(params);
          setCurrentNpc({
            ...fallbackNpc,
            notes: 'Generated via Procedural Engine (AI Quota Exceeded)',
          });
          playSuccessChime();
          return;
        }

        throw new Error(errorData.error || `Server responded with status ${response.status}`);
      }

      const data = await response.json();
      if (!data.npc) {
        throw new Error('Invalid NPC data received from server');
      }

      const generated: NPC = {
        id: `npc-ai-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        name: data.npc.name || 'Unnamed Wanderer',
        title: data.npc.title || 'The Mysterious',
        role: data.npc.role || roleParam || 'Adventurer',
        race: data.npc.race || 'Human',
        alignment: data.npc.alignment || 'True Neutral',
        appearance: data.npc.appearance || 'A figure wrapped in travel-worn cloaks.',
        personalityTraits: Array.isArray(data.npc.personalityTraits)
          ? data.npc.personalityTraits
          : [data.npc.personalityTraits || 'Observant and cautious'],
        quirk: data.npc.quirk || 'Always keeps a hand near their hilt.',
        flaw: data.npc.flaw || 'Distrustful of strangers.',
        motivation: data.npc.motivation || 'Seeking fortune and surviving another dawn.',
        secret: data.npc.secret || 'Harbors an old unresolved debt with a local lord.',
        dialogueHook: data.npc.dialogueHook || '"Safe travels, friend. What brings you to this corner of the realm?"',
        location: data.npc.location || 'The local crossroads tavern',
        faction: data.npc.faction,
        questHook: data.npc.questHook,
        createdAt: Date.now(),
        isAiGenerated: true,
      };

      setCurrentNpc(generated);
      setShowSecret(false);
      playSuccessChime();
    } catch (err: any) {
      console.warn('AI generation error, falling back to procedural generation:', err);
      // Fallback to high-quality procedural generation
      setErrorMsg(err.message || 'AI request failed');
      const fallbackNpc = generateProceduralNpc(params);
      setCurrentNpc(fallbackNpc);
      playDiceRollSound();
    } finally {
      setIsLoading(false);
    }
  };

  // Instant Procedural Generation
  const handleGenerateProcedural = () => {
    setIsLoading(false);
    setErrorMsg(null);
    setQuotaNotice(false);
    playDiceRollSound();
    const roleParam = customRole.trim() || selectedRole || undefined;
    const npc = generateProceduralNpc({ role: roleParam });
    setCurrentNpc(npc);
    setShowSecret(false);
    playSuccessChime();
  };

  // Save current NPC to Hero Studio
  const handleSave = () => {
    const toSave: NPC = {
      ...currentNpc,
      notes: editNotes.trim() ? editNotes : currentNpc.notes,
    };
    onSaveNpc(toSave);
    playCoinChime();
  };

  // Copy Markdown stat block to clipboard
  const handleCopyMarkdown = () => {
    const md = `### 👤 NPC: ${currentNpc.name} (${currentNpc.title})
- **Role:** ${currentNpc.role}
- **Race & Alignment:** ${currentNpc.race} • ${currentNpc.alignment}
- **Location:** ${currentNpc.location}
${currentNpc.faction ? `- **Faction:** ${currentNpc.faction}\n` : ''}
**Appearance:**
${currentNpc.appearance}

**Personality Traits:**
${currentNpc.personalityTraits.map((t) => `- ${t}`).join('\n')}

- **Quirk:** ${currentNpc.quirk}
- **Flaw:** ${currentNpc.flaw}
- **Motivation:** ${currentNpc.motivation}
- **Secret (GM Only):** ${currentNpc.secret}

**Dialogue Hook:**
> ${currentNpc.dialogueHook}

${currentNpc.questHook ? `**Adventure Hook:** ${currentNpc.questHook}\n` : ''}
${currentNpc.notes ? `**GM Notes:** ${currentNpc.notes}\n` : ''}
*Source: RPG Quest Generator Hero Studio (${currentNpc.isAiGenerated ? 'Gemini AI' : 'Procedural Forge'})*`;

    navigator.clipboard.writeText(md);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div id="npc-generator-container" className={`space-y-6 ${className}`}>
      {/* GENERATOR CONTROLS CARD */}
      <div
        className={`p-5 rounded-2xl border shadow-xl backdrop-blur-md transition-colors ${
          isParchment
            ? 'bg-[#fffdf9]/95 border-[#d6c7ab]'
            : 'bg-stone-900/90 border-stone-800'
        }`}
      >
        <div className="flex items-center justify-between flex-wrap gap-3 pb-4 border-b border-stone-800/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h3
                style={{ fontFamily: 'var(--font-cinzel)' }}
                className={`text-base font-bold flex items-center gap-2 ${
                  isParchment ? 'text-[#231f1d]' : 'text-stone-100'
                }`}
              >
                <span>AI NPC Generator & Lore Forge</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40">
                  Gemini 3.8 Flash
                </span>
              </h3>
              <p className={`text-xs ${isParchment ? 'text-[#6b5f4f]' : 'text-stone-400'}`}>
                Synthesize unique non-player characters with distinct personalities, vocations, hidden secrets, and dialogue hooks.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              id="btn-instant-procedural-npc"
              type="button"
              onClick={handleGenerateProcedural}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition active:scale-95 cursor-pointer ${
                isParchment
                  ? 'bg-[#ede0ca] hover:bg-[#e4d4ba] text-[#78350f] border-[#d5c7a9]'
                  : 'bg-stone-800 hover:bg-stone-750 text-stone-300 border-stone-700'
              }`}
              title="Generate immediately using local procedural engine with zero latency"
            >
              <Wand2 className="w-3.5 h-3.5 text-amber-400" />
              <span>Procedural Reroll</span>
            </button>

            <button
              id="btn-generate-ai-npc"
              type="button"
              onClick={handleGenerateAi}
              disabled={isLoading}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-stone-950 font-bold text-xs shadow-md transition active:scale-95 disabled:opacity-50 cursor-pointer"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Synthesizing NPC...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Generate with AI</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* INPUT FILTERS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-4 text-xs">
          {/* Role selector */}
          <div className="space-y-1">
            <label className="font-semibold text-stone-300 flex items-center justify-between">
              <span>Vocation / Role:</span>
              {selectedRole && (
                <button
                  type="button"
                  onClick={() => setSelectedRole('')}
                  className="text-[10px] text-amber-400 hover:underline"
                >
                  Clear
                </button>
              )}
            </label>
            <select
              value={selectedRole}
              onChange={(e) => {
                setSelectedRole(e.target.value);
                setCustomRole('');
              }}
              className={`w-full p-2 rounded-lg border focus:outline-none cursor-pointer ${
                isParchment
                  ? 'bg-[#fffdf9] border-[#d5c7a9] text-[#231f1d]'
                  : 'bg-stone-950 border-stone-800 text-stone-200'
              }`}
            >
              <option value="">Any Fantasy Vocation (Randomized)</option>
              {COMMON_ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          {/* Setting Theme */}
          <div className="space-y-1">
            <label className="font-semibold text-stone-300">Setting Tone / Atmosphere:</label>
            <select
              value={selectedTheme}
              onChange={(e) => setSelectedTheme(e.target.value)}
              className={`w-full p-2 rounded-lg border focus:outline-none cursor-pointer ${
                isParchment
                  ? 'bg-[#fffdf9] border-[#d5c7a9] text-[#231f1d]'
                  : 'bg-stone-950 border-stone-800 text-stone-200'
              }`}
            >
              {SETTING_THEMES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          {/* Level tier */}
          <div className="space-y-1">
            <label className="font-semibold text-stone-300">Importance / Threat Tier:</label>
            <select
              value={threatLevel}
              onChange={(e) => setThreatLevel(e.target.value)}
              className={`w-full p-2 rounded-lg border focus:outline-none cursor-pointer ${
                isParchment
                  ? 'bg-[#fffdf9] border-[#d5c7a9] text-[#231f1d]'
                  : 'bg-stone-950 border-stone-800 text-stone-200'
              }`}
            >
              <option value="Common Folk (Level 1-3)">Common Folk (Level 1-3)</option>
              <option value="Adventurer Tier (Level 1-10)">Adventurer Tier (Level 1-10)</option>
              <option value="Faction Champion / Specialist (Level 11-16)">Faction Specialist (Level 11-16)</option>
              <option value="Legendary Sovereign / Arch-Villain (Level 17-20)">Legendary Sovereign (Level 17-20)</option>
            </select>
          </div>
        </div>

        {/* Custom prompt input */}
        <div className="pt-3">
          <input
            type="text"
            value={customPrompt}
            onChange={(e) => setCustomPrompt(e.target.value)}
            placeholder="Optional prompt specifics (e.g. 'One-legged pirate who fears sea gulls', 'Elven assassin undercover as a baker')"
            className={`w-full px-3 py-2 text-xs rounded-lg border focus:outline-none focus:ring-1 focus:ring-amber-500 ${
              isParchment
                ? 'bg-[#fffdf9] border-[#d5c7a9] text-[#231f1d] placeholder-[#8c7e6c]'
                : 'bg-stone-950 border-stone-800 text-stone-200 placeholder-stone-500'
            }`}
          />
        </div>

        {/* Quota fallback info banner */}
        {quotaNotice && (
          <div className="mt-3 p-2.5 rounded-lg bg-amber-950/40 border border-amber-600/40 text-amber-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              <strong>Notice:</strong> AI quota limit was reached. Generated successfully using the high-fidelity procedural tabletop engine.
            </span>
          </div>
        )}

        {/* General error banner if any */}
        {errorMsg && !quotaNotice && (
          <div className="mt-3 p-2.5 rounded-lg bg-rose-950/40 border border-rose-800/40 text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>AI synthesis error: {errorMsg}. (Generated procedural fallback)</span>
          </div>
        )}
      </div>

      {/* GENERATED NPC DOSSIER CARD */}
      <div
        id="generated-npc-card"
        className={`rounded-2xl border shadow-xl overflow-hidden backdrop-blur-md transition-all ${
          isParchment
            ? 'bg-[#fffdf9] border-[#d6c7ab]'
            : 'bg-stone-900/90 border-stone-800'
        }`}
      >
        {/* Card Header */}
        <div
          className={`p-4 sm:p-5 border-b flex items-start justify-between flex-wrap gap-3 ${
            isParchment ? 'bg-[#faf4e8] border-[#ebdcc2]' : 'bg-stone-950/90 border-stone-800'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-600 to-amber-800 p-0.5 shadow-md flex items-center justify-center shrink-0">
              <div
                className={`w-full h-full rounded-[10px] flex items-center justify-center font-serif font-black text-lg ${
                  isParchment ? 'bg-[#fffdf9] text-amber-800' : 'bg-stone-950 text-amber-400'
                }`}
              >
                {currentNpc.name.charAt(0)}
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3
                  style={{ fontFamily: 'var(--font-cinzel)' }}
                  className={`text-lg sm:text-xl font-bold ${
                    isParchment ? 'text-[#231f1d]' : 'text-stone-100'
                  }`}
                >
                  {currentNpc.name}
                </h3>
                {currentNpc.title && (
                  <span className="text-xs font-serif italic text-amber-400/90">
                    "{currentNpc.title}"
                  </span>
                )}
                {currentNpc.isAiGenerated && (
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/40">
                    AI Generated
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 flex-wrap text-xs mt-1">
                <span className="px-2 py-0.5 rounded-md bg-stone-800 text-stone-300 font-mono text-[11px] border border-stone-700">
                  {currentNpc.role}
                </span>
                <span className="text-stone-400">•</span>
                <span className="text-amber-400/90 font-medium">{currentNpc.race}</span>
                <span className="text-stone-400">•</span>
                <span className="text-stone-400">{currentNpc.alignment}</span>
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyMarkdown}
              className={`p-2 rounded-xl border text-xs flex items-center gap-1.5 transition cursor-pointer ${
                copied
                  ? 'bg-emerald-950 text-emerald-300 border-emerald-600'
                  : isParchment
                  ? 'bg-[#ede0ca] border-[#d5c7a9] text-[#78350f] hover:bg-[#e4d4ba]'
                  : 'bg-stone-800 border-stone-700 text-stone-300 hover:text-stone-100'
              }`}
              title="Copy NPC Markdown"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              <span className="text-[11px] hidden sm:inline">{copied ? 'Copied' : 'Copy'}</span>
            </button>

            <button
              type="button"
              onClick={handleSave}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold shadow-md transition active:scale-95 cursor-pointer ${
                isAlreadySaved
                  ? 'bg-emerald-800 text-emerald-100'
                  : 'bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-stone-950'
              }`}
            >
              {isAlreadySaved ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Saved to Hero Studio</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Save to Hero Studio List</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Card Body Details */}
        <div className="p-5 space-y-4 text-xs leading-relaxed">
          {/* Appearance */}
          <div>
            <div className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider mb-1">
              Visual Appearance & Bearing:
            </div>
            <p
              className={`p-3 rounded-xl border ${
                isParchment
                  ? 'bg-[#f8f1e5] border-[#ebdcc2] text-[#3f3529]'
                  : 'bg-stone-950/60 border-stone-800 text-stone-300'
              }`}
            >
              {currentNpc.appearance}
            </p>
          </div>

          {/* Personality Traits Pills */}
          <div>
            <div className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider mb-1.5">
              Personality Traits:
            </div>
            <div className="flex flex-wrap gap-2">
              {currentNpc.personalityTraits.map((trait, idx) => (
                <div
                  key={idx}
                  className={`px-3 py-1.5 rounded-lg border font-medium flex items-center gap-1.5 ${
                    isParchment
                      ? 'bg-[#f4ebe1] border-[#ebdcc2] text-[#78350f]'
                      : 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                  }`}
                >
                  <Sparkles className="w-3 h-3 text-amber-400 shrink-0" />
                  <span>{trait}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Quirk & Flaw */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div
              className={`p-3 rounded-xl border ${
                isParchment ? 'bg-[#f8f1e5] border-[#ebdcc2]' : 'bg-stone-950/60 border-stone-800'
              }`}
            >
              <div className="text-[10px] text-stone-400 uppercase tracking-wider font-semibold">
                Memorable Quirk:
              </div>
              <div className="text-stone-300 mt-1">{currentNpc.quirk}</div>
            </div>

            <div
              className={`p-3 rounded-xl border ${
                isParchment ? 'bg-[#f8f1e5] border-[#ebdcc2]' : 'bg-stone-950/60 border-stone-800'
              }`}
            >
              <div className="text-[10px] text-stone-400 uppercase tracking-wider font-semibold">
                Character Flaw / Blindspot:
              </div>
              <div className="text-stone-300 mt-1">{currentNpc.flaw}</div>
            </div>
          </div>

          {/* Motivation & Secret (Spoiler Toggle) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div
              className={`p-3 rounded-xl border ${
                isParchment ? 'bg-[#f8f1e5] border-[#ebdcc2]' : 'bg-stone-950/60 border-stone-800'
              }`}
            >
              <div className="text-[10px] text-stone-400 uppercase tracking-wider font-semibold">
                Core Motivation / Driving Desire:
              </div>
              <div className="text-stone-300 mt-1">{currentNpc.motivation}</div>
            </div>

            <div
              className={`p-3 rounded-xl border ${
                isParchment ? 'bg-[#f8f1e5] border-[#ebdcc2]' : 'bg-stone-950/60 border-stone-800'
              }`}
            >
              <div className="flex items-center justify-between text-[10px] text-stone-400 uppercase tracking-wider font-semibold">
                <span>Concealed Secret (GM Only):</span>
                <button
                  type="button"
                  onClick={() => setShowSecret(!showSecret)}
                  className="text-amber-400 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  {showSecret ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                  <span>{showSecret ? 'Hide Secret' : 'Reveal Secret'}</span>
                </button>
              </div>
              <div className="mt-1">
                {showSecret ? (
                  <span className="text-amber-300 font-medium">{currentNpc.secret}</span>
                ) : (
                  <span className="italic text-stone-500 cursor-pointer" onClick={() => setShowSecret(true)}>
                    [Click 'Reveal Secret' to unmask hidden lore]
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Characteristic Dialogue Hook */}
          <div
            className={`p-3.5 rounded-xl border space-y-1 ${
              isParchment
                ? 'bg-[#f7efe3] border-[#ebdcc2]'
                : 'bg-stone-950/90 border-stone-800'
            }`}
          >
            <div className="flex items-center gap-1.5 text-[10px] text-amber-400 uppercase tracking-wider font-semibold">
              <Quote className="w-3.5 h-3.5" />
              <span>Characteristic Dialogue Hook:</span>
            </div>
            <div className="text-stone-200 italic font-serif text-sm">
              {currentNpc.dialogueHook}
            </div>
          </div>

          {/* Location, Faction & Quest Hook */}
          <div className="flex items-center justify-between flex-wrap gap-2 pt-1 text-xs">
            <div className="flex items-center gap-1 text-stone-400">
              <MapPin className="w-3.5 h-3.5 text-sky-400" />
              <span>Encountered at: <strong>{currentNpc.location}</strong></span>
            </div>

            {currentNpc.faction && (
              <div className="flex items-center gap-1 text-stone-400">
                <Shield className="w-3.5 h-3.5 text-amber-400" />
                <span>Faction: <strong>{currentNpc.faction}</strong></span>
              </div>
            )}
          </div>

          {currentNpc.questHook && (
            <div className="p-2.5 rounded-lg bg-indigo-950/30 border border-indigo-800/40 text-indigo-300 text-xs">
              <strong className="text-indigo-200">Adventure Hook:</strong> {currentNpc.questHook}
            </div>
          )}

          {/* Editable Field Notes */}
          <div className="pt-2 border-t border-stone-800">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="font-semibold text-stone-400 flex items-center gap-1">
                <Edit3 className="w-3 h-3" />
                <span>Custom GM Notes / Campaign History:</span>
              </span>
            </div>
            <textarea
              rows={2}
              value={editNotes}
              onChange={(e) => setEditNotes(e.target.value)}
              placeholder="Record notes about how the party met this NPC, relationships, or traded inventory..."
              className={`w-full p-2 rounded-lg border text-xs focus:outline-none focus:ring-1 focus:ring-amber-500 ${
                isParchment
                  ? 'bg-[#fffdf9] border-[#d5c7a9] text-[#231f1d]'
                  : 'bg-stone-950 border-stone-800 text-stone-200'
              }`}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
