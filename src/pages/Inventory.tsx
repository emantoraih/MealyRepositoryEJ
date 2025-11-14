import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import PrivateNav from '../components/PrivateNav';
import Modal from '../components/Modal';
import Badge from '../components/Badge';
import Toast from '../components/Toast';
import { Plus, Search, Filter, Edit2, Trash2, X, Calendar } from 'lucide-react';

interface InventoryItem {
  id: string;
  name: string;
  quantity: number;
  unit: string | null;
  expiry_date: string | null;
  source: 'voice' | 'manual' | 'ocr' | 'receipt';
  category: string | null;
  created_at: string;
}

export default function Inventory() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [filteredItems, setFilteredItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'expiring' | 'recent'>('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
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
  });

  useEffect(() => {
    loadInventory();
  }, [navigate]);

  useEffect(() => {
    filterAndSearchItems();
  }, [items, searchQuery, filterType]);

  const loadInventory = async () => {
    const { data: { session } } = await supabase.auth.getSession();

    if (!session) {
      navigate('/login');
      return;
    }

    const { data: userData } = await supabase
      .from('mealy_users')
      .select('id')
      .eq('auth_user_id', session.user.id)
      .maybeSingle();

    if (!userData) {
      navigate('/preferences');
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
      setItems(inventoryData || []);
    }

    setLoading(false);
  };

  const filterAndSearchItems = () => {
    let filtered = [...items];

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
  };

  const handleAddItem = async () => {
    if (!formData.name.trim() || !mealyUserId) return;

    const { error } = await supabase.from('inventory_items').insert({
      mealy_user_id: mealyUserId,
      name: formData.name,
      quantity: formData.quantity,
      unit: formData.unit || null,
      expiry_date: formData.expiry_date || null,
      category: formData.category || null,
      source: 'manual',
    });

    if (error) {
      console.error('Error adding item:', error);
      setToast({ message: 'Failed to add item', type: 'error' });
    } else {
      setToast({ message: 'Item added successfully', type: 'success' });
      setIsAddModalOpen(false);
      resetForm();
      loadInventory();
    }
  };

  const handleUpdateItem = async () => {
    if (!editingItem || !formData.name.trim()) return;

    const { error } = await supabase
      .from('inventory_items')
      .update({
        name: formData.name,
        quantity: formData.quantity,
        unit: formData.unit || null,
        expiry_date: formData.expiry_date || null,
        category: formData.category || null,
      })
      .eq('id', editingItem.id);

    if (error) {
      console.error('Error updating item:', error);
      setToast({ message: 'Failed to update item', type: 'error' });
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
    setFormData({
      name: item.name,
      quantity: item.quantity,
      unit: item.unit || '',
      expiry_date: item.expiry_date || '',
      category: item.category || '',
    });
  };

  const resetForm = () => {
    setFormData({
      name: '',
      quantity: 1,
      unit: '',
      expiry_date: '',
      category: '',
    });
  };

  const groupedItems = filteredItems.reduce((acc, item) => {
    const category = item.category || 'Uncategorized';
    if (!acc[category]) acc[category] = [];
    acc[category].push(item);
    return acc;
  }, {} as Record<string, InventoryItem[]>);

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
              onClick={() => setIsAddModalOpen(true)}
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
            <div className="flex gap-2">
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
                onClick={() => setIsAddModalOpen(true)}
                className="inline-flex items-center gap-2 px-6 py-3 bg-[var(--accent)] text-white rounded-lg hover:opacity-90 transition-all font-medium"
              >
                <Plus size={20} />
                Add Your First Item
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {Object.entries(groupedItems).map(([category, categoryItems]) => (
              <div key={category} className="bg-white rounded-lg shadow-md overflow-hidden">
                <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
                  <h3 className="font-semibold text-gray-900">{category}</h3>
                  <p className="text-sm text-gray-600">{categoryItems.length} items</p>
                </div>
                <div className="divide-y divide-gray-200">
                  {categoryItems.map((item) => (
                    <div key={item.id} className="p-4 hover:bg-gray-50 transition-colors">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h4 className="font-medium text-gray-900">{item.name}</h4>
                            <Badge label={item.source} variant={item.source} />
                          </div>
                          <div className="flex items-center gap-4 text-sm text-gray-600">
                            <span>
                              Quantity: {item.quantity} {item.unit}
                            </span>
                            {item.expiry_date && (
                              <span className="flex items-center gap-1">
                                <Calendar size={14} />
                                Expires: {new Date(item.expiry_date).toLocaleDateString()}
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
              </div>
            ))}
          </div>
        )}
      </div>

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
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
              <input
                type="number"
                min="0"
                step="0.1"
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: Number(e.target.value) })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Unit</label>
              <input
                type="text"
                value={formData.unit}
                onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                placeholder="e.g., kg, lbs, pieces"
              />
            </div>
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
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
            <input
              type="text"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
              placeholder="e.g., Dairy, Produce, Meat"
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
