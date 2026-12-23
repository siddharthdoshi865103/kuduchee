import React, { useEffect, useState } from 'react';
import { orderService, type OrderData, type OrderItemData } from '../../../services/orderService';
import toast from 'react-hot-toast';
import {
  ClipboardList,
  CheckCircle2,
  XCircle,
  Truck,
  ExternalLink,
  Search,
  X,
  AlertCircle,
  Copy,
} from 'lucide-react';
import { AnimatedModal, StaggerGrid, StaggerItem } from '../../../components/ui/Motion';
import { motion } from 'framer-motion';

const ORDER_STATUS_BADGE: Record<string, string> = {
  PENDING_VERIFICATION: 'bg-[#D69151]/20 text-charcoal border-[#D69151]/55',
  APPROVED: 'bg-[#A8BC8F]/25 text-charcoal border-[#A8BC8F]/60',
  PROCESSING: 'bg-[#C2B280]/25 text-charcoal border-[#C2B280]/60',
  SHIPPED: 'bg-[#C2B280] text-charcoal border-[#C2B280]',
  OUT_FOR_DELIVERY: 'bg-[#D69151] text-warm-white border-[#D69151]',
  DELIVERED: 'bg-[#A8BC8F] text-charcoal border-[#A8BC8F]',
  CANCEL_REQUESTED: 'bg-[#CEAA9D]/35 text-charcoal border-[#CEAA9D]',
  CANCELLED: 'bg-charcoal/10 text-charcoal border-charcoal/25',
  REFUND_PROCESSED: 'bg-[#A8BC8F]/35 text-charcoal border-[#A8BC8F]',
  REJECTED: 'bg-[#CEAA9D]/45 text-charcoal border-[#CEAA9D]',
};

export const AdminOrders: React.FC = () => {
  const [orders, setOrders] = useState<OrderData[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [search, setSearch] = useState('');

  // Modals State
  const [selectedOrder, setSelectedOrder] = useState<OrderData | null>(null);

  // Reject Modal State
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [rejecting, setRejecting] = useState(false);

  // Delivery Status Modal State
  const [isDeliveryModalOpen, setIsDeliveryModalOpen] = useState(false);
  const [deliveryStatus, setDeliveryStatus] = useState<string>('PROCESSING');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [courierPartner, setCourierPartner] = useState('');
  const [trackingNotes, setTrackingNotes] = useState('');
  const [updatingDelivery, setUpdatingDelivery] = useState(false);

  // Proof Image Preview Modal State
  const [previewImageUrl, setPreviewImageUrl] = useState<string | null>(null);
  const [approvingId, setApprovingId] = useState<number | null>(null);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const data = await orderService.getOrders();
      let filtered = data;

      if (statusFilter) {
        filtered = filtered.filter((o) => o.status === statusFilter);
      }
      if (search) {
        const q = search.toLowerCase();
        filtered = filtered.filter(
          (o) =>
            (o.order_number || '').toLowerCase().includes(q) ||
            (o.customer_username || '').toLowerCase().includes(q) ||
            (o.customer_email || '').toLowerCase().includes(q) ||
            (o.utr_number || '').toLowerCase().includes(q)
        );
      }

      setOrders(filtered);
    } catch {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [statusFilter, search]);

  const handleApprove = async (orderId: number) => {
    try {
      setApprovingId(orderId);
      await orderService.approveOrder(orderId);
      toast.success('Order & Payment Approved!');
      loadOrders();
    } catch {
      toast.error('Failed to approve order');
    } finally {
      setApprovingId(null);
    }
  };

  const openRejectModal = (order: OrderData) => {
    setSelectedOrder(order);
    setRejectionReason('');
    setIsRejectModalOpen(true);
  };

  const handleConfirmReject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    if (!rejectionReason.trim()) {
      toast.error('A rejection reason is required to notify the customer.');
      return;
    }

    try {
      setRejecting(true);
      await orderService.rejectOrder(selectedOrder.id, rejectionReason.trim());
      toast.success('Order rejected and customer notified.');
      setIsRejectModalOpen(false);
      loadOrders();
    } catch {
      toast.error('Failed to reject order');
    } finally {
      setRejecting(false);
    }
  };

  const openDeliveryModal = (order: OrderData) => {
    setSelectedOrder(order);
    setDeliveryStatus(order.status === 'PENDING_VERIFICATION' ? 'APPROVED' : order.status);
    setTrackingNumber(order.tracking_number || '');
    setCourierPartner(order.courier_partner || '');
    setTrackingNotes(order.tracking_notes || '');
    setIsDeliveryModalOpen(true);
  };

  const handleConfirmDeliveryUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;

    try {
      setUpdatingDelivery(true);
      await orderService.updateDelivery(selectedOrder.id, {
        status: deliveryStatus,
        tracking_number: trackingNumber.trim(),
        courier_partner: courierPartner.trim(),
        tracking_notes: trackingNotes.trim(),
      });
      toast.success('Delivery status & tracking notes updated!');
      setIsDeliveryModalOpen(false);
      loadOrders();
    } catch {
      toast.error('Failed to update delivery');
    } finally {
      setUpdatingDelivery(false);
    }
  };

  return (
    <div className="space-y-8 font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-warm-gray/40 pb-6">
        <div>
          <h1 className="font-brand text-3xl text-charcoal mb-1">Order Workflow &amp; Verification</h1>
          <p className="text-[13px] text-mid-gray font-light">Verify UPI payment UTRs, approve orders &amp; update courier tracking</p>
        </div>
      </div>

      {/* Quick Status Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide pb-1">
        {[
          { key: '', label: 'All Orders' },
          { key: 'PENDING_VERIFICATION', label: 'Pending UTR' },
          { key: 'APPROVED', label: 'Approved' },
          { key: 'PROCESSING', label: 'Processing' },
          { key: 'SHIPPED', label: 'Shipped' },
          { key: 'DELIVERED', label: 'Delivered' },
        ].map((pill) => {
          const isActive = statusFilter === pill.key;
          return (
            <button
              key={pill.key || 'all'}
              type="button"
              onClick={() => setStatusFilter(pill.key)}
              className={`relative px-3.5 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wider border whitespace-nowrap transition-colors cursor-pointer overflow-hidden ${
                isActive
                  ? 'text-charcoal border-brass shadow-xs'
                  : 'bg-warm-white text-mid-gray border-warm-gray hover:border-brass hover:text-charcoal'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="admin-orders-filter-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 bg-brass z-0"
                />
              )}
              <span className="relative z-10">{pill.label}</span>
            </button>
          );
        })}
      </div>

      {/* Toolbar / Filters */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-warm-white p-4 rounded-2xl border border-warm-gray/50 shadow-sm">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <div className="relative max-w-xs flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-mid-gray absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search by Order #, Username, UTR…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[#FAF8F5] border border-[#E7DFD6] rounded-xl pl-10 pr-4 py-2 text-xs text-charcoal focus:bg-white focus:outline-none focus:border-[#C2B280]"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-[#FAF8F5] border border-[#E7DFD6] rounded-xl px-3 py-2 text-xs text-charcoal focus:bg-white focus:outline-none focus:border-[#C2B280]"
          >
            <option value="">All Statuses</option>
            <option value="PENDING_VERIFICATION">Pending Verification</option>
            <option value="APPROVED">Approved</option>
            <option value="PROCESSING">Processing</option>
            <option value="SHIPPED">Shipped</option>
            <option value="OUT_FOR_DELIVERY">Out for Delivery</option>
            <option value="DELIVERED">Delivered</option>
            <option value="CANCEL_REQUESTED">Cancel Requested</option>
            <option value="REFUND_PROCESSED">Refund Processed</option>
            <option value="CANCELLED">Cancelled</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>

        <span className="text-[11px] text-mid-gray font-medium">Total: {orders.length} Orders</span>
      </div>

      {/* Orders List */}
      {loading ? (
        <div className="py-20 text-center">
          <div className="w-8 h-8 border-3 border-brass border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <span className="text-xs font-medium text-mid-gray uppercase tracking-widest">Loading Orders…</span>
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-warm-white border border-dashed border-warm-gray rounded-2xl p-12 text-center shadow-sm">
          <ClipboardList className="w-10 h-10 text-mid-gray/30 mx-auto mb-3" />
          <h3 className="text-base font-bold text-charcoal mb-1">No Orders Match Filter</h3>
          <p className="text-[13px] text-mid-gray font-light">Customer orders will appear here for payment verification.</p>
        </div>
      ) : (
        <StaggerGrid immediate className="space-y-4">
          {orders.map((ord) => (
            <StaggerItem key={ord.id} className="bg-warm-white border border-warm-gray/50 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-warm-gray/30 pb-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-mid-gray block">Order Number</span>
                  <span className="font-mono text-base font-bold text-charcoal">#{ord.order_number}</span>
                </div>

                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-mid-gray block">Customer</span>
                  <span className="font-semibold text-charcoal text-xs">{ord.customer_username || 'Guest'} ({ord.customer_email || 'No email'})</span>
                </div>

                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-mid-gray block">Total Amount</span>
                  <span className="font-bold text-charcoal text-base">₹{Number(ord.total_amount).toLocaleString('en-IN')}</span>
                </div>

                <div>
                  <span className={`inline-block px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${ORDER_STATUS_BADGE[ord.status] || 'bg-brass/15 text-brass border-brass/30'}`}>
                    {ord.status.replace(/_/g, ' ')}
                  </span>
                </div>
              </div>

              {/* Payment Verification Box */}
              <div className="grid md:grid-cols-2 gap-4 bg-[#FAF8F5] p-4 rounded-xl border border-[#E7DFD6] text-xs">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-mid-gray block mb-1">Payment Method &amp; UTR</span>
                  <span className="font-semibold text-charcoal block">{ord.payment_method}</span>
                  {ord.utr_number ? (
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="font-mono text-brass font-bold text-sm">UTR: {ord.utr_number}</span>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(ord.utr_number);
                          toast.success('UTR copied to clipboard');
                        }}
                        className="p-1 text-mid-gray hover:text-brass cursor-pointer"
                        title="Copy UTR"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <span className="text-mid-gray italic">No UTR submitted</span>
                  )}
                </div>

                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-mid-gray block mb-1">Payment Proof Screenshot</span>
                  {ord.payment_proof_url ? (
                    <button
                      onClick={() => setPreviewImageUrl(ord.payment_proof_url)}
                      className="inline-flex items-center gap-1.5 text-brass font-bold hover:underline"
                    >
                      <ExternalLink className="w-3.5 h-3.5" /> Preview Payment Screenshot
                    </button>
                  ) : (
                    <span className="text-mid-gray italic">No screenshot URL provided</span>
                  )}
                </div>
              </div>

              {/* Rejection Reason Display if Rejected */}
              {ord.status === 'REJECTED' && ord.rejection_reason && (
                <div className="bg-error/10 border border-error/20 p-4 rounded-xl text-xs text-error font-medium flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block uppercase tracking-wider text-[10px]">Admin Rejection Reason:</span>
                    <span>{ord.rejection_reason}</span>
                  </div>
                </div>
              )}

              {/* Tracking Information Display if Shipped/Out for Delivery */}
              {ord.tracking_number && (
                <div className="bg-brass/15 border border-brass/45 p-4 rounded-xl text-xs text-charcoal flex items-start justify-between gap-4">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-brass block">Courier &amp; Tracking</span>
                    <span className="font-bold block">{ord.courier_partner || 'Standard Courier'} — #{ord.tracking_number}</span>
                    {ord.tracking_notes && <p className="text-[11px] text-mid-gray font-light mt-0.5">{ord.tracking_notes}</p>}
                  </div>
                </div>
              )}

              {/* Purchased Items List */}
              <div className="space-y-1 text-xs">
                <span className="text-[10px] font-bold uppercase tracking-widest text-mid-gray block mb-1">Purchased Items</span>
                {ord.items && ord.items.map((item: OrderItemData) => (
                  <div key={item.id} className="flex justify-between items-center text-charcoal">
                    <span>{item.product_name} {item.variant_name ? `(${item.variant_name})` : ''} &times; {item.quantity}</span>
                    <span className="font-bold">₹{item.total_price}</span>
                  </div>
                ))}
              </div>

              {/* Admin Action Buttons */}
              <div className="pt-3 border-t border-warm-gray/30 flex flex-wrap items-center justify-between gap-3">
                <div className="text-[11px] text-mid-gray">
                  Ship to: <strong className="text-charcoal">{ord.shipping_address_snapshot?.street_address}, {ord.shipping_address_snapshot?.city} ({ord.shipping_address_snapshot?.postal_code})</strong>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs">
                  {ord.status === 'PENDING_VERIFICATION' && (
                    <>
                      <button
                        onClick={() => handleApprove(ord.id)}
                        disabled={approvingId === ord.id}
                        className="bg-[#A8BC8F] text-charcoal px-4 py-2 rounded-xl text-[11px] font-bold uppercase tracking-wider hover:bg-brass transition-colors flex items-center gap-1 cursor-pointer disabled:opacity-50"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> {approvingId === ord.id ? 'Approving…' : 'Approve Payment'}
                      </button>
                      <button
                        onClick={() => openRejectModal(ord)}
                        className="bg-[#CEAA9D]/55 text-charcoal border border-[#CEAA9D] px-4 py-2 rounded-xl text-[11px] font-bold uppercase tracking-wider hover:bg-[#D69151] hover:text-warm-white transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Reject Payment
                      </button>
                    </>
                  )}

                  {ord.status !== 'REJECTED' && ord.status !== 'CANCELLED' && ord.status !== 'REFUND_PROCESSED' && (
                    <button
                      onClick={() => openDeliveryModal(ord)}
                      className="bg-charcoal text-warm-white px-4 py-2 rounded-xl text-[11px] font-semibold uppercase tracking-wider hover:bg-brass hover:text-charcoal transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <Truck className="w-3.5 h-3.5" /> Update Delivery / Tracking
                    </button>
                  )}
                </div>
              </div>
            </StaggerItem>
          ))}
        </StaggerGrid>
      )}

      {/* ─── REJECTION MODAL WITH REASON ─── */}
      <AnimatedModal
        isOpen={Boolean(isRejectModalOpen && selectedOrder)}
        onClose={() => setIsRejectModalOpen(false)}
        maxWidthClass="max-w-md"
        contentClassName="bg-warm-white border border-warm-gray/60 rounded-2xl shadow-2xl p-8 space-y-6"
      >
        {selectedOrder && (
          <>
            <div className="flex items-center justify-between border-b border-warm-gray/40 pb-4">
              <h3 className="font-brand text-xl text-charcoal">Reject Order #{selectedOrder.order_number}</h3>
              <button onClick={() => setIsRejectModalOpen(false)} className="text-mid-gray hover:text-charcoal p-1 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmReject} className="space-y-4">
              <div>
                <label className="input-label">Rejection Reason *</label>
                <textarea
                  placeholder="e.g. Invalid UTR reference ID / Payment screenshot does not match order amount…"
                  rows={4}
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  className="input-field"
                  required
                />
                <span className="text-[10px] text-mid-gray mt-1 block">This reason will be displayed directly to the customer in their order dashboard.</span>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={rejecting}
                  className="flex-1 bg-error text-white rounded-xl py-3 text-xs font-semibold hover:bg-error/90 transition-all shadow-sm disabled:opacity-50 cursor-pointer"
                >
                  {rejecting ? 'Rejecting…' : 'Confirm Rejection'}
                </button>
                <button
                  type="button"
                  onClick={() => setIsRejectModalOpen(false)}
                  className="px-5 border border-warm-gray/50 rounded-xl text-xs font-medium text-mid-gray hover:border-charcoal transition-colors cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          </>
        )}
      </AnimatedModal>

      {/* ─── DELIVERY STATUS & TRACKING MODAL ─── */}
      <AnimatedModal
        isOpen={Boolean(isDeliveryModalOpen && selectedOrder)}
        onClose={() => setIsDeliveryModalOpen(false)}
        maxWidthClass="max-w-lg"
        contentClassName="bg-warm-white border border-warm-gray/60 rounded-2xl shadow-2xl p-8 space-y-6"
      >
        {selectedOrder && (
          <>
            <div className="flex items-center justify-between border-b border-warm-gray/40 pb-4">
              <h3 className="font-brand text-xl text-charcoal">Delivery &amp; Tracking #{selectedOrder.order_number}</h3>
              <button onClick={() => setIsDeliveryModalOpen(false)} className="text-mid-gray hover:text-charcoal p-1 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmDeliveryUpdate} className="space-y-4 text-xs">
              <div>
                <label className="input-label">Delivery Status *</label>
                <select
                  value={deliveryStatus}
                  onChange={(e) => setDeliveryStatus(e.target.value)}
                  className="input-field"
                >
                  <option value="APPROVED">Approved</option>
                  <option value="PROCESSING">Processing in Studio</option>
                  <option value="SHIPPED">Shipped</option>
                  <option value="OUT_FOR_DELIVERY">Out for Delivery</option>
                  <option value="DELIVERED">Delivered</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="input-label">Courier Partner</label>
                  <input
                    type="text"
                    placeholder="e.g. BlueDart / Delhivery"
                    value={courierPartner}
                    onChange={(e) => setCourierPartner(e.target.value)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="input-label">Tracking AWB / Number</label>
                  <input
                    type="text"
                    placeholder="e.g. BD10982347"
                    value={trackingNumber}
                    onChange={(e) => setTrackingNumber(e.target.value)}
                    className="input-field font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="input-label">Tracking Notes / Instructions</label>
                <textarea
                  placeholder="e.g. Package dispatched via BlueDart Air Express. Expected delivery in 3 days."
                  rows={3}
                  value={trackingNotes}
                  onChange={(e) => setTrackingNotes(e.target.value)}
                  className="input-field"
                />
              </div>

              <div className="flex gap-3 pt-2 border-t border-warm-gray/40">
                <button
                  type="submit"
                  disabled={updatingDelivery}
                  className="flex-1 bg-brass text-charcoal rounded-xl py-3 text-xs font-semibold hover:bg-brass-hover transition-all shadow-sm disabled:opacity-50 cursor-pointer"
                >
                  {updatingDelivery ? 'Saving…' : 'Update Delivery Details'}
                </button>
                <button
                  type="button"
                  onClick={() => setIsDeliveryModalOpen(false)}
                  className="px-5 border border-warm-gray/50 rounded-xl text-xs font-medium text-mid-gray hover:border-charcoal transition-colors cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          </>
        )}
      </AnimatedModal>

      {/* ─── PAYMENT PROOF PREVIEW MODAL ─── */}
      <AnimatedModal
        isOpen={Boolean(previewImageUrl)}
        onClose={() => setPreviewImageUrl(null)}
        maxWidthClass="max-w-xl"
        contentClassName="bg-warm-white border border-warm-gray/60 rounded-2xl p-6 space-y-4 text-center shadow-2xl"
      >
        {previewImageUrl && (
          <>
            <div className="flex justify-between items-center border-b border-warm-gray/40 pb-3">
              <h4 className="font-brand text-lg text-charcoal">Payment Screenshot Proof</h4>
              <button onClick={() => setPreviewImageUrl(null)} className="text-mid-gray hover:text-charcoal p-1 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="max-h-[60vh] overflow-y-auto rounded-xl border bg-porcelain p-2">
              <img src={previewImageUrl} alt="Payment Screenshot" className="w-full h-auto object-contain mx-auto" />
            </div>
            <div className="pt-2 flex justify-end">
              <a href={previewImageUrl} target="_blank" rel="noopener noreferrer" className="btn-primary inline-flex items-center gap-2">
                <ExternalLink className="w-4 h-4" /> Open Full Image
              </a>
            </div>
          </>
        )}
      </AnimatedModal>
    </div>
  );
};
export default AdminOrders;
