import { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, LogOut, Plus, RefreshCw, Search, Utensils } from 'lucide-react';
import NavBar from '@/components/NavBar';
import StatusBadge from '@/components/StatusBadge';
import OrderCard from '@/components/OrderCard';
import EmptyState from '@/components/EmptyState';
import { OrderCardSkeleton } from '@/components/Skeleton';
import {
  createDish,
  fetchAdminDishes,
  fetchAllOrders,
  fetchCategories,
  searchDishImages,
  updateDish,
  updateOrderStatus,
} from '@/api/admin';
import type { CreateDishRequest, ImageSearchResult } from '@/api/admin';
import { useAuthStore } from '@/store/useAuthStore';
import type { Category, Dish } from '@/types/dish';
import type { Order, OrderStatus } from '@/types/order';
import { formatPrice } from '@/utils/format';
import toast from 'react-hot-toast';

type AdminTab = 'orders' | 'dishes';
type StatusFilter = 'all' | OrderStatus;

const statusOptions: Array<{ label: string; value: StatusFilter }> = [
  { label: 'All', value: 'all' },
  { label: 'Preparing', value: 'preparing' },
  { label: 'Ready', value: 'ready' },
  { label: 'Picked', value: 'picked' },
];

const emptyDishForm: CreateDishRequest = {
  name: '',
  price: 0,
  categoryId: 0,
  stock: 20,
  imageUrl: '',
  aiImageQuery: '',
};

function buildItemsSummary(order: Order) {
  if (order.items.length === 0) return 'No items';

  return order.items
    .map((item) => `${item.dishName} x${item.quantity}`)
    .join(', ');
}

function createCachedImageResult(url: string): ImageSearchResult {
  return {
    id: 'cached',
    thumb: url,
    regular: url,
    raw: url,
    author: '',
    authorUrl: '',
    description: 'Cached image',
    source: 'AI-cache',
  };
}

function getNextOrderAction(order: Order): {
  label: string;
  status: OrderStatus;
  tone: 'primary' | 'neutral';
} | null {
  if (order.status === 'preparing') {
    return { label: 'Mark ready', status: 'ready', tone: 'primary' };
  }

  if (order.status === 'ready') {
    return { label: 'Confirm picked', status: 'picked', tone: 'neutral' };
  }

  return null;
}

export default function AdminPage() {
  const { isAuthenticated, login, logout, loginError, loading: authLoading } =
    useAuthStore();

  const [password, setPassword] = useState('');
  const [tab, setTab] = useState<AdminTab>('orders');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [orderActionId, setOrderActionId] = useState<number | null>(null);
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [dishesLoading, setDishesLoading] = useState(false);
  const [savingDish, setSavingDish] = useState(false);
  const [dishForm, setDishForm] = useState<CreateDishRequest>(emptyDishForm);
  const [editingId, setEditingId] = useState<number | undefined>(undefined);
  const [imageQuery, setImageQuery] = useState('');
  const [manualImageUrl, setManualImageUrl] = useState('');
  const [searchResultsEdit, setSearchResultsEdit] = useState<ImageSearchResult[]>(
    []
  );
  const [searchingEdit, setSearchingEdit] = useState(false);
  const [editAiCacheUrl, setEditAiCacheUrl] = useState<string | undefined>(
    undefined
  );

  const selectedDish = useMemo(
    () => dishes.find((dish) => dish.id === editingId),
    [dishes, editingId]
  );

  const loadOrders = useCallback(async () => {
    setOrdersLoading(true);
    try {
      const data = await fetchAllOrders(
        statusFilter === 'all' ? undefined : statusFilter
      );
      setOrders(data);
    } catch {
      toast.error('Failed to load orders');
    } finally {
      setOrdersLoading(false);
    }
  }, [statusFilter]);

  const loadDishes = useCallback(async () => {
    setDishesLoading(true);
    try {
      const [dishData, categoryData] = await Promise.all([
        fetchAdminDishes(),
        fetchCategories(),
      ]);
      setDishes(dishData);
      setCategories(categoryData);
      setDishForm((current) => ({
        ...current,
        categoryId: current.categoryId || categoryData[0]?.id || 0,
      }));
    } catch {
      toast.error('Failed to load dishes');
    } finally {
      setDishesLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return;

    if (tab === 'orders') {
      void loadOrders();
      return;
    }

    void loadDishes();
  }, [isAuthenticated, loadDishes, loadOrders, tab]);

  const handleLogin = async () => {
    const ok = await login(password);
    if (ok) {
      setPassword('');
      toast.success('Login successful');
    }
  };

  const handleOrderAction = async (order: Order) => {
    const action = getNextOrderAction(order);
    if (!action) return;

    setOrderActionId(order.id);
    try {
      await updateOrderStatus(order.id, { status: action.status });
      toast.success(action.status === 'ready' ? 'Order marked ready' : 'Pickup confirmed');
      await loadOrders();
    } catch {
      toast.error('Failed to update order status');
    } finally {
      setOrderActionId(null);
    }
  };

  const handleCreateDish = async () => {
    if (!dishForm.name.trim()) {
      toast.error('Please enter dish name');
      return;
    }

    if (!dishForm.categoryId) {
      toast.error('Please select category');
      return;
    }

    if (dishForm.price <= 0) {
      toast.error('Price must be greater than 0');
      return;
    }

    setSavingDish(true);
    try {
      await createDish({
        ...dishForm,
        name: dishForm.name.trim(),
        imageUrl: dishForm.imageUrl?.trim() || '',
        aiImageQuery: dishForm.aiImageQuery?.trim() || dishForm.name.trim(),
      });
      toast.success('Dish added');
      setDishForm({
        ...emptyDishForm,
        categoryId: categories[0]?.id || 0,
      });
      await loadDishes();
    } catch {
      toast.error('Failed to add dish');
    } finally {
      setSavingDish(false);
    }
  };

  const handleSelectDish = (dish: Dish) => {
    setEditingId(dish.id);
    setImageQuery(dish.aiImageQuery ?? dish.name);
    setManualImageUrl(dish.imageUrl ?? '');
    setEditAiCacheUrl(dish.aiImageCacheUrl);
    setSearchResultsEdit([]);
  };

  const handleSaveManualImage = async () => {
    if (!selectedDish) return;

    try {
      await updateDish(selectedDish.id, {
        imageUrl: manualImageUrl.trim(),
        aiImageQuery: imageQuery.trim() || selectedDish.name,
      });
      toast.success('Image updated');
      await loadDishes();
    } catch {
      toast.error('Failed to update image');
    }
  };

  const handleUseSearchImage = async (item: ImageSearchResult) => {
    if (!selectedDish) return;

    try {
      await updateDish(selectedDish.id, {
        imageUrl: item.regular,
        aiImageQuery: imageQuery.trim() || selectedDish.name,
      });
      setManualImageUrl(item.regular);
      toast.success('Image selected');
      await loadDishes();
    } catch {
      toast.error('Failed to save image');
    }
  };

  const handleAISearchEdit = async () => {
    const searchQuery =
      imageQuery.trim() || selectedDish?.aiImageQuery || selectedDish?.name || '';

    if (editAiCacheUrl) {
      setSearchResultsEdit([createCachedImageResult(editAiCacheUrl)]);
      return;
    }

    if (!searchQuery) {
      toast.error('Please enter an image search keyword');
      return;
    }

    setSearchingEdit(true);
    try {
      const { results } = await searchDishImages(searchQuery, 1, 6, editingId);
      setSearchResultsEdit(results);
    } catch {
      toast.error('Image search failed');
      setSearchResultsEdit([]);
    } finally {
      setSearchingEdit(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
        <div className="w-full max-w-sm rounded-lg bg-white p-5 shadow-sm">
          <h1 className="text-lg font-semibold text-gray-900">Admin Login</h1>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') void handleLogin();
            }}
            placeholder="Admin password"
            className="mt-4 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-primary-400"
          />
          {loginError ? (
            <p className="mt-2 text-xs text-red-500">{loginError}</p>
          ) : null}
          <button
            type="button"
            onClick={() => void handleLogin()}
            disabled={authLoading || password.length === 0}
            className="btn-primary mt-4 w-full"
          >
            {authLoading ? 'Logging in...' : 'Login'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <NavBar
        title="Admin"
        showCart={false}
        rightAction={
          <button
            type="button"
            onClick={logout}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-500 active:bg-gray-100"
            aria-label="Logout"
          >
            <LogOut size={18} />
          </button>
        }
      />

      <main className="px-4 pb-8 pt-3">
        <div className="mb-3 grid grid-cols-2 rounded-lg bg-gray-100 p-1">
          <button
            type="button"
            onClick={() => setTab('orders')}
            className={`rounded-md py-2 text-sm font-medium ${
              tab === 'orders' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'
            }`}
          >
            Orders
          </button>
          <button
            type="button"
            onClick={() => setTab('dishes')}
            className={`rounded-md py-2 text-sm font-medium ${
              tab === 'dishes' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'
            }`}
          >
            Dishes
          </button>
        </div>

        {tab === 'orders' ? (
          <section>
            <div className="mb-3 flex items-center gap-2 overflow-x-auto">
              {statusOptions.map((option) => (
                <button
                  type="button"
                  key={option.value}
                  onClick={() => setStatusFilter(option.value)}
                  className={`whitespace-nowrap rounded-full px-3 py-1.5 text-sm ${
                    statusFilter === option.value
                      ? 'bg-primary-500 text-white'
                      : 'bg-white text-gray-600'
                  }`}
                >
                  {option.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => void loadOrders()}
                className="ml-auto flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-white text-gray-500"
                aria-label="Refresh orders"
              >
                <RefreshCw size={16} />
              </button>
            </div>

            {ordersLoading ? (
              <div className="space-y-3">
                <OrderCardSkeleton />
                <OrderCardSkeleton />
              </div>
            ) : orders.length === 0 ? (
              <EmptyState title="No orders" description="No orders match this filter" />
            ) : (
              <div className="space-y-3">
                {orders.map((order) => {
                  const action = getNextOrderAction(order);

                  return (
                    <OrderCard
                      key={order.id}
                      pickupNo={order.pickupNo}
                      createdAt={order.createdAt}
                      totalAmount={order.totalAmount}
                      itemsSummary={buildItemsSummary(order)}
                      statusBadge={<StatusBadge status={order.status} size="sm" />}
                      actionButton={
                        action ? (
                          <button
                            type="button"
                            onClick={() => void handleOrderAction(order)}
                            disabled={orderActionId === order.id}
                            className={`flex w-full items-center justify-center gap-1 ${
                              action.tone === 'primary'
                                ? 'btn-primary'
                                : 'rounded-lg border border-primary-400 py-2.5 text-sm font-semibold text-primary-500 active:bg-primary-50'
                            }`}
                          >
                            <Check size={16} />
                            {orderActionId === order.id ? 'Updating...' : action.label}
                          </button>
                        ) : (
                          <div className="rounded-lg bg-gray-50 py-2.5 text-center text-sm text-gray-400">
                            Completed
                          </div>
                        )
                      }
                    />
                  );
                })}
              </div>
            )}
          </section>
        ) : (
          <section>
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-gray-900">
                  Dish Management
                </h2>
                <p className="text-xs text-gray-400">
                  {categories.length} categories, {dishes.length} dishes
                </p>
              </div>
              <button
                type="button"
                onClick={() => void loadDishes()}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-gray-500"
                aria-label="Refresh dishes"
              >
                <RefreshCw size={16} />
              </button>
            </div>

            <div className="mb-4 rounded-lg bg-white p-3 shadow-sm">
              <div className="mb-3 flex items-center gap-2">
                <Utensils size={18} className="text-primary-500" />
                <h3 className="text-sm font-semibold text-gray-900">Add dish</h3>
              </div>
              <div className="grid gap-2">
                <input
                  value={dishForm.name}
                  onChange={(event) =>
                    setDishForm((current) => ({
                      ...current,
                      name: event.target.value,
                      aiImageQuery: current.aiImageQuery || event.target.value,
                    }))
                  }
                  className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-primary-400"
                  placeholder="Dish name"
                />
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="number"
                    value={dishForm.price || ''}
                    onChange={(event) =>
                      setDishForm((current) => ({
                        ...current,
                        price: Number(event.target.value),
                      }))
                    }
                    className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-primary-400"
                    placeholder="Price"
                  />
                  <input
                    type="number"
                    value={dishForm.stock}
                    onChange={(event) =>
                      setDishForm((current) => ({
                        ...current,
                        stock: Number(event.target.value),
                      }))
                    }
                    className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-primary-400"
                    placeholder="Stock"
                  />
                  <select
                    value={dishForm.categoryId}
                    onChange={(event) =>
                      setDishForm((current) => ({
                        ...current,
                        categoryId: Number(event.target.value),
                      }))
                    }
                    className="rounded-lg border border-gray-200 px-2 py-2 text-sm outline-none focus:border-primary-400"
                  >
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>
                <input
                  value={dishForm.imageUrl ?? ''}
                  onChange={(event) =>
                    setDishForm((current) => ({
                      ...current,
                      imageUrl: event.target.value,
                    }))
                  }
                  className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-primary-400"
                  placeholder="Image URL or local path, optional"
                />
                <div className="flex gap-2">
                  <input
                    value={dishForm.aiImageQuery ?? ''}
                    onChange={(event) =>
                      setDishForm((current) => ({
                        ...current,
                        aiImageQuery: event.target.value,
                      }))
                    }
                    className="min-w-0 flex-1 rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-primary-400"
                    placeholder="AI image keyword, optional"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setDishForm((current) => ({
                        ...current,
                        aiImageQuery: current.name,
                      }))
                    }
                    className="rounded-lg bg-gray-100 px-3 text-xs font-medium text-gray-600"
                  >
                    Suggest
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => void handleCreateDish()}
                  disabled={savingDish}
                  className="btn-primary flex items-center justify-center gap-1"
                >
                  <Plus size={16} />
                  {savingDish ? 'Adding...' : 'Add dish'}
                </button>
              </div>
            </div>

            {dishesLoading ? (
              <div className="text-sm text-gray-500">Loading...</div>
            ) : dishes.length === 0 ? (
              <EmptyState title="No dishes" description="No manageable dishes yet" />
            ) : (
              <div className="space-y-3">
                {dishes.map((dish) => (
                  <div key={dish.id} className="card p-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-semibold text-gray-900">
                          {dish.name}
                        </h3>
                        <p className="mt-1 text-xs text-gray-500">
                          Stock {dish.stock} / {formatPrice(dish.price)}
                        </p>
                        <p className="mt-1 text-xs text-gray-400">
                          {dish.isAvailable ? 'Available' : 'Hidden'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleSelectDish(dish)}
                        className="rounded-lg bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-600"
                      >
                        Images
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {selectedDish ? (
              <div className="mt-4 rounded-lg bg-white p-3 shadow-sm">
                <div className="mb-2 text-sm font-semibold text-gray-900">
                  Images for {selectedDish.name}
                </div>
                <div className="space-y-2">
                  <input
                    value={manualImageUrl}
                    onChange={(event) => setManualImageUrl(event.target.value)}
                    className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-primary-400"
                    placeholder="Paste image URL or local path"
                  />
                  <button
                    type="button"
                    onClick={() => void handleSaveManualImage()}
                    className="w-full rounded-lg border border-primary-400 py-2 text-sm font-semibold text-primary-500 active:bg-primary-50"
                  >
                    Save image
                  </button>
                </div>

                <div className="mt-3 flex gap-2">
                  <input
                    value={imageQuery}
                    onChange={(event) => setImageQuery(event.target.value)}
                    className="min-w-0 flex-1 rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-primary-400"
                    placeholder="Image keyword"
                  />
                  <button
                    type="button"
                    onClick={() => void handleAISearchEdit()}
                    disabled={searchingEdit}
                    className="btn-primary flex items-center gap-1 px-3"
                  >
                    <Search size={16} />
                    {searchingEdit ? 'Searching' : 'Search'}
                  </button>
                </div>

                {searchResultsEdit.length > 0 ? (
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    {searchResultsEdit.map((item) => (
                      <button
                        type="button"
                        key={item.id}
                        onClick={() => void handleUseSearchImage(item)}
                        className="overflow-hidden rounded-lg bg-gray-100 text-left"
                      >
                        <img
                          src={item.thumb}
                          alt={item.description || selectedDish.name}
                          className="aspect-square w-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            ) : null}
          </section>
        )}
      </main>
    </div>
  );
}