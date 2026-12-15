import {ExternalLink, RefreshCw, Search, Trash2} from 'lucide-react';
import {useState} from 'react';
import {useStore} from '../../context/StoreContext';
import {formatPKR, OrderRecord, OrderStatus} from '../../data/products';

interface AdminOrdersTabProps {
  orders: OrderRecord[];
  loading: boolean;
  onRefresh: () => Promise<void>;
}

const ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Dispatched',
  'Delivered',
  'Cancelled',
];

const STATUS_BADGE: Record<OrderStatus, string> = {
  Pending: 'bg-amber-100 text-amber-800 border-amber-200',
  Confirmed: 'bg-blue-100 text-blue-800 border-blue-200',
  Dispatched: 'bg-purple-100 text-purple-800 border-purple-200',
  Delivered: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  Cancelled: 'bg-red-100 text-red-800 border-red-200',
};

export function AdminOrdersTab({orders, loading, onRefresh}: AdminOrdersTabProps) {
  const {updateOrderStatus, deleteOrder} = useStore();
  const [statusFilter, setStatusFilter] = useState<'All' | OrderStatus>('All');
  const [search, setSearch] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [notice, setNotice] = useState('');

  const filtered = orders.filter((order) => {
    const matchesStatus = statusFilter === 'All' || order.status === statusFilter;
    const q = search.trim().toLowerCase();
    const matchesQuery =
      !q ||
      order.orderNumber.toLowerCase().includes(q) ||
      order.customerName.toLowerCase().includes(q) ||
      order.phone.toLowerCase().includes(q) ||
      order.city.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  const handleStatusChange = async (id: string, nextStatus: OrderStatus) => {
    setBusyId(id);
    setNotice('');
    try {
      await updateOrderStatus(id, nextStatus);
      await onRefresh();
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Failed to update order status.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setBusyId(id);
    setNotice('');
    try {
      await deleteOrder(id);
      setConfirmDeleteId(null);
      await onRefresh();
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Failed to delete order.');
    } finally {
      setBusyId(null);
    }
  };

  const toWaNumber = (raw: string) => {
    const digits = raw.replace(/\D/g, '');
    if (digits.startsWith('0')) return `92${digits.slice(1)}`;
    return digits;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-[#141A18]">Customer COD Orders</h2>
          <p className="text-xs text-[#55615C]">
            Live orders placed through Jalip Online Mart checkout.
          </p>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="inline-flex items-center gap-2 self-start rounded-md border border-[#0B3B2E]/20 bg-white px-3.5 py-2 text-xs font-semibold text-[#0B3B2E] hover:bg-[#F2EDE3] disabled:opacity-60 cursor-pointer"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Orders</span>
        </button>
      </div>

      {notice && (
        <div className="rounded-md border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
          {notice}
        </div>
      )}

      {/* Search & Status Tabs */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#55615C]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order #, name, phone, city..."
            className="w-full rounded-md border border-[#0B3B2E]/20 bg-white py-2 pl-9 pr-3 text-xs text-[#141A18] focus:border-[#0B3B2E] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(['All', ...ORDER_STATUSES] as const).map((status) => {
            const active = statusFilter === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0B3B2E] text-[#FAF8F4]'
                    : 'border border-[#0B3B2E]/15 bg-white text-[#47544F] hover:bg-[#F2EDE3]'
                }`}
              >
                {status}
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-lg border border-[#0B3B2E]/10 bg-white p-10 text-center text-sm text-[#55615C]">
          {orders.length === 0
            ? 'No orders recorded yet. Orders submitted from Checkout will appear here.'
            : 'No orders match your current search or filter.'}
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((order) => (
            <div
              key={order.id}
              className="rounded-lg border border-[#0B3B2E]/12 bg-white p-5 shadow-xs space-y-4"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between border-b border-[#0B3B2E]/8 pb-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-sans text-base font-bold tabular-nums text-[#0B3B2E]">
                      #{order.orderNumber}
                    </span>
                    <span
                      className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${
                        STATUS_BADGE[order.status] ?? STATUS_BADGE.Pending
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-[#141A18]">
                    {order.customerName} ·{' '}
                    <span className="font-sans tabular-nums text-[#0B3B2E]">{order.phone}</span>
                  </p>
                  <p className="text-xs text-[#55615C]">
                    {order.address}, <strong className="text-[#141A18]">{order.city}</strong>
                  </p>
                  {order.notes && (
                    <p className="text-xs italic text-[#B8862D]">Note: {order.notes}</p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                  <select
                    aria-label={`Order ${order.orderNumber} status`}
                    value={order.status}
                    disabled={busyId === order.id}
                    onChange={(e) => handleStatusChange(order.id, e.target.value as OrderStatus)}
                    className="rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-2.5 py-1.5 text-xs font-semibold text-[#141A18] focus:border-[#0B3B2E] focus:outline-none cursor-pointer"
                  >
                    {ORDER_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>

                  <a
                    href={`https://wa.me/${toWaNumber(order.phone)}?text=${encodeURIComponent(
                      `Assalam-o-Alaikum ${order.customerName}! Regarding your Jalip Online Mart Order #${order.orderNumber} (Total: ${formatPKR(order.total)}), current status is: ${order.status}.`,
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-md bg-[#25D366] px-2.5 py-1.5 text-xs font-semibold text-white hover:opacity-90"
                  >
                    <span>WhatsApp</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>

                  {confirmDeleteId === order.id ? (
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleDelete(order.id)}
                        disabled={busyId === order.id}
                        className="rounded bg-red-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-red-700 cursor-pointer"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="rounded border border-[#0B3B2E]/20 px-2 py-1.5 text-xs text-[#55615C] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(order.id)}
                      aria-label={`Delete order ${order.orderNumber}`}
                      className="rounded-md border border-red-200 p-1.5 text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Order Items */}
              <div className="rounded-md bg-[#FAF8F4] p-3.5 space-y-1.5 text-xs">
                {order.items.map((item, idx) => (
                  <div
                    key={`${item.productId}-${idx}`}
                    className="flex items-center justify-between gap-4 text-[#141A18]"
                  >
                    <span className="truncate">
                      {item.name} ({item.variantLabel}) × {item.quantity}
                    </span>
                    <span className="font-sans font-semibold tabular-nums shrink-0">
                      {formatPKR(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                ))}
                <div className="flex items-center justify-between border-t border-[#0B3B2E]/10 pt-2 text-[#55615C]">
                  <span>Delivery Fee</span>
                  <span className="font-sans tabular-nums">
                    {order.deliveryFee === 0 ? 'Free' : formatPKR(order.deliveryFee)}
                  </span>
                </div>
                <div className="flex items-center justify-between font-bold text-sm text-[#0B3B2E]">
                  <span>Total (COD)</span>
                  <span className="font-sans tabular-nums">{formatPKR(order.total)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
