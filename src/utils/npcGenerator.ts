import { NPC, NpcGenerationParams } from '../types/npc';

const NPC_FIRST_NAMES = [
  'Baelor', 'Morrigan', 'Theron', 'Vespera', 'Kaelen', 'Daelin', 'Aethelgard',
  'Lyanna', 'Garrick', 'Sylvan', 'Isolde', 'Bram', 'Rowan', 'Kallista',
  'Orin', 'Thalor', 'Valerius', 'Zarek', 'Elowen', 'Corvus', 'Mirielle',
  'Harlan', 'Seraphina', 'Durnan', 'Vondal', 'Drogath', 'Brynn', 'Fenric',
  'Althea', 'Caelum', 'Torvald', 'Yvaine', 'Korgan', 'Melisande', 'Fintan'
];

const NPC_LAST_NAMES = [
  'Ironbound', 'Blackwood', 'Stormweaver', 'Ashford', 'Duskfall', 'Stonehaven',
  'Silverthorn', 'Ravencrest', 'Winterforge', 'Grimm', 'Moonshadow', 'Oakenshield',
  'Vanguard', 'Crowley', 'Sunstrider', 'Deepdelver', 'Rimefrost', 'Harrow',
  'Bloodthorn', 'Nightbreeze', 'Goldspire', 'Tanglewood', 'Swiftblade', 'Drakesbane'
];

const NPC_TITLES = [
  'The Ironmonger', 'The Gilded Tongue', 'Whisperer of the Deep', 'The One-Eyed',
  'Keeper of the Forgotten Tome', 'The Silent Broker', 'Warden of the High Passes',
  'The Cinder-Eyed', 'Master of the Brass Key', 'The Unforgiving', 'The Shadow Weaver',
  'The Gentle Undertaker', 'The Bell-Ringer', 'Captain of the Rust Guard',
  'The Hearth-Singer', 'Mistress of the Silver Vial', 'The Houndmaster'
];

const NPC_ROLES = [
  'Village Blacksmith & Armorer',
  'Mysterious Guild Fence & Antiquarian',
  'Arcane Alchemist & Potion Brewer',
  'Disgraced Inquisitor & Occult Investigator',
  'Tavern Inkeeper & Rumor Broker',
  'Forest Hermit & Herbalist',
  'Bounty Broker & Mercenary Captain',
  'Court Diplomat & Master of Whispers',
  'Clockwork Tinkerer & Artificer',
  'Catacomb Gravekeeper & Spirit Medium',
  'Caravan Master & Trail Scout',
  'Smuggler Captain & River Pilot',
  'High Priest of the Dawn',
  'Beggar King of the Low Warrens'
];

const NPC_RACES = [
  'Human', 'High Elf', 'Wood Elf', 'Mountain Dwarf', 'Hill Dwarf',
  'Tiefling', 'Dragonborn', 'Halfling', 'Half-Orc', 'Forest Gnome'
];

const NPC_ALIGNMENTS = [
  'Lawful Good', 'Neutral Good', 'Chaotic Good',
  'Lawful Neutral', 'True Neutral', 'Chaotic Neutral',
  'Lawful Evil', 'Neutral Evil'
];

const NPC_PERSONALITY_TRAITS = [
  'Fiercely protective of apprentices, but stern and slow to praise.',
  'Speaks in a melodic whisper, constantly weighing the monetary value of everything.',
  'Unnervingly observant; notices hidden weapons and body language instantly.',
  'Quick to laugh with boisterous humor, yet eyes remain vigilant and cold.',
  'Obsessively superstitious; spits on the ground whenever arcane magic is mentioned.',
  'Polite and courteous to a fault, even when issuing chilling ultimatums.',
  'Prone to reminiscing about bloody historical skirmishes with morbid nostalgia.',
  'Deeply pious, frequently touching an iron talisman while muttering quiet prayers.',
  'Distrusts authority figures and nobility; respects only earned scars and honest sweat.',
  'Unflappable composure under pressure; treats tavern brawls like minor inconveniences.',
  'Speaks in cryptic parables, leaving listeners to deduce the true meaning.',
  'Generous with food and drink, but keeps a razor-sharp boot dagger ready.'
];

const NPC_QUIRKS = [
  'Constantly flips a scarred silver coin across their knuckles when thinking.',
  'Smells faintly of dried lavender, sulfur, and pipe weed.',
  'Refuses to sit with their back to any doorway or window.',
  'Carries an ancient mechanical pocket watch that ticks out of sync with reality.',
  'Wears leather gloves with the fingertips cut out to examine gemstone facets.',
  'Whistles funeral dirges when cleaning weapons or brewing concoctions.',
  'Possesses one cloudy blind eye etched with a faint runic symbol.',
  'Speaks with a slight archaic cadence, as if out of time.'
];

const NPC_FLAWS = [
  'Cannot resist gambling on games of chance, despite accumulating heavy debts.',
  'Vindictive to an extreme; holds grudges across decades.',
  'Overconfident in their ability to detect lies, leading to fatal misjudgments.',
  'Deeply paranoid that former guild associates are hunting them down.',
  'Greedy for rare esoteric relics, occasionally putting allies in peril.',
  'Crippling phobia of deep water and subterranean caverns.',
  'Addicted to potent dreaming lotus tea that clouds their waking judgment.'
];

const NPC_MOTIVATIONS = [
  'Gathering sufficient coin to purchase the freedom of an enslaved kin in the eastern ports.',
  'Seeking retribution against the corrupt magistrate who framed them for treason.',
  'Unlocking the arcane cipher inside a petrified dragon skull.',
  'Protecting the humble frontier settlement from an impending goblinoid tide.',
  'Restoring the tarnished honor of an ancient fallen knightly order.',
  'Finding an elusive cure for a creeping petrification curse afflicting their child.'
];

const NPC_SECRETS = [
  'Is actually the sole surviving heir to a ruined barony, living under an assumed alias.',
  'Harbors a dormant fiendish pact made in youth to survive a winter famine.',
  'Assists a covert network of runaway serfs escaping the northern iron mines.',
  'Holds the key to the vault buried beneath the town cemetery.',
  'Knows the true identity of the assassin who poisoned the Grand Duke.',
  'Secretly crafts untraceable poisons in a hidden basement workshop behind the wine casks.'
];

const NPC_DIALOGUE_HOOKS = [
  '"Sit down and drink, traveler. The wind outside carries wolves, but in here coin still buys warmth."',
  '"If you came seeking answers, they cost blood or gold. I prefer gold—blood is messy to mop."',
  '"Keep your voice down. The walls have ears, and the rats in this tavern work on commission."',
  '"You have the eyes of someone who has stared into the abyss and survived to complain about it."',
  '"I forge steel to outlast empires. Bring me true ore, and I will craft you a legend."',
  '"Every secret in this valley passes through my ledger sooner or later. What is yours?"'
];

const NPC_LOCATIONS = [
  'The Rusty Anvil Forge, Oakhaven High Street',
  'The Gilded Serpent Tavern, Low Docks',
  'A secluded cottage on the fringe of the Whispering Woods',
  'The Sanctuary of the Silver Flame, Upper Terraces',
  'Caravan Waystation #4, Amber Pass Ravine',
  'The Crow’s Nest Watchtower, Northern Bastion',
  'An underground alchemy laboratory below the Apothecary'
];

const NPC_FACTIONS = [
  'Ironshield Guard', 'Dawnlight Vigil', 'The Brass Key Guild',
  'Circle of the Ashen Oak', 'Merchant Consortium of Vespera',
  'Shadow Syndicate of the Low Warrens', 'Observatory of the Moon'
];

const NPC_QUEST_HOOKS = [
  'Offers a reward for recovering a stolen ledger from a bandit camp in the foothills.',
  'Needs an escort for a volatile shipment of alchemical fire through beast-infested marshlands.',
  'Suspects the local temple prelate is being puppeted by a mind-warping creature.',
  'Requires rare basilisk venom glands harvested before the next full moon.',
  'Pleads for adventurers to investigate strange chanting emanating from the old copper mine.'
];

function getRandomElement<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function getRandomElements<T>(arr: T[], count: number): T[] {
  const shuffled = [...arr].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
}

/**
 * Generates a procedural NPC instantly without network calls
 */
export function generateProceduralNpc(params?: NpcGenerationParams): NPC {
  const race = getRandomElement(NPC_RACES);
  const firstName = getRandomElement(NPC_FIRST_NAMES);
  const lastName = getRandomElement(NPC_LAST_NAMES);
  const title = getRandomElement(NPC_TITLES);
  const role = params?.role || getRandomElement(NPC_ROLES);
  const alignment = getRandomElement(NPC_ALIGNMENTS);

  const traits = getRandomElements(NPC_PERSONALITY_TRAITS, 2 + Math.floor(Math.random() * 2));
  const quirk = getRandomElement(NPC_QUIRKS);
  const flaw = getRandomElement(NPC_FLAWS);
  const motivation = getRandomElement(NPC_MOTIVATIONS);
  const secret = getRandomElement(NPC_SECRETS);
  const dialogueHook = getRandomElement(NPC_DIALOGUE_HOOKS);
  const location = getRandomElement(NPC_LOCATIONS);
  const faction = getRandomElement(NPC_FACTIONS);
  const questHook = getRandomElement(NPC_QUEST_HOOKS);

  const appearance = `${firstName} stands with a weather-worn bearing typical of a seasoned ${race}. They wear practical attire tailored for their work as a ${role.toLowerCase()}, accented with subtle personalized trinkets and an unmistakable air of lived experience.`;

  return {
    id: `npc-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    name: `${firstName} ${lastName}`,
    title,
    role,
    race,
    alignment,
    appearance,
    personalityTraits: traits,
    quirk,
    flaw,
    motivation,
    secret,
    dialogueHook,
    location,
    faction,
    questHook,
    createdAt: Date.now(),
    isAiGenerated: false,
  };
}

/**
 * Starter sample NPCs for immediate display in Hero Studio
 */
export const DEFAULT_SAVED_NPCS: NPC[] = [
  {
    id: 'npc-sample-1',
    name: 'Garrick Ironbound',
    title: 'Master of the Brass Key',
    role: 'Mysterious Guild Fence & Antiquarian',
    race: 'Mountain Dwarf',
    alignment: 'True Neutral',
    appearance: 'A broad-shouldered dwarf with a braided silver beard threaded with miniature brass skeleton keys. He wears thick leather spectacles and a heavy velvet coat lined with concealed pockets.',
    personalityTraits: [
      'Speaks in a melodic whisper, constantly weighing the monetary value of everything.',
      'Unnervingly observant; notices concealed weapons and sleight-of-hand instantly.',
      'Fiercely protective of apprentices, but stern and slow to praise.'
    ],
    quirk: 'Constantly flips a scarred silver coin across his thick knuckles when listening.',
    flaw: 'Greedy for rare esoteric relics, occasionally putting associates in peril.',
    motivation: 'Unlocking the ancient cipher inside a petrified dwarven vault key.',
    secret: 'Holds the master duplicate key to the town magistrate’s private treasury archive.',
    dialogueHook: '"If you came seeking answers, they cost blood or gold. I prefer gold—blood is messy to mop from velvet."',
    location: 'The Velvet Lock Antiquities, Low Docks Alley',
    faction: 'The Brass Key Guild',
    questHook: 'Needs discreet adventurers to retrieve an encoded brass cylinder before the City Watch raids a defunct warehouse.',
    notes: 'Met at the docks during the harbor smuggling operation. Will buy magical relics at 75% market value with no questions asked.',
    createdAt: Date.now() - 1000 * 60 * 60 * 24,
    isAiGenerated: false,
  },
  {
    id: 'npc-sample-2',
    name: 'Vespera Moonshadow',
    title: 'The Shadow Weaver',
    role: 'Disgraced Inquisitor & Occult Investigator',
    race: 'Tiefling',
    alignment: 'Chaotic Good',
    appearance: 'An imposing tiefling with sweeping obsidian horns wrapped in silver wire and piercing violet eyes. A high-collared trench coat conceals runic holy symbols etched directly into her silver vambraces.',
    personalityTraits: [
      'Polite and courteous to a fault, even when issuing chilling warnings.',
      'Deeply pious, frequently touching an iron talisman while muttering quiet prayers.',
      'Distrusts high church prelates and nobility; trusts only those with dirt under their fingernails.'
    ],
    quirk: 'Carries an ancient mechanical pocket watch that ticks out of sync with reality.',
    flaw: 'Vindictive to an extreme; holds blood grudges across decades.',
    motivation: 'Hunting down the rogue arch-inquisitor who sanctioned the slaughter of her sanctuary.',
    secret: 'Harbors a dormant celestial-fiendish pact that manifests as phantom raven wings when bleeding.',
    dialogueHook: '"You have the eyes of someone who has stared into the dark and survived to complain about it. Walk with me."',
    location: 'The Candlelit Scriptorium, Churchyard Crypts',
    faction: 'Dawnlight Vigil (Dissident Branch)',
    questHook: 'Suspects the local cathedral crypt holds an unhallowed portal leaking necrotic miasma into the village wells.',
    notes: 'Invaluable contact for identifying cursed items and identifying fiendish sigils.',
    createdAt: Date.now() - 1000 * 60 * 60 * 12,
    isAiGenerated: false,
  }
];
