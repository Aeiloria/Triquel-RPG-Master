import React, { useState, useEffect, useRef } from 'react';
import { Quest } from '../types/quest';
import { difficultyBadgeColor, getQuestTypeIcon } from './QuestCard';
import { playClickSound, playCoinSound } from '../utils/audio';
import {
  X,
  StickyNote,
  Save,
  Bold,
  Italic,
  Heading2,
  List,
  CheckSquare,
  Quote,
  Eye,
  Edit3,
  Sparkles,
  MapPin,
  User,
  Clock,
  Check,
  Search,
  Gem,
  Bookmark,
} from 'lucide-react';

interface QuestNotesSidePanelProps {
  isOpen: boolean;
  onClose: () => void;
  quest: Quest | null;
  onSaveNotes: (questId: string, notes: string) => void;
  isParchment?: boolean;
}

export const QuestNotesSidePanel: React.FC<QuestNotesSidePanelProps> = ({
  isOpen,
  onClose,
  quest,
  onSaveNotes,
  isParchment = false,
}) => {
  const [noteContent, setNoteContent] = useState<string>('');
  const [viewMode, setViewMode] = useState<'edit' | 'preview'>('edit');
  const [isSavedRecently, setIsSavedRecently] = useState<boolean>(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Sync state when selected quest changes
  useEffect(() => {
    if (quest) {
      setNoteContent(quest.notes || '');
      setIsSavedRecently(false);
    }
  }, [quest]);

  // Handle escape key to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !quest) return null;

  const diffStyle = difficultyBadgeColor[quest.difficulty] || difficultyBadgeColor.Novice;

  // Insert formatting into textarea at cursor
  const insertFormatting = (prefix: string, suffix: string = '', defaultText: string = '') => {
    if (!textareaRef.current) return;
    const textarea = textareaRef.current;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selected = noteContent.substring(start, end) || defaultText;
    const replacement = `${prefix}${selected}${suffix}`;
    const newContent =
      noteContent.substring(0, start) + replacement + noteContent.substring(end);

    setNoteContent(newContent);
    onSaveNotes(quest.id, newContent);
    setIsSavedRecently(true);

    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(
        start + prefix.length,
        start + prefix.length + selected.length
      );
    }, 10);
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newText = e.target.value;
    setNoteContent(newText);
    onSaveNotes(quest.id, newText);
    setIsSavedRecently(true);
    setTimeout(() => setIsSavedRecently(false), 2500);
  };

  const handleManualSave = () => {
    onSaveNotes(quest.id, noteContent);
    playClickSound();
    setIsSavedRecently(true);
    setTimeout(() => setIsSavedRecently(false), 3000);
  };

  // Quick template inserters
  const applyTemplate = (templateType: string) => {
    let snippet = '';
    switch (templateType) {
      case 'clues':
        snippet = `\n\n## 🔍 Investigation Clues & Rumors\n- [ ] Clue 1: \n- [ ] Clue 2: \n- Key Witness: `;
        break;
      case 'npc':
        snippet = `\n\n## 👤 Key NPCs Encountered\n- Name: \n- Allegiance: \n- What they promised: `;
        break;
      case 'loot':
        snippet = `\n\n## 💎 Special Loot & Relics\n- Item 1: \n- Gold recovered: \n- Traps disarmed: `;
        break;
      case 'tactics':
        snippet = `\n\n## ⚔️ Combat Strategy & Enemy Weaknesses\n- Vulnerabilities: \n- Hazard warnings: `;
        break;
    }
    const updated = noteContent + snippet;
    setNoteContent(updated);
    onSaveNotes(quest.id, updated);
    setIsSavedRecently(true);
  };

  // Simple Markdown renderer for Preview mode
  const renderPreview = (content: string) => {
    if (!content.trim()) {
      return (
        <div className="text-stone-500 italic text-center py-10">
          No field notes recorded yet. Switch to "Edit Lore" to write clues, rumors, and campaign logs.
        </div>
      );
    }

    const lines = content.split('\n');
    return (
      <div className="space-y-2 text-xs leading-relaxed">
        {lines.map((line, idx) => {
          if (line.startsWith('## ')) {
            return (
              <h3
                key={idx}
                className="font-bold text-sm text-amber-400 mt-4 mb-1 border-b border-amber-600/30 pb-1"
              >
                {line.replace('## ', '')}
              </h3>
            );
          }
          if (line.startsWith('- [ ] ') || line.startsWith('[ ] ')) {
            return (
              <div key={idx} className="flex items-center gap-2 text-stone-300 pl-2">
                <input type="checkbox" disabled className="rounded text-amber-500" />
                <span>{line.replace(/^-? ?\[ \] /, '')}</span>
              </div>
            );
          }
          if (line.startsWith('- [x] ') || line.startsWith('[x] ')) {
            return (
              <div key={idx} className="flex items-center gap-2 text-emerald-400 pl-2">
                <input type="checkbox" checked disabled className="rounded text-emerald-500" />
                <span className="line-through">{line.replace(/^-? ?\[x\] /, '')}</span>
              </div>
            );
          }
          if (line.startsWith('- ')) {
            return (
              <div key={idx} className="flex items-start gap-2 pl-3 text-stone-300">
                <span className="text-amber-500">•</span>
                <span>{line.substring(2)}</span>
              </div>
            );
          }
          if (line.startsWith('> ')) {
            return (
              <blockquote
                key={idx}
                className="border-l-2 border-amber-500 pl-3 italic text-stone-300 bg-stone-950/40 py-1 my-1 rounded-r"
              >
                {line.substring(2)}
              </blockquote>
            );
          }
          if (!line.trim()) {
            return <div key={idx} className="h-2" />;
          }
          return (
            <p key={idx} className="text-stone-300">
              {line}
            </p>
          );
        })}
      </div>
    );
  };

  const wordCount = noteContent.trim() ? noteContent.trim().split(/\s+/).length : 0;
  const charCount = noteContent.length;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex justify-end animate-fadeIn">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Slide-over Panel */}
      <div
        className={`relative w-full max-w-lg h-full shadow-2xl flex flex-col z-10 transition-transform duration-300 ease-out border-l ${
          isParchment
            ? 'bg-[#fcf8f0] border-[#d6c7ab] text-[#231f1d]'
            : 'bg-stone-900 border-stone-800 text-stone-100'
        }`}
      >
        {/* PANEL HEADER */}
        <div
          className={`p-5 border-b flex items-start justify-between gap-3 ${
            isParchment ? 'bg-[#faf4e8] border-[#ebdcc2]' : 'bg-stone-950 border-stone-800'
          }`}
        >
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${diffStyle.badge}`}>
                {quest.difficulty}
              </span>
              <span className="text-[10px] font-mono text-stone-400">
                Lv.{quest.recommendedLevel}
              </span>
              <span className="text-[10px] font-mono text-stone-400 flex items-center gap-1">
                {getQuestTypeIcon(quest.type)}
                <span className="capitalize">{quest.type}</span>
              </span>
            </div>

            <h3
              style={{ fontFamily: 'var(--font-cinzel)' }}
              className="text-base sm:text-lg font-bold text-amber-300 line-clamp-1"
            >
              {quest.title}
            </h3>

            <div className="flex items-center gap-2 text-[11px] text-stone-400">
              <span className="flex items-center gap-1">
                <MapPin className="w-3 h-3 text-sky-400" />
                <span>{quest.location.name}</span>
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <User className="w-3 h-3 text-amber-400" />
                <span>{quest.giver.name}</span>
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl border border-stone-800 text-stone-400 hover:text-stone-100 hover:bg-stone-800 transition cursor-pointer"
            title="Close Side-Panel (Esc)"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* TOOLBAR */}
        <div
          className={`px-4 py-2.5 border-b flex items-center justify-between flex-wrap gap-2 ${
            isParchment ? 'bg-[#f4ebe1] border-[#ebdcc2]' : 'bg-stone-950/80 border-stone-800'
          }`}
        >
          {/* Mode Tabs */}
          <div className="inline-flex p-0.5 rounded-lg bg-stone-900 border border-stone-800 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setViewMode('edit')}
              className={`flex items-center gap-1 px-3 py-1 rounded-md transition ${
                viewMode === 'edit'
                  ? 'bg-amber-500 text-stone-950 shadow-sm'
                  : 'text-stone-400 hover:text-stone-200'
              }`}
            >
              <Edit3 className="w-3 h-3" />
              <span>Edit Lore</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('preview')}
              className={`flex items-center gap-1 px-3 py-1 rounded-md transition ${
                viewMode === 'preview'
                  ? 'bg-amber-500 text-stone-950 shadow-sm'
                  : 'text-stone-400 hover:text-stone-200'
              }`}
            >
              <Eye className="w-3 h-3" />
              <span>Preview</span>
            </button>
          </div>

          {/* Quick Markdown Formatting Controls */}
          {viewMode === 'edit' && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => insertFormatting('**', '**', 'bold text')}
                className="p-1.5 rounded-lg hover:bg-stone-800 text-stone-400 hover:text-stone-200 transition"
                title="Bold (**text**)"
              >
                <Bold className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => insertFormatting('*', '*', 'italic text')}
                className="p-1.5 rounded-lg hover:bg-stone-800 text-stone-400 hover:text-stone-200 transition"
                title="Italic (*text*)"
              >
                <Italic className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => insertFormatting('\n## ', '', 'Section Title')}
                className="p-1.5 rounded-lg hover:bg-stone-800 text-stone-400 hover:text-stone-200 transition"
                title="Heading (## Title)"
              >
                <Heading2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => insertFormatting('\n- ', '', 'List item')}
                className="p-1.5 rounded-lg hover:bg-stone-800 text-stone-400 hover:text-stone-200 transition"
                title="Bullet List (- item)"
              >
                <List className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => insertFormatting('\n- [ ] ', '', 'Checklist task')}
                className="p-1.5 rounded-lg hover:bg-stone-800 text-stone-400 hover:text-stone-200 transition"
                title="Task ([ ] task)"
              >
                <CheckSquare className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => insertFormatting('\n> ', '', 'In-game lore quote')}
                className="p-1.5 rounded-lg hover:bg-stone-800 text-stone-400 hover:text-stone-200 transition"
                title="Quote (> dialogue)"
              >
                <Quote className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* QUICK TEMPLATES PILLS */}
        {viewMode === 'edit' && (
          <div className="px-4 py-2 border-b border-stone-800/80 bg-stone-950/40 flex items-center gap-1.5 flex-wrap text-[11px]">
            <span className="text-stone-500 font-medium mr-1">Insert Template:</span>
            <button
              type="button"
              onClick={() => applyTemplate('clues')}
              className="px-2 py-0.5 rounded-md bg-stone-800 hover:bg-stone-700 text-stone-300 transition"
            >
              🔍 Clues
            </button>
            <button
              type="button"
              onClick={() => applyTemplate('npc')}
              className="px-2 py-0.5 rounded-md bg-stone-800 hover:bg-stone-700 text-stone-300 transition"
            >
              👤 NPCs
            </button>
            <button
              type="button"
              onClick={() => applyTemplate('loot')}
              className="px-2 py-0.5 rounded-md bg-stone-800 hover:bg-stone-700 text-stone-300 transition"
            >
              💎 Loot
            </button>
            <button
              type="button"
              onClick={() => applyTemplate('tactics')}
              className="px-2 py-0.5 rounded-md bg-stone-800 hover:bg-stone-700 text-stone-300 transition"
            >
              ⚔️ Tactics
            </button>
          </div>
        )}

        {/* MAIN TEXT AREA OR PREVIEW */}
        <div className="flex-1 p-4 overflow-y-auto">
          {viewMode === 'edit' ? (
            <textarea
              ref={textareaRef}
              value={noteContent}
              onChange={handleTextChange}
              placeholder="Record adventure notes, NPC names, clues, combat strategies, and lore for this quest..."
              className={`w-full h-full p-4 rounded-xl text-xs font-mono leading-relaxed resize-none focus:outline-none focus:ring-1 focus:ring-amber-500 border ${
                isParchment
                  ? 'bg-[#fffdf9] border-[#d5c7a9] text-[#231f1d] placeholder-[#8c7e6c]'
                  : 'bg-stone-950 border-stone-800 text-stone-200 placeholder-stone-600'
              }`}
            />
          ) : (
            <div
              className={`p-4 rounded-xl border min-h-full ${
                isParchment ? 'bg-[#fffdf9] border-[#d5c7a9]' : 'bg-stone-950 border-stone-800'
              }`}
            >
              {renderPreview(noteContent)}
            </div>
          )}
        </div>

        {/* PANEL FOOTER */}
        <div
          className={`p-4 border-t flex items-center justify-between flex-wrap gap-2 text-xs ${
            isParchment ? 'bg-[#faf4e8] border-[#ebdcc2]' : 'bg-stone-950 border-stone-800'
          }`}
        >
          <div className="flex items-center gap-3 text-stone-400 text-[11px] font-mono">
            <span>
              {wordCount} words • {charCount} chars
            </span>
            {isSavedRecently && (
              <span className="flex items-center gap-1 text-emerald-400 font-semibold animate-fadeIn">
                <Check className="w-3.5 h-3.5" />
                <span>Auto-saved to Quest</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-xl border border-stone-800 text-stone-400 hover:text-stone-200 transition"
            >
              Done
            </button>
            <button
              type="button"
              onClick={handleManualSave}
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold transition shadow-sm"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Lore</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
