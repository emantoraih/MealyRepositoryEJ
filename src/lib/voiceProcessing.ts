// Voice Processing Utilities for Inventory Items

export interface ParsedItem {
  itemName: string;
  quantity: string;
  unit: string;
  category: string;
  storageLocation: string;
  expirationDate: string | null;
  originalTranscript?: string; // For review table
}

// Word to number mapping
const wordToNumber: Record<string, number> = {
  'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5,
  'six': 6, 'seven': 7, 'eight': 8, 'nine': 9, 'ten': 10,
  'eleven': 11, 'twelve': 12, 'thirteen': 13, 'fourteen': 14, 'fifteen': 15,
  'twenty': 20, 'thirty': 30, 'forty': 40, 'fifty': 50,
};

// Common mishearings correction map
const commonMishearings: Record<string, string> = {
  'meet': 'meat',
  'bred': 'bread',
  'flower': 'flour',
  'stake': 'steak',
  'beat': 'beet',
  'pair': 'pear',
  'leaks': 'leeks',
  'serial': 'cereal',
  'beats': 'beets',
  'beens': 'beans',
  'rise': 'rice',
  'of': '', // Remove standalone "of"
};

// Step 1: Clean transcript - Remove filler words and phrases
export function cleanTranscript(text: string): string {
  return text
    // Remove common filler phrases at start
    .replace(/^(i have|i've got|i got|there's|there are|i need|i want|i'm adding)\s+/gi, '')
    // Remove "a" and "an" before item names (but keep if part of unit like "a loaf")
    .replace(/\s+(a|an)\s+/gi, ' ')
    // Remove standalone "of" when it's not part of quantity-unit pattern
    .replace(/\bof\b/gi, ' ')
    // Clean up extra spaces
    .replace(/\s+/g, ' ')
    .trim();
}

// Step 2: Split into segments intelligently
export function splitIntoSegments(text: string): string[] {
  // Split by: comma, "and", "also", "plus"
  return text
    .split(/,|\s+and\s+|\s+also\s+|\s+plus\s+|\sand\s+/gi)
    .map(s => cleanTranscript(s.trim()))
    .filter(s => s.length > 2);
}

// Step 3: Clean item name - Remove filler words, quantities, units
export function cleanItemName(name: string): string {
  return name
    // Remove leading "of"
    .replace(/^of\s+/gi, '')
    // Remove trailing "of"
    .replace(/\s+of$/gi, '')
    // Remove quantity words that leaked in
    .replace(/^(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\s+/gi, '')
    // Remove numbers that leaked in
    .replace(/^\d+\s+/g, '')
    // Remove unit words that leaked in (be careful with "loaf" - it's both unit and part of "loaf of bread")
    .replace(/\s+(liters?|pounds?|lbs?|grams?|pieces?|cups?|cans?|bottles?|boxes?|bags?|packs?)\s*$/gi, '')
    // Remove "L", "lb", "kg", "g" abbreviations
    .replace(/\s+[Ll]\s*$/, '')
    .replace(/\s+lb\s*$/i, '')
    .replace(/\s+kg\s*$/i, '')
    .replace(/\s+g\s*$/i, '')
    // Normalize spaces
    .replace(/\s+/g, ' ')
    .trim();
}

// Step 4: Correct common mishearings
export function correctMisheardWord(word: string): string {
  const lower = word.toLowerCase();
  return commonMishearings[lower] || word;
}

export function correctItemName(name: string): string {
  return name
    .split(' ')
    .map(word => correctMisheardWord(word))
    .filter(word => word.length > 0) // Remove empty strings from "of" corrections
    .join(' ');
}

// Normalize to singular form for comparison (handles plurals)
function normalizeToSingular(name: string): string {
  if (!name || name.trim().length === 0) return '';
  
  const lower = name.trim().toLowerCase();
  
  // Common plural patterns - explicit mappings for irregular plurals
  const pluralToSingular: Record<string, string> = {
    'apples': 'apple',
    'eggs': 'egg',
    'oranges': 'orange',
    'bananas': 'banana',
    'tomatoes': 'tomato',
    'potatoes': 'potato',
    'carrots': 'carrot',
    'onions': 'onion',
    'peppers': 'pepper',
    'mushrooms': 'mushroom',
    'bagels': 'bagel',
    'muffins': 'muffin',
    'donuts': 'donut',
    'buns': 'bun',
    'rolls': 'roll',
    'cakes': 'cake',
    'cookies': 'cookie',
    'chips': 'chip',
    'cans': 'can',
    'bottles': 'bottle',
    'boxes': 'box',
    'bags': 'bag',
    'packs': 'pack',
    'pieces': 'piece',
    'loaves': 'loaf',
    'chicken': 'chicken', // Keep as-is (already singular)
    'milk': 'milk',
    'bread': 'bread',
    'rice': 'rice',
    'pasta': 'pasta',
  };
  
  // Check if the entire word is in the map first
  if (pluralToSingular[lower]) {
    return pluralToSingular[lower];
  }
  
  // Handle words ending in 'ies' (berries -> berry)
  if (lower.endsWith('ies') && lower.length > 4) {
    return lower.slice(0, -3) + 'y';
  }
  
  // Handle words ending in 'es' (potatoes -> potato, boxes -> box)
  if (lower.endsWith('es') && lower.length > 4) {
    // Don't remove 'es' if it's part of the word (like 'cheese')
    if (!lower.endsWith('ches') && !lower.endsWith('ses') && !lower.endsWith('xes') && !lower.endsWith('zes')) {
      const withoutEs = lower.slice(0, -2);
      // Check if removing 'es' makes sense (potato, not potat)
      if (withoutEs.length >= 3) {
        return withoutEs;
      }
    }
  }
  
  // Handle words ending in 's' (common plural) - but not if it's already singular
  if (lower.endsWith('s') && lower.length > 3) {
    // Don't remove 's' if word ends in 'ss', 'us', 'is', 'as', 'os', 'ys' (often singular)
    if (!lower.endsWith('ss') && !lower.endsWith('us') && !lower.endsWith('is') && 
        !lower.endsWith('as') && !lower.endsWith('os') && !lower.endsWith('ys') &&
        !lower.endsWith('ms') && !lower.endsWith('ks')) {
      const singular = lower.slice(0, -1);
      // Only remove 's' if the singular form is at least 2 characters
      if (singular.length >= 2) {
        return singular;
      }
    }
  }
  
  return lower;
}

// Normalize item name for comparison (handles singular/plural, case-insensitive)
export function normalizeItemNameForComparison(name: string): string {
  if (!name || name.trim().length === 0) return '';
  
  // First normalize the entire name to lowercase
  const lower = name.trim().toLowerCase();
  
  // Handle multi-word names by processing each word
  const words = lower.split(/\s+/).filter(w => w.length > 0);
  
  return words
    .map(word => normalizeToSingular(word))
    .filter(word => word.length > 0)
    .join(' ');
}

// Convert to plural form
function pluralizeWord(word: string): string {
  const lower = word.toLowerCase();
  
  // Words that are already plural or don't change
  const alreadyPlural = ['chicken', 'milk', 'bread', 'rice', 'pasta', 'fish', 'salmon', 'tuna'];
  if (alreadyPlural.includes(lower)) {
    return word; // Keep original case
  }
  
  // Explicit singular to plural mappings
  const singularToPlural: Record<string, string> = {
    'apple': 'apples',
    'egg': 'eggs',
    'orange': 'oranges',
    'banana': 'bananas',
    'tomato': 'tomatoes',
    'potato': 'potatoes',
    'carrot': 'carrots',
    'onion': 'onions',
    'pepper': 'peppers',
    'mushroom': 'mushrooms',
    'bagel': 'bagels',
    'muffin': 'muffins',
    'donut': 'donuts',
    'bun': 'buns',
    'roll': 'rolls',
    'cake': 'cakes',
    'cookie': 'cookies',
    'chip': 'chips',
    'can': 'cans',
    'bottle': 'bottles',
    'box': 'boxes',
    'bag': 'bags',
    'pack': 'packs',
    'piece': 'pieces',
    'loaf': 'loaves',
    'berry': 'berries',
    'cherry': 'cherries',
  };
  
  // Check if word is in the mapping
  if (singularToPlural[lower]) {
    // Preserve capitalization
    if (word[0] === word[0].toUpperCase()) {
      return singularToPlural[lower].charAt(0).toUpperCase() + singularToPlural[lower].slice(1);
    }
    return singularToPlural[lower];
  }
  
  // Handle words ending in 'y' (berry -> berries)
  if (lower.endsWith('y') && lower.length > 2) {
    const withoutY = word.slice(0, -1);
    return withoutY + (word[0] === word[0].toUpperCase() ? 'ies' : 'ies');
  }
  
  // Handle words ending in 's', 'x', 'z', 'ch', 'sh' (add 'es')
  if (lower.endsWith('s') || lower.endsWith('x') || lower.endsWith('z') || 
      lower.endsWith('ch') || lower.endsWith('sh')) {
    return word + 'es';
  }
  
  // Default: add 's' if not already plural
  if (!lower.endsWith('s')) {
    return word + 's';
  }
  
  // Already plural
  return word;
}

// Step 5: Normalize item name (capitalize first letter, always plural)
export function normalizeItemName(name: string): string {
  if (!name || name.trim().length === 0) return '';
  
  // First normalize to singular for comparison, then pluralize for display
  const lower = name.trim().toLowerCase();
  const words = lower.split(/\s+/).filter(w => w.length > 0);
  
  // Convert to singular first (for consistent comparison), then pluralize
  const singularWords = words.map(word => normalizeToSingular(word));
  
  // Now pluralize each word
  return singularWords
    .map(word => {
      const plural = pluralizeWord(word);
      // Capitalize first letter of each word
      return plural.charAt(0).toUpperCase() + plural.slice(1);
    })
    .join(' ');
}

// Normalize unit names (including abbreviated units)
function normalizeUnit(unit: string): string {
  const unitMap: Record<string, string> = {
    // Abbreviated units
    'l': 'liters',
    'L': 'liters',
    'lb': 'lbs',
    'lbs': 'lbs',
    'g': 'grams',
    'kg': 'kg',
    'pc': 'pieces',
    'pcs': 'pieces',
    // Full names
    'liter': 'liters',
    'litre': 'liters',
    'liters': 'liters',
    'pound': 'lbs',
    'pounds': 'lbs',
    'kilogram': 'kg',
    'kilograms': 'kg',
    'kilo': 'kg',
    'kilos': 'kg',
    'gram': 'grams',
    'grams': 'grams',
    'piece': 'pieces',
    'pieces': 'pieces',
    'can': 'cans',
    'cans': 'cans',
    'bottle': 'bottles',
    'bottles': 'bottles',
    'cup': 'cups',
    'cups': 'cups',
    'tablespoon': 'tbsp',
    'tablespoons': 'tbsp',
    'tbsp': 'tbsp',
    'teaspoon': 'tsp',
    'teaspoons': 'tsp',
    'tsp': 'tsp',
    'loaf': 'loaves',
    'loaves': 'loaves',
    'bag': 'bags',
    'bags': 'bags',
    'box': 'boxes',
    'boxes': 'boxes',
    'pack': 'packs',
    'packs': 'packs',
  };

  const normalized = unit.toLowerCase().trim();
  return unitMap[normalized] || normalized;
}

// Detect unit from item name if not specified
function detectUnitFromItem(itemName: string, defaultUnit: string): string {
  const lowerName = itemName.toLowerCase();

  // Liquid items
  if (/milk|juice|water|oil|broth|soup|soda|beer|wine|coffee|tea|cream|yogurt/.test(lowerName)) {
    return 'liters';
  }

  // Weight items
  if (/chicken|beef|pork|fish|cheese|rice|pasta|flour|sugar|butter|salmon|tuna|turkey|lamb/.test(lowerName)) {
    return 'grams';
  }

  // Count items
  if (/egg|apple|orange|banana|bagel|muffin|donut|bun|roll/.test(lowerName)) {
    return 'pieces';
  }

  // Special case: bread/loaf
  if (/bread|loaf/.test(lowerName)) {
    return 'loaves';
  }

  return defaultUnit;
}

// Detect category from item name
function detectCategory(itemName: string): string {
  const lowerName = itemName.toLowerCase();

  // IMPORTANT: Check Meat FIRST before Produce to prevent chicken from being categorized as Produce
  // Meat and Seafood (check before Produce to avoid conflicts)
  if (/chicken|beef|pork|turkey|lamb/.test(lowerName)) {
    return 'Meat';
  }

  if (/fish|salmon|tuna|shrimp|crab|lobster/.test(lowerName)) {
    return 'Seafood';
  }

  // Dairy
  if (/milk|cheese|butter|cream|yogurt|egg/.test(lowerName)) {
    return 'Dairy';
  }

  // Produce (fruits and vegetables only)
  if (/apple|banana|orange|tomato|lettuce|carrot|potato|pepper|mushroom|broccoli|spinach|cucumber/.test(lowerName)) {
    return 'Produce';
  }

  if (/bread|bagel|muffin|cake|cookie|donut/.test(lowerName)) {
    return 'Bakery';
  }

  if (/rice|pasta|flour|sugar|salt|oil|beans|lentils|quinoa|oats/.test(lowerName)) {
    return 'Pantry';
  }

  if (/ice cream|frozen/.test(lowerName)) {
    return 'Frozen';
  }

  if (/juice|soda|beer|wine|water|coffee|tea/.test(lowerName)) {
    return 'Beverages';
  }

  if (/chips|cookie|candy|chocolate|nuts/.test(lowerName)) {
    return 'Snacks';
  }

  if (/ketchup|mustard|mayo|sauce|dressing/.test(lowerName)) {
    return 'Condiments';
  }

  return 'Other';
}

// Get default storage location based on category
function getDefaultStorageLocation(category: string): string {
  const categoryLower = category.toLowerCase();
  
  if (categoryLower.includes('dairy') || categoryLower.includes('meat') || categoryLower.includes('seafood')) {
    return 'refrigerator';
  }
  if (categoryLower.includes('frozen')) {
    return 'freezer';
  }
  if (categoryLower.includes('produce') || categoryLower.includes('beverage')) {
    return 'refrigerator';
  }
  if (categoryLower.includes('pantry')) {
    return 'pantry';
  }
  if (categoryLower.includes('bakery')) {
    return 'counter';
  }
  
  return 'pantry'; // default
}

// Extract item from a text segment with improved parsing
function parseSegment(segment: string, originalSegment?: string): ParsedItem | null {
  // Clean the segment first
  let cleaned = cleanTranscript(segment);
  
  if (!cleaned || cleaned.length < 2) return null;

  let quantity = 1;
  let unit = 'pieces';
  let itemName = '';

  // Pattern 1: "5 apples", "10 eggs", "1.5 apples" (number/decimal + item)
  let match = cleaned.match(/^(\d+(?:\.\d+)?)\s+([a-z\s]+)$/i);
  if (match) {
    quantity = parseFloat(match[1]) || 1;
    itemName = match[2].trim();
  }

  // Pattern 2: "five apples", "ten eggs" (word number + item)
  if (!match) {
    match = cleaned.match(/^(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen)\s+([a-z\s]+)$/i);
    if (match) {
      quantity = wordToNumber[match[1].toLowerCase()] || 1;
      itemName = match[2].trim();
    }
  }

  // Pattern 3: "2 liters milk", "3 pounds chicken", "1.5 pounds chicken" (number/decimal + unit + item)
  if (!match) {
    match = cleaned.match(/^(\d+(?:\.\d+)?)\s+(liters?|pounds?|lbs?|kilos?|kg|grams?|g|cups?|pieces?|pcs|loaves?)\s+([a-z\s]+)$/i);
    if (match) {
      quantity = parseFloat(match[1]) || 1;
      unit = normalizeUnit(match[2]);
      itemName = match[3].trim();
    }
  }

  // Pattern 4: "2 L milk", "3 lb chicken", "1.5 kg chicken" (abbreviated units with decimals)
  if (!match) {
    match = cleaned.match(/^(\d+(?:\.\d+)?)\s*([lL]|lb|kg|g)\s+([a-z\s]+)$/i);
    if (match) {
      quantity = parseFloat(match[1]) || 1;
      unit = normalizeUnit(match[2]);
      itemName = match[3].trim();
    }
  }

  // Pattern 5: "five liters milk" (word number + unit + item)
  if (!match) {
    match = cleaned.match(/^(one|two|three|four|five|six|seven|eight|nine|ten)\s+(liters?|pounds?|lbs?|kilos?|kg|grams?|g)\s+([a-z\s]+)$/i);
    if (match) {
      quantity = wordToNumber[match[1].toLowerCase()] || 1;
      unit = normalizeUnit(match[2]);
      itemName = match[3].trim();
    }
  }

  // Pattern 6: "a loaf bread", "an apple" (article + item)
  if (!match) {
    match = cleaned.match(/^(?:a|an)\s+([a-z\s]+)$/i);
    if (match) {
      quantity = 1;
      itemName = match[1].trim();
      // Check if item name contains a unit
      const unitMatch = itemName.match(/\b(loaf|can|bottle|bag|box|pack)\b/);
      if (unitMatch) {
        unit = normalizeUnit(unitMatch[1]);
        itemName = itemName.replace(unitMatch[1], '').trim();
      }
    }
  }

  // Pattern 7: Just an item name without quantity
  if (!match && cleaned.length > 2) {
    itemName = cleaned;
    quantity = 1;
  }

  if (!itemName) return null;

  // Clean and correct item name
  itemName = cleanItemName(itemName);
  itemName = correctItemName(itemName);
  
  // If after cleaning, item name is empty, skip
  if (!itemName || itemName.trim().length === 0) return null;

  // Detect unit if not specified
  unit = detectUnitFromItem(itemName, unit);

  // Detect category
  const category = detectCategory(itemName);

  // Get storage location
  const storageLocation = getDefaultStorageLocation(category);

  // Normalize item name (capitalize properly)
  const normalizedName = normalizeItemName(itemName);

  return {
    itemName: normalizedName,
    quantity: quantity.toString(),
    unit,
    category,
    storageLocation,
    expirationDate: null, // Will be set by user in review table
    originalTranscript: originalSegment || segment, // Store original for review
  };
}

// Parse inventory items from transcript with improved logic
export function parseInventoryItems(transcript: string): ParsedItem[] {
  if (!transcript || transcript.trim().length === 0) {
    return [];
  }

  const items: ParsedItem[] = [];

  // Step 1: Clean the transcript
  const cleaned = cleanTranscript(transcript);
  
  // Step 2: Split into segments
  const segments = splitIntoSegments(cleaned);

  // Step 3: Parse each segment
  for (const segment of segments) {
    const parsed = parseSegment(segment, segment);
    if (parsed && parsed.itemName && parsed.itemName.trim().length > 0) {
      items.push(parsed);
    }
  }

  // If no items found but transcript exists, try parsing the whole thing
  if (items.length === 0 && cleaned.trim().length > 5) {
    const parsed = parseSegment(cleaned, transcript);
    if (parsed && parsed.itemName && parsed.itemName.trim().length > 0) {
      items.push(parsed);
    }
  }

  return items;
}

// Voice Recorder Class
export class VoiceRecorder {
  private recognition: any;
  private transcript: string = '';
  private isRecording: boolean = false;

  constructor() {
    // Check browser support
    const SpeechRecognition = (window as any).SpeechRecognition || 
                              (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      throw new Error('Speech recognition not supported in this browser');
    }

    this.recognition = new SpeechRecognition();
    this.recognition.continuous = true;
    this.recognition.interimResults = true;
    this.recognition.lang = 'en-US';

    this.recognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error);
    };

    this.recognition.onend = () => {
      this.isRecording = false;
    };
  }

  start(onTranscript: (text: string) => void): void {
    if (this.isRecording) {
      return;
    }

    this.transcript = '';
    this.isRecording = true;

    this.recognition.onresult = (event: any) => {
      const results = Array.from(event.results);
      this.transcript = results
        .map((result: any) => result[0].transcript)
        .join(' ');
      
      onTranscript(this.transcript);
    };

    try {
      this.recognition.start();
    } catch (error) {
      console.error('Error starting recognition:', error);
      this.isRecording = false;
    }
  }

  stop(): string {
    if (!this.isRecording) {
      return this.transcript;
    }

    try {
      this.recognition.stop();
      this.isRecording = false;
    } catch (error) {
      console.error('Error stopping recognition:', error);
    }

    return this.transcript;
  }

  isActive(): boolean {
    return this.isRecording;
  }

  getTranscript(): string {
    return this.transcript;
  }
}
