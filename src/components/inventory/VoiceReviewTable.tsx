import { useState, useEffect } from 'react';
import Modal from '../Modal';
import { ParsedItem } from '../../lib/voiceProcessing';
import { Edit2, Trash2, Plus, X } from 'lucide-react';

interface EditableItem extends ParsedItem {
  id: string; // Temporary ID for React keys
}

interface VoiceReviewTableProps {
  isOpen: boolean;
  onClose: () => void;
  items: ParsedItem[];
  onSave: (items: ParsedItem[]) => void;
  onBack: () => void;
  commonCategories: string[];
  allUnits: string[];
  getDefaultStorageLocation: (category: string) => string;
}

export default function VoiceReviewTable({
  isOpen,
  onClose,
  items,
  onSave,
  onBack,
  commonCategories,
  allUnits,
  getDefaultStorageLocation,
}: VoiceReviewTableProps) {
  const [editableItems, setEditableItems] = useState<EditableItem[]>([]);

  // Initialize editable items from parsed items
  useEffect(() => {
    if (items && items.length > 0) {
      const editable = items.map((item, index) => ({
        ...item,
        id: `temp-${index}-${Date.now()}`,
        // Ensure all required fields have defaults
        itemName: item.itemName || '',
        quantity: item.quantity || '1',
        unit: item.unit || 'pieces',
        category: item.category || 'Other',
        storageLocation: item.storageLocation || getDefaultStorageLocation(item.category || 'Other'),
        expirationDate: item.expirationDate || null,
      }));
      setEditableItems(editable);
    }
  }, [items, getDefaultStorageLocation]);

  const updateItem = (id: string, field: keyof EditableItem, value: any) => {
    setEditableItems(prev =>
      prev.map(item => {
        if (item.id === id) {
          const updated = { ...item, [field]: value };
          // Auto-update storage location if category changes
          if (field === 'category') {
            updated.storageLocation = getDefaultStorageLocation(value || 'Other');
          }
          return updated;
        }
        return item;
      })
    );
  };

  const removeItem = (id: string) => {
    setEditableItems(prev => prev.filter(item => item.id !== id));
  };

  const addBlankRow = () => {
    const newItem: EditableItem = {
      id: `temp-new-${Date.now()}`,
      itemName: '',
      quantity: '1',
      unit: 'pieces',
      category: 'Other',
      storageLocation: 'pantry',
      expirationDate: null,
      originalTranscript: '',
    };
    setEditableItems(prev => [...prev, newItem]);
  };

  const handleSave = () => {
    // Validate all items have at least a name
    const validItems = editableItems.filter(item => item.itemName.trim().length > 0);
    
    if (validItems.length === 0) {
      alert('Please add at least one item with a name before saving.');
      return;
    }

    // Convert editable items back to ParsedItem format
    const itemsToSave: ParsedItem[] = validItems.map(item => ({
      itemName: item.itemName.trim(),
      quantity: item.quantity,
      unit: item.unit,
      category: item.category,
      storageLocation: item.storageLocation,
      expirationDate: item.expirationDate,
      originalTranscript: item.originalTranscript || '',
    }));

    onSave(itemsToSave);
  };

  const handleClose = () => {
    setEditableItems([]);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Review & Edit Items" size="xl">
      <div className="space-y-4">
        <p className="text-sm text-gray-600 mb-4">
          Review the extracted items and make any necessary corrections before saving. 
          You can edit, add, or remove items below.
        </p>

        {editableItems.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <p>No items to review. Click "Add Item" below to add an item manually.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Item Name</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Quantity</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Unit</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Category</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Storage</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Expires</th>
                  <th className="text-center py-3 px-4 text-sm font-semibold text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {editableItems.map((item, index) => (
                  <tr key={item.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                    <td className="py-3 px-4">
                      <input
                        type="text"
                        value={item.itemName}
                        onChange={(e) => updateItem(item.id, 'itemName', e.target.value)}
                        className="w-full px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-[var(--accent)] text-sm"
                        placeholder="Item name"
                      />
                    </td>
                    <td className="py-3 px-4">
                      <input
                        type="number"
                        min="0"
                        step="0.5"
                        value={item.quantity}
                        onChange={(e) => {
                          const value = e.target.value;
                          if (value === '' || (!isNaN(parseFloat(value)) && parseFloat(value) >= 0)) {
                            updateItem(item.id, 'quantity', value === '' ? '0' : value);
                          }
                        }}
                        className="w-full px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-[var(--accent)] text-sm"
                      />
                    </td>
                    <td className="py-3 px-4">
                      <select
                        value={item.unit}
                        onChange={(e) => updateItem(item.id, 'unit', e.target.value)}
                        className="w-full px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-[var(--accent)] text-sm"
                      >
                        {allUnits.map(unit => (
                          <option key={unit} value={unit}>{unit}</option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 px-4">
                      <select
                        value={item.category}
                        onChange={(e) => updateItem(item.id, 'category', e.target.value)}
                        className="w-full px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-[var(--accent)] text-sm"
                      >
                        {commonCategories.map(cat => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 px-4">
                      <select
                        value={item.storageLocation}
                        onChange={(e) => updateItem(item.id, 'storageLocation', e.target.value)}
                        className="w-full px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-[var(--accent)] text-sm"
                      >
                        <option value="refrigerator">🧊 Refrigerator</option>
                        <option value="freezer">❄️ Freezer</option>
                        <option value="pantry">🏺 Pantry</option>
                        <option value="counter">🪴 Counter</option>
                      </select>
                    </td>
                    <td className="py-3 px-4">
                      <input
                        type="date"
                        value={item.expirationDate ? item.expirationDate.split('T')[0] : ''}
                        onChange={(e) => {
                          const dateValue = e.target.value ? e.target.value : null;
                          updateItem(item.id, 'expirationDate', dateValue);
                        }}
                        className="w-full px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-[var(--accent)] text-sm"
                      />
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        onClick={() => removeItem(item.id)}
                        className="p-1 text-red-600 hover:text-red-800 hover:bg-red-50 rounded transition-colors"
                        title="Remove item"
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex items-center justify-between pt-4 border-t border-gray-200">
          <button
            onClick={addBlankRow}
            className="flex items-center gap-2 px-4 py-2 text-[var(--accent)] hover:bg-green-50 rounded-lg transition-colors font-medium text-sm"
          >
            <Plus size={16} />
            Add Item
          </button>
          <p className="text-sm text-gray-600">
            {editableItems.filter(item => item.itemName.trim().length > 0).length} item(s) ready to save
          </p>
        </div>

        <div className="flex gap-3 pt-4">
          <button
            onClick={onBack}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors font-medium"
          >
            Back to Recording
          </button>
          <button
            onClick={handleClose}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors font-medium"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={editableItems.filter(item => item.itemName.trim().length > 0).length === 0}
            className="flex-1 px-4 py-2 bg-[var(--accent)] text-white rounded-lg hover:opacity-90 transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Confirm & Save Items
          </button>
        </div>
      </div>
    </Modal>
  );
}

