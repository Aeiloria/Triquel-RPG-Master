export interface NPC {
  id: string;
  name: string;
  title: string;
  role: string;
  race: string;
  alignment: string;
  appearance: string;
  personalityTraits: string[];
  quirk: string;
  flaw: string;
  motivation: string;
  secret: string;
  dialogueHook: string;
  location: string;
  faction?: string;
  questHook?: string;
  notes?: string;
  createdAt: number;
  isAiGenerated?: boolean;
}

export interface NpcGenerationParams {
  role?: string;
  setting?: string;
  tone?: string;
  level?: string;
  customPrompt?: string;
}
