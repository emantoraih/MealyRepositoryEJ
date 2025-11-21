import { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import PrivateNav from '../components/PrivateNav';
import Modal from '../components/Modal';
import Toast from '../components/Toast';
import AddItemChoice from '../components/inventory/AddItemChoice';
import VoiceRecordingModal from '../components/inventory/VoiceRecordingModal';
import VoiceReviewTable from '../components/inventory/VoiceReviewTable';
import { Plus, Search, Edit2, Trash2, Calendar, ChevronDown, ChevronRight, ChevronsUpDown } from 'lucide-react';
import { ParsedItem, normalizeItemName, normalizeItemNameForComparison } from '../lib/voiceProcessing';

interface InventoryItem {
  id: string;
  name: string;
  quantity: number;
  unit: string | null;
  expiry_date: string | null;
  source: 'voice' | 'manual' | 'ocr' | 'receipt';
  category: string | null;
  created_at: string;
  storage_location?: string | null; // Optional until migration is run
}

// Smart Unit Filtering - Unit Categories
const unitsByType: Record<string, string[]> = {
  liquid: ['ml', 'liters', 'cups'],
  weight: ['grams', 'kg', 'oz', 'lbs'],
  count: ['pieces'],
  volume: ['tbsp', 'tsp', 'cups'],
  container: ['cans', 'bottles'],
};

// Item to Unit Type Mapping
const itemToUnitType: Record<string, string> = {
  // Liquids
  'milk': 'liquid',
  'juice': 'liquid',
  'water': 'liquid',
  'oil': 'liquid',
  'broth': 'liquid',
  'soup': 'liquid',
  'soda': 'liquid',
  'beer': 'liquid',
  'wine': 'liquid',
  'coffee': 'liquid',
  'tea': 'liquid',
  'yogurt': 'liquid',
  'cream': 'liquid',
  'buttermilk': 'liquid',
  'kefir': 'liquid',
  
  // Weights (Meat, Produce, Pantry)
  'chicken': 'weight',
  'beef': 'weight',
  'pork': 'weight',
  'fish': 'weight',
  'salmon': 'weight',
  'tuna': 'weight',
  'turkey': 'weight',
  'lamb': 'weight',
  'cheese': 'weight',
  'butter': 'weight',
  'rice': 'weight',
  'pasta': 'weight',
  'flour': 'weight',
  'sugar': 'weight',
  'tomatoes': 'weight',
  'potatoes': 'weight',
  'carrots': 'weight',
  'onions': 'weight',
  'peppers': 'weight',
  'mushrooms': 'weight',
  'broccoli': 'weight',
  'spinach': 'weight',
  'lettuce': 'weight',
  'cabbage': 'weight',
  'cucumber': 'weight',
  'zucchini': 'weight',
  'squash': 'weight',
  'corn': 'weight',
  'beans': 'weight',
  'lentils': 'weight',
  'quinoa': 'weight',
  'oats': 'weight',
  'cereal': 'weight',
  'nuts': 'weight',
  'seeds': 'weight',
  'chocolate': 'weight',
  'honey': 'weight',
  'peanut butter': 'weight',
  'jam': 'weight',
  
  // Count items
  'eggs': 'count',
  'apples': 'count',
  'oranges': 'count',
  'bananas': 'count',
  'avocados': 'count',
  'lemons': 'count',
  'limes': 'count',
  'peaches': 'count',
  'pears': 'count',
  'plums': 'count',
  'bagels': 'count',
  'buns': 'count',
  'rolls': 'count',
  'muffins': 'count',
  'donuts': 'count',
  
  // Containers
  'sauce': 'container',
  'pasta sauce': 'container',
  'tomato sauce': 'container',
  'pickles': 'container',
  'olives': 'container',
};

// Default units by type
const defaultUnits: Record<string, string> = {
  liquid: 'liters',
  weight: 'grams',
  count: 'pieces',
  volume: 'cups',
  container: 'cans',
};

// All available units (for items not in mapping)
const allUnits = [
  'pieces',
  'grams',
  'kg',
  'oz',
  'lbs',
  'ml',
  'liters',
  'cups',
  'tbsp',
  'tsp',
  'cans',
  'bottles',
];

// Helper function to normalize item name for matching (lowercase, no special chars)
function normalizeItemNameForMatching(name: string): string {
  return name.trim().toLowerCase().replace(/[^a-z0-9\s]/g, '');
}

// Get unit type from item name
function getUnitTypeForItem(itemName: string): string | null {
  const normalized = normalizeItemNameForMatching(itemName);
  
  // Check exact match first
  if (itemToUnitType[normalized]) {
    return itemToUnitType[normalized];
  }
  
  // Check if any key contains the item name or vice versa
  for (const [key, type] of Object.entries(itemToUnitType)) {
    if (normalized.includes(key) || key.includes(normalized)) {
      return type;
    }
  }
  
  return null;
}

// Get available units for an item
function getAvailableUnits(itemName: string): string[] {
  const unitType = getUnitTypeForItem(itemName);
  if (unitType && unitsByType[unitType]) {
    return unitsByType[unitType];
  }
  return allUnits;
}

// Get default unit for an item
function getDefaultUnit(itemName: string): string {
  const unitType = getUnitTypeForItem(itemName);
  if (unitType && defaultUnits[unitType]) {
    return defaultUnits[unitType];
  }
  return 'pieces'; // Fallback default
}

// Get unit type icon/emoji
function getUnitTypeIcon(unitType: string | null): string {
  if (!unitType) return '';
  const icons: Record<string, string> = {
    liquid: '💧',
    weight: '⚖️',
    count: '🔢',
    volume: '📏',
    container: '📦',
  };
  return icons[unitType] || '';
}

// Smart Category Detection - Item to Category Mapping
const itemToCategory: Record<string, string> = {
  // Produce
  'apples': 'Produce',
  'apple': 'Produce',
  'oranges': 'Produce',
  'orange': 'Produce',
  'bananas': 'Produce',
  'banana': 'Produce',
  'avocados': 'Produce',
  'avocado': 'Produce',
  'lemons': 'Produce',
  'lemon': 'Produce',
  'limes': 'Produce',
  'lime': 'Produce',
  'peaches': 'Produce',
  'peach': 'Produce',
  'pears': 'Produce',
  'pear': 'Produce',
  'plums': 'Produce',
  'plum': 'Produce',
  'tomatoes': 'Produce',
  'tomato': 'Produce',
  'potatoes': 'Produce',
  'potato': 'Produce',
  'carrots': 'Produce',
  'carrot': 'Produce',
  'onions': 'Produce',
  'onion': 'Produce',
  'peppers': 'Produce',
  'pepper': 'Produce',
  'mushrooms': 'Produce',
  'mushroom': 'Produce',
  'broccoli': 'Produce',
  'spinach': 'Produce',
  'lettuce': 'Produce',
  'cabbage': 'Produce',
  'cucumber': 'Produce',
  'zucchini': 'Produce',
  'squash': 'Produce',
  'corn': 'Produce',
  'beans': 'Produce',
  'green beans': 'Produce',
  
  // Meat & Seafood
  'chicken': 'Meat',
  'beef': 'Meat',
  'pork': 'Meat',
  'turkey': 'Meat',
  'lamb': 'Meat',
  'fish': 'Seafood',
  'salmon': 'Seafood',
  'tuna': 'Seafood',
  'shrimp': 'Seafood',
  'crab': 'Seafood',
  'lobster': 'Seafood',
  
  // Dairy & Eggs
  'milk': 'Dairy',
  'cheese': 'Dairy',
  'yogurt': 'Dairy',
  'butter': 'Dairy',
  'cream': 'Dairy',
  'sour cream': 'Dairy',
  'eggs': 'Dairy',
  'egg': 'Dairy',
  
  // Pantry
  'rice': 'Pantry',
  'pasta': 'Pantry',
  'flour': 'Pantry',
  'sugar': 'Pantry',
  'honey': 'Pantry',
  'oil': 'Pantry',
  'olive oil': 'Pantry',
  'lentils': 'Pantry',
  'quinoa': 'Pantry',
  'oats': 'Pantry',
  'cereal': 'Pantry',
  'bread': 'Bakery',
  'bagels': 'Bakery',
  'bagel': 'Bakery',
  'buns': 'Bakery',
  'rolls': 'Bakery',
  'muffins': 'Bakery',
  'muffin': 'Bakery',
  'donuts': 'Bakery',
  'donut': 'Bakery',
  
  // Beverages
  'juice': 'Beverages',
  'water': 'Beverages',
  'soda': 'Beverages',
  'beer': 'Beverages',
  'wine': 'Beverages',
  'coffee': 'Beverages',
  'tea': 'Beverages',
  
  // Frozen
  'ice cream': 'Frozen',
  'frozen vegetables': 'Frozen',
  'frozen fruit': 'Frozen',
  'frozen pizza': 'Frozen',
  
  // Condiments & Sauces
  'ketchup': 'Condiments',
  'mustard': 'Condiments',
  'mayonnaise': 'Condiments',
  'sauce': 'Condiments',
  'salsa': 'Condiments',
  'jam': 'Condiments',
  'peanut butter': 'Condiments',
  
  // Snacks
  'nuts': 'Snacks',
  'seeds': 'Snacks',
  'chips': 'Snacks',
  'crackers': 'Snacks',
  'chocolate': 'Snacks',
};

// Common categories for dropdown
const commonCategories = [
  'Produce',
  'Meat',
  'Seafood',
  'Dairy',
  'Pantry',
  'Bakery',
  'Beverages',
  'Frozen',
  'Condiments',
  'Snacks',
  'Other',
];

// Get category for an item
function getCategoryForItem(itemName: string): string | null {
  const normalized = normalizeItemNameForMatching(itemName);
  
  // Check exact match first
  if (itemToCategory[normalized]) {
    return itemToCategory[normalized];
  }
  
  // Check if any key contains the item name or vice versa
  for (const [key, category] of Object.entries(itemToCategory)) {
    if (normalized.includes(key) || key.includes(normalized)) {
      return category;
    }
  }
  
  return null;
}

// Format date to avoid timezone issues
function formatDate(dateString: string | null): string {
  if (!dateString) return '';
  // If date is in YYYY-MM-DD format, parse it directly without timezone conversion
  const date = new Date(dateString + 'T12:00:00'); // Use noon to avoid timezone shifts
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${month}/${day}/${year}`;
}

// Get expiration status color based on expiry date
function getExpirationColor(expiryDate: string | null): {
  textColor: string;
  bgColor: string;
  borderColor: string;
} {
  if (!expiryDate) {
    // Gray: No expiration set
    return {
      textColor: '#6B7280',
      bgColor: '#F3F4F6',
      borderColor: '#E5E7EB',
    };
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0); // Reset time to start of day
  
  const expiry = new Date(expiryDate + 'T12:00:00'); // Use noon to avoid timezone shifts
  expiry.setHours(0, 0, 0, 0);
  
  const daysUntilExpiry = Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  if (daysUntilExpiry < 0) {
    // Red: Expired
    return {
      textColor: '#EF4444',
      bgColor: '#FEE2E2',
      borderColor: '#FCA5A5',
    };
  } else if (daysUntilExpiry <= 3) {
    // Red: Expires within 3 days
    return {
      textColor: '#EF4444',
      bgColor: '#FEE2E2',
      borderColor: '#FCA5A5',
    };
  } else if (daysUntilExpiry <= 7) {
    // Yellow: Expires within 7 days
    return {
      textColor: '#F59E0B',
      bgColor: '#FEF3C7',
      borderColor: '#FCD34D',
    };
  } else {
    // Green: Fresh (> 7 days)
    return {
      textColor: '#10B981',
      bgColor: '#D1FAE5',
      borderColor: '#6EE7B7',
    };
  }
}

// Get category icon
function getCategoryIcon(category: string): string {
  const categoryLower = category.toLowerCase();
  const icons: Record<string, string> = {
    produce: '🥬',
    meat: '🍖',
    seafood: '🐟',
    dairy: '🥛',
    pantry: '🥫',
    bakery: '🍞',
    beverages: '🥤',
    frozen: '❄️',
    condiments: '🧂',
    snacks: '🍿',
    other: '📦',
    uncategorized: '📦',
  };
  
  // Check exact match first
  if (icons[categoryLower]) {
    return icons[categoryLower];
  }
  
  // Check partial matches
  if (categoryLower.includes('produce') || categoryLower.includes('vegetable') || categoryLower.includes('fruit')) {
    return '🥬';
  }
  if (categoryLower.includes('meat')) {
    return '🍖';
  }
  if (categoryLower.includes('seafood') || categoryLower.includes('fish')) {
    return '🐟';
  }
  if (categoryLower.includes('dairy') || categoryLower.includes('milk') || categoryLower.includes('cheese')) {
    return '🥛';
  }
  if (categoryLower.includes('pantry') || categoryLower.includes('grain')) {
    return '🥫';
  }
  if (categoryLower.includes('bakery') || categoryLower.includes('bread')) {
    return '🍞';
  }
  if (categoryLower.includes('beverage') || categoryLower.includes('drink')) {
    return '🥤';
  }
  if (categoryLower.includes('frozen')) {
    return '❄️';
  }
  if (categoryLower.includes('condiment') || categoryLower.includes('sauce')) {
    return '🧂';
  }
  if (categoryLower.includes('snack')) {
    return '🍿';
  }
  
  return icons.other;
}

export default function Inventory() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [filteredItems, setFilteredItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'expiring' | 'recent'>('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [showAddChoice, setShowAddChoice] = useState(false);
  const [showVoiceRecording, setShowVoiceRecording] = useState(false);
  const [showVoiceReview, setShowVoiceReview] = useState(false);
  const [parsedVoiceItems, setParsedVoiceItems] = useState<ParsedItem[]>([]);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [mealyUserId, setMealyUserId] = useState<string | null>(null);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    quantity: 1,
    unit: '',
    expiry_date: '',
    category: '',
    storage_location: '',
  });
  const [storageLocationError, setStorageLocationError] = useState<string | null>(null);
  const [availableUnits, setAvailableUnits] = useState<string[]>(allUnits);
  const [detectedUnitType, setDetectedUnitType] = useState<string | null>(null);
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());

  // Auto-suggest storage location based on category
  const getDefaultStorageLocation = (category: string): string => {
    const categoryLower = category.toLowerCase();
    if (categoryLower.includes('dairy') || categoryLower.includes('egg')) return 'refrigerator';
    if (categoryLower.includes('frozen')) return 'freezer';
    if (categoryLower.includes('pantry')) return 'pantry';
    if (categoryLower.includes('produce') || categoryLower.includes('vegetable') || categoryLower.includes('fruit')) return 'refrigerator';
    if (categoryLower.includes('meat') || categoryLower.includes('seafood') || categoryLower.includes('chicken')) return 'refrigerator';
    if (categoryLower.includes('bakery') || categoryLower.includes('bread')) return 'counter';
    if (categoryLower.includes('beverage') || categoryLower.includes('drink')) return 'refrigerator';
    return 'pantry'; // default
  };

  // Helper function to filter items with provided data (used during load)
  const filterAndSearchItemsWithData = useCallback((itemsToFilter: InventoryItem[]) => {
    let filtered = [...itemsToFilter];

    if (searchQuery) {
      filtered = filtered.filter((item) =>
        item.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (filterType === 'expiring') {
      const today = new Date();
      const sevenDaysFromNow = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
      filtered = filtered.filter((item) => {
        if (!item.expiry_date) return false;
        const expiryDate = new Date(item.expiry_date);
        return expiryDate >= today && expiryDate <= sevenDaysFromNow;
      });
    } else if (filterType === 'recent') {
      const threeDaysAgo = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000);
      filtered = filtered.filter((item) => new Date(item.created_at) >= threeDaysAgo);
    }

    setFilteredItems(filtered);
  }, [searchQuery, filterType]);

  const filterAndSearchItems = useCallback(() => {
    filterAndSearchItemsWithData(items);
  }, [items, filterAndSearchItemsWithData]);

  const loadInventory = useCallback(async () => {
    const { data: { session } } = await supabase.auth.getSession();

    if (!session) {
      navigate('/login');
      return;
    }

    const { data: userData, error: userError } = await supabase
      .from('mealy_users')
      .select('id')
      .eq('auth_user_id', session.user.id)
      .maybeSingle();

    if (userError) {
      console.error('Error loading user profile:', userError);
      setToast({ message: 'Error loading user profile', type: 'error' });
      setLoading(false);
      return;
    }

    if (!userData) {
      // If user doesn't have a profile, try to create one or show error
      console.warn('No mealy_users profile found for authenticated user');
      setToast({ 
        message: 'User profile not found. Please complete your profile setup.', 
        type: 'error' 
      });
      // Don't redirect - let user stay on page but show error
      setLoading(false);
      return;
    }

    setMealyUserId(userData.id);

    const { data: inventoryData, error } = await supabase
      .from('inventory_items')
      .select('*')
      .eq('mealy_user_id', userData.id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error loading inventory:', error);
      setToast({ message: 'Failed to load inventory', type: 'error' });
    } else {
      const loadedItems = inventoryData || [];
      setItems(loadedItems);
      // Apply filters immediately to update displayed items
      // Use setTimeout to ensure state has updated
      setTimeout(() => {
        filterAndSearchItemsWithData(loadedItems);
      }, 0);
    }

    setLoading(false);
  }, [navigate, filterAndSearchItemsWithData]);

  useEffect(() => {
    loadInventory();
  }, [loadInventory]);

  useEffect(() => {
    filterAndSearchItems();
  }, [filterAndSearchItems]);

  // Update available units and category when item name changes
  useEffect(() => {
    if (formData.name.trim()) {
      const units = getAvailableUnits(formData.name);
      const unitType = getUnitTypeForItem(formData.name);
      setAvailableUnits(units);
      setDetectedUnitType(unitType);
      
      // Auto-select default unit if current unit is not in available units
      const currentUnit = formData.unit;
      if (!currentUnit || !units.includes(currentUnit)) {
        const defaultUnit = getDefaultUnit(formData.name);
        setFormData(prev => ({ ...prev, unit: defaultUnit }));
      }
      
      // Auto-detect and populate category
      const detectedCategory = getCategoryForItem(formData.name);
      if (detectedCategory && !formData.category) {
        setFormData(prev => ({ ...prev, category: detectedCategory }));
        // Auto-update storage location based on detected category
        const defaultStorage = getDefaultStorageLocation(detectedCategory);
        if (defaultStorage) {
          setFormData(prev => ({ ...prev, storage_location: defaultStorage }));
        }
      }
    } else {
      // Reset to all units if name is empty
      setAvailableUnits(allUnits);
      setDetectedUnitType(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData.name]);

  const handleCategoryChange = (category: string) => {
    // Auto-suggest storage location if not already set
    if (!formData.storage_location && category) {
      const suggestedLocation = getDefaultStorageLocation(category);
      setFormData(prev => ({ ...prev, category, storage_location: suggestedLocation }));
    } else {
      setFormData(prev => ({ ...prev, category }));
    }
    setStorageLocationError(null);
  };

  const handleAddItem = async () => {
    if (!formData.name.trim() || !mealyUserId) {
      setToast({ message: 'Please enter an item name', type: 'error' });
      return;
    }
    
    // Auto-fill storage location if category is set but storage_location is not
    if (!formData.storage_location && formData.category) {
      const suggestedLocation = getDefaultStorageLocation(formData.category);
      setFormData(prev => ({ ...prev, storage_location: suggestedLocation }));
    }
    
    // Validate storage location (but allow proceeding if column doesn't exist)
    if (!formData.storage_location) {
      setStorageLocationError('Please select storage location');
      setToast({ message: 'Please select a storage location', type: 'error' });
      return;
    }

    // Step 1: Normalize the item name (Title Case)
    const normalizedName = normalizeItemName(formData.name);

    // Ensure date is stored in YYYY-MM-DD format to avoid timezone issues
    const expiryDate = formData.expiry_date 
      ? formData.expiry_date.split('T')[0] // Extract YYYY-MM-DD from date input
      : null;

    // Step 2: Check for existing items with same normalized name and expiry (ignore unit)
    // This allows merging chicken with different units (lbs vs kg) if same expiry
    let query = supabase
      .from('inventory_items')
      .select('*')
      .eq('mealy_user_id', mealyUserId);
    
    // Handle expiry_date filter (can be null - must use is.null, not eq.null)
    if (expiryDate) {
      query = query.eq('expiry_date', expiryDate);
    } else {
      query = query.is('expiry_date', null);
    }
    
    const { data: existingItems, error: fetchError } = await query;

    if (fetchError) {
      console.error('Error fetching existing items:', fetchError);
      setToast({ 
        message: `Failed to check for duplicates: ${fetchError.message}`, 
        type: 'error' 
      });
      return;
    }

    // Step 3: Find case-insensitive match (handles singular/plural)
    // Also ensure category is correct (chicken should always be Meat, not Produce)
    const normalizedNameForComparison = normalizeItemNameForComparison(formData.name);
    const duplicate = existingItems?.find(existing => {
      const existingNormalized = normalizeItemNameForComparison(existing.name);
      return existingNormalized === normalizedNameForComparison;
    });

    if (duplicate) {
      // MERGE: Add quantities together
      const existingQty = parseFloat(duplicate.quantity) || 0;
      const newQty = parseFloat(formData.quantity.toString()) || 0;
      const totalQty = existingQty + newQty;

      // Update existing item
      const updateData: {
        quantity: number;
        name?: string;
        storage_location?: string;
      } = {
        quantity: totalQty,
        name: normalizedName, // Use normalized name
      };

      if (formData.storage_location) {
        updateData.storage_location = formData.storage_location;
      }

      const { error: updateError } = await supabase
        .from('inventory_items')
        .update(updateData)
        .eq('id', duplicate.id);

      if (updateError) {
        console.error('Error updating merged item:', updateError);
        // Check if error is due to missing storage_location column
        const errorMsg = updateError.message?.toLowerCase() || '';
        const isColumnError = 
          updateError.code === '42703' || 
          errorMsg.includes('storage_location') || 
          errorMsg.includes("could not find the 'storage_location'");
        
        if (isColumnError && updateData.storage_location) {
          // Retry without storage_location
          delete updateData.storage_location;
          const { error: retryError } = await supabase
            .from('inventory_items')
            .update(updateData)
            .eq('id', duplicate.id);
          
          if (retryError) {
            setToast({ 
              message: `Failed to merge item: ${retryError.message}`, 
              type: 'error' 
            });
          } else {
            setToast({ 
              message: `Merged with existing item (now ${totalQty} ${formData.unit || 'units'})`, 
              type: 'success' 
            });
            setIsAddModalOpen(false);
            resetForm();
            loadInventory();
          }
        } else {
          setToast({ 
            message: `Failed to merge item: ${updateError.message}`, 
            type: 'error' 
          });
        }
      } else {
        setToast({ 
          message: `Merged with existing item (now ${totalQty} ${formData.unit || 'units'})`, 
          type: 'success' 
        });
        setIsAddModalOpen(false);
        resetForm();
        loadInventory();
      }
      return;
    }

    // CREATE: New item (no duplicate found)
    const insertData: {
      mealy_user_id: string;
      name: string;
      quantity: number;
      unit: string | null;
      expiry_date: string | null;
      category: string | null;
      source: string;
      storage_location?: string;
    } = {
      mealy_user_id: mealyUserId,
      name: normalizedName, // Use normalized name
      quantity: formData.quantity,
      unit: formData.unit || null,
      expiry_date: expiryDate,
      category: formData.category || null,
      source: 'manual',
    };

    // Add storage_location if provided
    // Note: If column doesn't exist yet, Supabase will ignore this field
    if (formData.storage_location) {
      insertData.storage_location = formData.storage_location;
    }

    const { error } = await supabase.from('inventory_items').insert(insertData);

    if (error) {
      console.error('Error adding item:', error);
      // Check if error is due to missing column
      const errorMsg = error.message?.toLowerCase() || '';
      const isColumnError = 
        error.code === '42703' || 
        errorMsg.includes('storage_location') || 
        errorMsg.includes("could not find the 'storage_location'") ||
        errorMsg.includes('column') && errorMsg.includes('storage_location');
      
      if (isColumnError) {
        // Try again without storage_location
        const { error: retryError } = await supabase.from('inventory_items').insert({
          mealy_user_id: mealyUserId,
          name: normalizedName, // Use normalized name
          quantity: formData.quantity,
          unit: formData.unit || null,
          expiry_date: expiryDate,
          category: formData.category || null,
          source: 'manual',
        });
        
        if (retryError) {
          setToast({ 
            message: `Failed to add item: ${retryError.message || 'Unknown error'}. Please check console for details.`, 
            type: 'error' 
          });
        } else {
          setToast({ 
            message: 'Item added successfully (storage_location column not found - run migration to enable this feature)', 
            type: 'success' 
          });
          setIsAddModalOpen(false);
          resetForm();
          loadInventory();
        }
      } else {
        // Other error
        const errorMessage = error.message || error.details || 'Unknown error';
        setToast({ 
          message: `Failed to add item: ${errorMessage}`, 
          type: 'error' 
        });
      }
    } else {
      setToast({ message: 'Item added successfully', type: 'success' });
      setIsAddModalOpen(false);
      resetForm();
      loadInventory();
    }
  };

  const handleUpdateItem = async () => {
    if (!editingItem || !formData.name.trim()) return;

    // Validate storage location
    if (!formData.storage_location) {
      setStorageLocationError('Please select storage location');
      return;
    }

    // Ensure date is stored in YYYY-MM-DD format to avoid timezone issues
    const expiryDate = formData.expiry_date 
      ? formData.expiry_date.split('T')[0] // Extract YYYY-MM-DD from date input
      : null;

    // Prepare update data - only include storage_location if provided
    const updateData: {
      name: string;
      quantity: number;
      unit: string | null;
      expiry_date: string | null;
      category: string | null;
      storage_location?: string;
    } = {
      name: formData.name,
      quantity: formData.quantity,
      unit: formData.unit || null,
      expiry_date: expiryDate,
      category: formData.category || null,
    };

    // Add storage_location if it's provided (column may not exist if migration hasn't run)
    if (formData.storage_location) {
      updateData.storage_location = formData.storage_location;
    }

    const { error } = await supabase
      .from('inventory_items')
      .update(updateData)
      .eq('id', editingItem.id);

    if (error) {
      console.error('Error updating item:', error);
      // Check if error is due to missing column
      const errorMsg = error.message?.toLowerCase() || '';
      const isColumnError = 
        error.code === '42703' || 
        errorMsg.includes('storage_location') || 
        errorMsg.includes("could not find the 'storage_location'");
      
      if (isColumnError) {
        // Try again without storage_location
        const { error: retryError } = await supabase
          .from('inventory_items')
          .update({
            name: formData.name,
            quantity: formData.quantity,
            unit: formData.unit || null,
            expiry_date: expiryDate,
            category: formData.category || null,
          })
          .eq('id', editingItem.id);
        
        if (retryError) {
          setToast({ 
            message: `Failed to update item: ${retryError.message || 'Unknown error'}`, 
            type: 'error' 
          });
        } else {
          setToast({ 
            message: 'Item updated successfully (storage_location column not found - run migration to enable this feature)', 
            type: 'success' 
          });
          setEditingItem(null);
          resetForm();
          loadInventory();
        }
      } else {
        const errorMessage = error.message || error.details || 'Failed to update item';
        setToast({ 
          message: `Failed to update item: ${errorMessage}`, 
          type: 'error' 
        });
      }
    } else {
      setToast({ message: 'Item updated successfully', type: 'success' });
      setEditingItem(null);
      resetForm();
      loadInventory();
    }
  };

  const handleDeleteItem = async (id: string) => {
    if (!confirm('Are you sure you want to delete this item?')) return;

    const { error } = await supabase.from('inventory_items').delete().eq('id', id);

    if (error) {
      console.error('Error deleting item:', error);
      setToast({ message: 'Failed to delete item', type: 'error' });
    } else {
      setToast({ message: 'Item deleted successfully', type: 'success' });
      loadInventory();
    }
  };

  const openEditModal = (item: InventoryItem) => {
    setEditingItem(item);
    // Format expiry_date for HTML date input (YYYY-MM-DD format)
    let formattedDate = '';
    if (item.expiry_date) {
      // Extract YYYY-MM-DD from date string (handle both date-only and ISO datetime formats)
      formattedDate = item.expiry_date.split('T')[0];
    }
    setFormData({
      name: item.name,
      quantity: item.quantity,
      unit: item.unit || '',
      expiry_date: formattedDate,
      category: item.category || '',
      storage_location: item.storage_location || '',
    });
    setStorageLocationError(null);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      quantity: 1,
      unit: '',
      expiry_date: '',
      category: '',
      storage_location: '',
    });
    setStorageLocationError(null);
    setAvailableUnits(allUnits);
    setDetectedUnitType(null);
  };

  const groupedItems = useMemo(() => {
    return filteredItems.reduce((acc, item) => {
      const category = item.category || 'Uncategorized';
      if (!acc[category]) acc[category] = [];
      acc[category].push(item);
      return acc;
    }, {} as Record<string, InventoryItem[]>);
  }, [filteredItems]);

  const categoryKeys = useMemo(() => Object.keys(groupedItems), [groupedItems]);

  // Auto-expand all categories on first load
  useEffect(() => {
    if (categoryKeys.length > 0) {
      setExpandedCategories(prev => {
        // Only auto-expand if no categories are expanded yet (first load)
        if (prev.size === 0) {
          return new Set(categoryKeys);
        }
        // Otherwise, keep existing expanded state but add any new categories
        const newSet = new Set(prev);
        categoryKeys.forEach(cat => {
          if (!newSet.has(cat)) {
            newSet.add(cat);
          }
        });
        return newSet;
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categoryKeys.join(',')]); // Only trigger when category list changes

  // Toggle category expansion
  const toggleCategory = (category: string) => {
    setExpandedCategories(prev => {
      const newSet = new Set(prev);
      if (newSet.has(category)) {
        newSet.delete(category);
      } else {
        newSet.add(category);
      }
      return newSet;
    });
  };

  // Collapse all categories
  const collapseAllCategories = () => {
    setExpandedCategories(new Set());
  };

  // Expand all categories
  const expandAllCategories = () => {
    setExpandedCategories(new Set(categoryKeys));
  };

  // Check if all categories are expanded
  const areAllExpanded = categoryKeys.length > 0 && expandedCategories.size === categoryKeys.length;
  
  // Toggle between expand all and collapse all
  const toggleExpandCollapseAll = () => {
    if (areAllExpanded) {
      collapseAllCategories();
    } else {
      expandAllCategories();
    }
  };

  // Handle add item choice
  const handleVoiceSelect = () => {
    setShowAddChoice(false);
    setShowVoiceRecording(true);
  };

  const handleManualSelect = () => {
    setShowAddChoice(false);
    setIsAddModalOpen(true);
  };

  // Handle voice recording completion - show review table instead of saving directly
  const handleVoiceComplete = (items: ParsedItem[]) => {
    if (!items || items.length === 0) {
      setToast({ 
        message: 'No items detected. Please try again.', 
        type: 'error' 
      });
      return;
    }
    setShowVoiceRecording(false);
    setParsedVoiceItems(items);
    setShowVoiceReview(true);
  };

  // Handle user confirmation after reviewing items
  const handleVoiceReviewConfirm = async (items: ParsedItem[]) => {
    // Save items first (this already calls loadInventory at the end)
    await handleSaveVoiceItems(items);
    // Close modal after saving completes
    setShowVoiceReview(false);
  };

  // Handle back button from review table
  const handleVoiceReviewBack = () => {
    setShowVoiceReview(false);
    setShowVoiceRecording(true);
  };

  // Save voice items to inventory with case-insensitive merging
  const handleSaveVoiceItems = async (items: ParsedItem[]) => {
    if (!mealyUserId || items.length === 0) return;

    let successCount = 0;
    let mergedCount = 0;
    let errorCount = 0;

    for (const item of items) {
      try {
        // Step 1: Normalize the item name for comparison
        const normalizedName = normalizeItemName(item.itemName);

        // Step 2: Check for existing items with same normalized name, unit, and expiry
        let query = supabase
          .from('inventory_items')
          .select('*')
          .eq('mealy_user_id', mealyUserId);
        
        // Handle unit filter (can be null)
        if (item.unit) {
          query = query.eq('unit', item.unit);
        } else {
          query = query.is('unit', null);
        }
        
        // Handle expiry_date filter (can be null - must use is.null, not eq.null)
        if (item.expirationDate) {
          query = query.eq('expiry_date', item.expirationDate);
        } else {
          query = query.is('expiry_date', null);
        }
        
        const { data: existingItems, error: fetchError } = await query;

        if (fetchError) {
          console.error('Error fetching existing items:', fetchError);
          errorCount++;
          continue;
        }

        // Step 3: Find case-insensitive match (handles singular/plural)
        const normalizedNameForComparison = normalizeItemNameForComparison(item.itemName);
        const duplicate = existingItems?.find(existing => {
          const existingNormalized = normalizeItemNameForComparison(existing.name);
          return existingNormalized === normalizedNameForComparison;
        });

        if (duplicate) {
          // MERGE: Add quantities
          const existingQty = parseFloat(duplicate.quantity) || 0;
          const newQty = parseFloat(item.quantity) || 1;
          const totalQty = existingQty + newQty;

          // Update existing item
          const updateData: {
            quantity: number;
            name?: string;
            storage_location?: string;
          } = {
            quantity: totalQty,
            name: normalizedName, // Use normalized name
          };

          if (item.storageLocation) {
            updateData.storage_location = item.storageLocation;
          }

          const { error: updateError } = await supabase
            .from('inventory_items')
            .update(updateData)
            .eq('id', duplicate.id);

          if (updateError) {
            console.error('Error updating merged item:', updateError);
            // Check if error is due to missing storage_location column
            const errorMsg = updateError.message?.toLowerCase() || '';
            const isColumnError = 
              updateError.code === '42703' || 
              errorMsg.includes('storage_location') || 
              errorMsg.includes("could not find the 'storage_location'");
            
            if (isColumnError && updateData.storage_location) {
              // Retry without storage_location
              delete updateData.storage_location;
              const { error: retryError } = await supabase
                .from('inventory_items')
                .update(updateData)
                .eq('id', duplicate.id);
              
              if (retryError) {
                console.error('Error updating merged item (retry):', retryError);
                errorCount++;
              } else {
                successCount++;
                mergedCount++;
              }
            } else {
              errorCount++;
            }
          } else {
            successCount++;
            mergedCount++;
          }
        } else {
          // CREATE: New item

          const insertData: {
            mealy_user_id: string;
            name: string;
            quantity: number;
            unit: string | null;
            expiry_date: string | null;
            category: string | null;
            source: string;
            storage_location?: string;
          } = {
            mealy_user_id: mealyUserId,
            name: normalizedName, // Use normalized name
            quantity: parseFloat(item.quantity) || 1,
            unit: item.unit || null,
            expiry_date: item.expirationDate || null,
            category: item.category || null,
            source: 'voice',
          };

          if (item.storageLocation) {
            insertData.storage_location = item.storageLocation;
          }

          const { error } = await supabase.from('inventory_items').insert(insertData);

          if (error) {
            console.error('Error adding voice item:', error);
            // Check if error is due to missing storage_location column
            const errorMsg = error.message?.toLowerCase() || '';
            const isColumnError = 
              error.code === '42703' || 
              errorMsg.includes('storage_location') || 
              errorMsg.includes("could not find the 'storage_location'");
            
            if (isColumnError && insertData.storage_location) {
              // Retry without storage_location
              delete insertData.storage_location;
              const { error: retryError } = await supabase.from('inventory_items').insert(insertData);
              
              if (retryError) {
                console.error('Error adding voice item (retry):', retryError);
                errorCount++;
              } else {
                successCount++;
              }
            } else {
              errorCount++;
            }
          } else {
            successCount++;
          }
        }
      } catch (err) {
        console.error('Error saving voice item:', err);
        errorCount++;
      }
    }

    // Show results
    if (successCount > 0) {
      const message = mergedCount > 0
        ? `Successfully processed ${successCount} item${successCount > 1 ? 's' : ''} (${mergedCount} merged)${errorCount > 0 ? `, ${errorCount} failed` : ''}`
        : `Successfully added ${successCount} item${successCount > 1 ? 's' : ''} from voice input${errorCount > 0 ? ` (${errorCount} failed)` : ''}`;
      
      setToast({
        message,
        type: successCount === items.length ? 'success' : 'error',
      });
      loadInventory();
    } else {
      setToast({
        message: `Failed to add items: ${errorCount} error${errorCount > 1 ? 's' : ''}`,
        type: 'error',
      });
    }
  };

  // Cleanup function to merge duplicate items in database
  // Expose to window for console access: window.mergeDuplicates()
  const mergeDuplicateItems = async () => {
    if (!mealyUserId) {
      setToast({ message: 'User not authenticated', type: 'error' });
      return;
    }

    const { data: items, error } = await supabase
      .from('inventory_items')
      .select('*')
      .eq('mealy_user_id', mealyUserId);

    if (error) {
      console.error('Error fetching items:', error);
      setToast({ message: `Failed to fetch items: ${error.message}`, type: 'error' });
      return;
    }

    if (!items || items.length === 0) {
      setToast({ message: 'No items to merge', type: 'success' });
      return;
    }

    // Group by: normalized name (singular) + unit + expiration
    const groups = new Map<string, typeof items>();

    for (const item of items) {
      // Use comparison function to handle singular/plural
      const normalizedNameForComparison = normalizeItemNameForComparison(item.name);
      const key = `${normalizedNameForComparison}-${item.unit || 'null'}-${item.expiry_date || 'null'}`;

      if (!groups.has(key)) {
        groups.set(key, []);
      }
      groups.get(key)!.push(item);
    }

    let mergedCount = 0;
    let itemsMerged = 0;

    // Process groups with duplicates
    for (const [, group] of groups.entries()) {
      if (group.length > 1) {
        // Sort by creation date (keep oldest)
        group.sort((a, b) => 
          new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
        );

        const [first, ...rest] = group;
        const totalQty = group.reduce((sum, item) => 
          sum + (parseFloat(item.quantity.toString()) || 0), 0
        );

        const normalizedName = normalizeItemName(first.name);

        // Update first item with total quantity and normalized name
        const updateData: {
          quantity: number;
          name: string;
          storage_location?: string;
        } = {
          quantity: totalQty,
          name: normalizedName,
        };

        if (first.storage_location) {
          updateData.storage_location = first.storage_location;
        }

        const { error: updateError } = await supabase
          .from('inventory_items')
          .update(updateData)
          .eq('id', first.id);

        if (updateError) {
          console.error('❌ Failed to update:', updateError);
          // Check if error is due to missing storage_location column
          const errorMsg = updateError.message?.toLowerCase() || '';
          const isColumnError = 
            updateError.code === '42703' || 
            errorMsg.includes('storage_location');
          
          if (isColumnError && updateData.storage_location) {
            delete updateData.storage_location;
            const { error: retryError } = await supabase
              .from('inventory_items')
              .update(updateData)
              .eq('id', first.id);
            
            if (retryError) {
              console.error('❌ Failed to update (retry):', retryError);
              continue;
            }
          } else {
            continue;
          }
        }

        // Delete duplicates
        const idsToDelete = rest.map(item => item.id);
        const { error: deleteError } = await supabase
          .from('inventory_items')
          .delete()
          .in('id', idsToDelete);

        if (deleteError) {
          console.error('❌ Failed to delete duplicates:', deleteError);
          continue;
        }

        mergedCount++;
        itemsMerged += rest.length;
      }
    }

    if (mergedCount > 0) {
      setToast({
        message: `Merged ${mergedCount} duplicate group${mergedCount > 1 ? 's' : ''} (${itemsMerged} items removed)`,
        type: 'success',
      });
      loadInventory();
    } else {
      setToast({
        message: 'No duplicates found',
        type: 'success',
      });
    }

    return {
      totalItems: items.length,
      uniqueGroups: groups.size,
      mergedGroups: mergedCount,
      itemsRemoved: itemsMerged,
    };
  };

  // Expose mergeDuplicateItems to window for console access
  useEffect(() => {
    (window as unknown as Record<string, unknown>).mergeDuplicates = mergeDuplicateItems;
    return () => {
      delete (window as unknown as Record<string, unknown>).mergeDuplicates;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mealyUserId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <PrivateNav />
        <div className="flex items-center justify-center py-12">
          <div className="text-gray-600">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <PrivateNav />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">My Fridge & Pantry</h1>
              <p className="mt-1 text-gray-600">Track your food inventory</p>
            </div>
            <button
              onClick={() => setShowAddChoice(true)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[var(--accent)] text-white rounded-lg hover:opacity-90 transition-all font-medium"
            >
              <Plus size={20} />
              Add Item
            </button>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-4 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search items..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:border-transparent"
              />
            </div>
            <div className="flex gap-2 items-center">
              <button
                onClick={() => setFilterType('all')}
                className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                  filterType === 'all'
                    ? 'bg-[var(--accent)] text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                All
              </button>
              <button
                onClick={() => setFilterType('expiring')}
                className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                  filterType === 'expiring'
                    ? 'bg-[var(--accent)] text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Expiring Soon
              </button>
              <button
                onClick={() => setFilterType('recent')}
                className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                  filterType === 'recent'
                    ? 'bg-[var(--accent)] text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Recently Added
              </button>
              
              {/* Collapse/Expand All Button */}
              {categoryKeys.length > 0 && (
                <button
                  onClick={toggleExpandCollapseAll}
                  className="px-3 py-2 rounded-lg font-medium text-sm transition-all bg-gray-100 text-gray-700 hover:bg-gray-200 flex items-center gap-2 border border-gray-200"
                  title={areAllExpanded ? 'Collapse all categories' : 'Expand all categories'}
                >
                  <ChevronsUpDown size={16} />
                  <span className="hidden sm:inline">
                    {areAllExpanded ? 'Collapse All' : 'Expand All'}
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>

        {filteredItems.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <div className="max-w-md mx-auto">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="text-gray-400" size={32} />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {searchQuery || filterType !== 'all' ? 'No items found' : 'Your inventory is empty'}
              </h3>
              <p className="text-gray-600 mb-6">
                {searchQuery || filterType !== 'all'
                  ? 'Try adjusting your search or filters'
                  : 'Start adding items to track your food inventory'}
              </p>
              <button
                onClick={() => setShowAddChoice(true)}
                className="inline-flex items-center gap-2 px-6 py-3 bg-[var(--accent)] text-white rounded-lg hover:opacity-90 transition-all font-medium"
              >
                <Plus size={20} />
                Add Your First Item
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {Object.entries(groupedItems).map(([category, categoryItems]) => {
              const isExpanded = expandedCategories.has(category);
              const categoryIcon = getCategoryIcon(category);
              
              return (
                <div key={category} className="bg-white rounded-lg shadow-md overflow-hidden">
                  <div 
                    className="bg-gray-50 px-4 py-3 border-b border-gray-200 cursor-pointer hover:bg-gray-100 transition-colors"
                    onClick={() => toggleCategory(category)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        {isExpanded ? (
                          <ChevronDown className="text-gray-500" size={20} />
                        ) : (
                          <ChevronRight className="text-gray-500" size={20} />
                        )}
                        <span className="text-2xl">{categoryIcon}</span>
                        <div>
                          <h3 className="font-semibold text-gray-900">{category}</h3>
                          <p className="text-sm text-gray-600">{categoryItems.length} {categoryItems.length === 1 ? 'item' : 'items'}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  {isExpanded && (
                    <div className="divide-y divide-gray-200">
                      {categoryItems.map((item) => (
                    <div key={item.id} className="p-4 hover:bg-gray-50 transition-colors">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h4 className="font-medium text-gray-900">{item.name}</h4>
                          </div>
                          <div className="flex items-center gap-4 text-sm text-gray-600">
                            <span>
                              Quantity: {item.quantity} {item.unit}
                            </span>
                            {item.expiry_date ? (
                              <span 
                                className="flex items-center gap-1 px-2 py-1 rounded-md border font-medium"
                                style={{
                                  color: getExpirationColor(item.expiry_date).textColor,
                                  backgroundColor: getExpirationColor(item.expiry_date).bgColor,
                                  borderColor: getExpirationColor(item.expiry_date).borderColor,
                                }}
                              >
                                <Calendar size={14} />
                                Expires: {formatDate(item.expiry_date)}
                              </span>
                            ) : (
                              <span 
                                className="flex items-center gap-1 px-2 py-1 rounded-md border font-medium"
                                style={{
                                  color: getExpirationColor(null).textColor,
                                  backgroundColor: getExpirationColor(null).bgColor,
                                  borderColor: getExpirationColor(null).borderColor,
                                }}
                              >
                                <Calendar size={14} />
                                No expiration
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => openEditModal(item)}
                            className="p-2 text-gray-600 hover:text-[var(--accent)] hover:bg-gray-100 rounded-lg transition-colors"
                          >
                            <Edit2 size={18} />
                          </button>
                          <button
                            onClick={() => handleDeleteItem(item.id)}
                            className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </div>
                    </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add Item Choice Modal */}
      <AddItemChoice
        isOpen={showAddChoice}
        onClose={() => setShowAddChoice(false)}
        onVoiceSelect={handleVoiceSelect}
        onManualSelect={handleManualSelect}
      />

      {/* Voice Recording Modal */}
      <VoiceRecordingModal
        isOpen={showVoiceRecording}
        onClose={() => setShowVoiceRecording(false)}
        onComplete={handleVoiceComplete}
      />

      {/* Voice Review Table Modal */}
      <VoiceReviewTable
        isOpen={showVoiceReview}
        onClose={() => setShowVoiceReview(false)}
        items={parsedVoiceItems}
        onSave={handleVoiceReviewConfirm}
        onBack={handleVoiceReviewBack}
        commonCategories={commonCategories}
        allUnits={allUnits}
        getDefaultStorageLocation={getDefaultStorageLocation}
      />

      <Modal
        isOpen={isAddModalOpen || editingItem !== null}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingItem(null);
          resetForm();
        }}
        title={editingItem ? 'Edit Item' : 'Add Item'}
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Item Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
              placeholder="e.g., Milk, Eggs, Bread"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
              <input
                type="number"
                min="0"
                step="0.5"
                value={formData.quantity}
                onChange={(e) => {
                  const value = e.target.value;
                  // Allow empty input for better UX
                  if (value === '') {
                    setFormData({ ...formData, quantity: 0 });
                  } else {
                    const numValue = parseFloat(value);
                    // Only update if valid number
                    if (!isNaN(numValue) && numValue >= 0) {
                      setFormData({ ...formData, quantity: numValue });
                    }
                  }
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                placeholder="e.g., 1.5"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Unit
                {detectedUnitType && (
                  <span className="ml-2 text-xs text-gray-500 font-normal">
                    {getUnitTypeIcon(detectedUnitType)} Showing {detectedUnitType} units
                  </span>
                )}
              </label>
              <select
                value={formData.unit}
                onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
              >
                <option value="">Select unit</option>
                {availableUnits.map((unit) => (
                  <option key={unit} value={unit}>
                    {unit}
                  </option>
                ))}
              </select>
              {formData.name.trim() && !detectedUnitType && (
                <p className="mt-1 text-xs text-gray-500">
                  💡 Tip: Common items like "milk" or "chicken" will show filtered units
                </p>
              )}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Category
              {formData.name.trim() && getCategoryForItem(formData.name) && (
                <span className="ml-2 text-xs text-green-600 font-normal">
                  ✨ Auto-detected
                </span>
              )}
            </label>
            <select
              value={formData.category}
              onChange={(e) => handleCategoryChange(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
            >
              <option value="">Select category</option>
              {commonCategories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Storage Location <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.storage_location}
              onChange={(e) => {
                setFormData({ ...formData, storage_location: e.target.value });
                setStorageLocationError(null);
              }}
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--accent)] ${
                storageLocationError ? 'border-red-300' : 'border-gray-300'
              }`}
            >
              <option value="">Select storage location</option>
              <option value="refrigerator">🧊 Refrigerator</option>
              <option value="freezer">❄️ Freezer</option>
              <option value="pantry">🏺 Pantry</option>
              <option value="counter">🪴 Counter</option>
            </select>
            {storageLocationError && (
              <p className="mt-1 text-sm text-red-600">{storageLocationError}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Expiry Date</label>
            <input
              type="date"
              value={formData.expiry_date}
              onChange={(e) => setFormData({ ...formData, expiry_date: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
            />
          </div>
          <div className="flex gap-3 pt-4">
            <button
              onClick={() => {
                setIsAddModalOpen(false);
                setEditingItem(null);
                resetForm();
              }}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors font-medium"
            >
              Cancel
            </button>
            <button
              onClick={editingItem ? handleUpdateItem : handleAddItem}
              className="flex-1 px-4 py-2 bg-[var(--accent)] text-white rounded-lg hover:opacity-90 transition-all font-medium"
            >
              {editingItem ? 'Update' : 'Add'}
            </button>
          </div>
        </div>
      </Modal>

      {toast && (
        <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
      )}
    </div>
  );
}
