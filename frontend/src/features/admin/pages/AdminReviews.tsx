import React, { useEffect, useState, useCallback } from 'react';
import { api } from '../../../utils/api';
import toast from 'react-hot-toast';
import {
  Star,
  CheckCircle2,
  Trash2,
  Clock,
  MessageSquare,
  RefreshCw,
  Filter,
  ShieldCheck,
} from 'lucide-react';

interface ReviewData {
  id: number;
  product: number;
  product_name?: string;
  user: number;
  username: string;
  user_first_name: string;
  rating: number;
  comment: string;
  is_verified_buyer: boolean;
  is_approved: boolean;
  created_at: string;
}

type FilterTab = 'pending' | 'approved' | 'all';

export const AdminReviews: React.FC = () => {
  const [reviews, setReviews] = useState<ReviewData[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<FilterTab>('pending');

  const loadReviews = useCallback(async () => {
    try {
      setLoading(true);
      // Admin gets all reviews (approved + pending)
      const res = await api.get('/reviews/', { params: { page_size: 200 } });
      const data: ReviewData[] = res.data.results || res.data;
      setReviews(data);
    } catch {
      toast.error('Failed to load reviews');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  const handleApprove = async (reviewId: number) => {
    try {
      setActionLoading(reviewId);
      await api.post(`/reviews/${reviewId}/approve/`);
      setReviews((prev) =>
        prev.map((r) => (r.id === reviewId ? { ...r, is_approved: true } : r))
      );
      toast.success('Review approved and is now visible on the product page');
    } catch {
      toast.error('Failed to approve review');
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (reviewId: number) => {
    if (!window.confirm('Delete this review permanently? This cannot be undone.')) return;
    try {
      setActionLoading(reviewId);
      await api.post(`/reviews/${reviewId}/reject/`);
      setReviews((prev) => prev.filter((r) => r.id !== reviewId));
      toast.success('Review deleted');
    } catch {
      toast.error('Failed to delete review');
    } finally {
      setActionLoading(null);
    }
  };

  const filtered = reviews.filter((r) => {
    if (activeTab === 'pending')  return !r.is_approved;
    if (activeTab === 'approved') return r.is_approved;
    return true;
  });

  const pendingCount  = reviews.filter((r) => !r.is_approved).length;
  const approvedCount = reviews.filter((r) =>  r.is_approved).length;

  const TABS: { key: FilterTab; label: string; count: number }[] = [
    { key: 'pending',  label: 'Pending Approval', count: pendingCount },
    { key: 'approved', label: 'Published',         count: approvedCount },
    { key: 'all',      label: 'All Reviews',       count: reviews.length },
  ];

  return (
    <div className="space-y-6 font-sans">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-brand text-3xl text-charcoal">Review Moderation</h1>
          <p className="text-xs text-mid-gray mt-1">
            Approve reviews before they appear publicly on product pages
          </p>
        </div>
        <button
          onClick={loadReviews}
          disabled={loading}
          className="inline-flex items-center gap-2 text-xs font-semibold text-mid-gray hover:text-charcoal border border-warm-gray/50 rounded-xl px-4 py-2 transition-all"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-[#D69151]/18 border border-[#D69151]/55 rounded-2xl p-4 text-center">
          <Clock className="w-5 h-5 text-[#D69151] mx-auto mb-1" />
          <p className="font-brand text-2xl text-charcoal">{pendingCount}</p>
          <p className="text-[10px] font-bold uppercase tracking-wider text-charcoal/75">Awaiting Review</p>
        </div>
        <div className="bg-[#A8BC8F]/25 border border-[#A8BC8F]/60 rounded-2xl p-4 text-center">
          <CheckCircle2 className="w-5 h-5 text-charcoal mx-auto mb-1" />
          <p className="font-brand text-2xl text-charcoal">{approvedCount}</p>
          <p className="text-[10px] font-bold uppercase tracking-wider text-charcoal/75">Published</p>
        </div>
        <div className="card-luxury rounded-2xl p-4 text-center">
          <MessageSquare className="w-5 h-5 text-brass mx-auto mb-1" />
          <p className="font-brand text-2xl text-charcoal">{reviews.length}</p>
          <p className="text-[10px] font-bold uppercase tracking-wider text-mid-gray">Total Reviews</p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1 bg-charcoal/[0.04] border border-warm-gray rounded-xl p-1">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === tab.key
                ? 'bg-brass text-charcoal shadow-sm'
                : 'text-mid-gray hover:text-charcoal'
            }`}
          >
            <Filter className="w-3.5 h-3.5" />
            {tab.label}
            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
              activeTab === tab.key ? 'bg-charcoal/15 text-charcoal' : 'bg-charcoal/10 text-mid-gray'
            }`}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Reviews List */}
      {loading ? (
        <div className="py-24 text-center">
          <div className="w-8 h-8 border-3 border-brass border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-xs text-mid-gray uppercase tracking-widest">Loading reviews…</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="card-luxury border-dashed rounded-2xl p-16 text-center">
          <MessageSquare className="w-10 h-10 text-mid-gray/40 mx-auto mb-3" />
          <p className="font-brand text-xl text-charcoal mb-1">No Reviews Here</p>
          <p className="text-xs text-mid-gray">
            {activeTab === 'pending'
              ? 'All reviews have been moderated.'
              : activeTab === 'approved'
              ? 'No reviews have been approved yet.'
              : 'No reviews submitted yet.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((review) => (
            <div
              key={review.id}
              className={`card-luxury rounded-2xl p-5 md:p-6 ${
                review.is_approved
                  ? 'border-[#A8BC8F]/60'
                  : 'border-[#D69151]/60'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                {/* Left: Review Content */}
                <div className="flex-1 space-y-3">
                  {/* Header row */}
                  <div className="flex flex-wrap items-center gap-2">
                    {/* Status pill */}
                    {review.is_approved ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-charcoal bg-[#A8BC8F]/30 border border-[#A8BC8F]/60 px-2.5 py-0.5 rounded-full">
                        <CheckCircle2 className="w-3 h-3" />
                        Published
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-charcoal bg-[#D69151]/25 border border-[#D69151]/60 px-2.5 py-0.5 rounded-full">
                        <Clock className="w-3 h-3" />
                        Pending Approval
                      </span>
                    )}

                    {review.is_verified_buyer && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-brass uppercase tracking-wider">
                        <ShieldCheck className="w-3 h-3" />
                        Verified Buyer
                      </span>
                    )}
                  </div>

                  {/* Product + user info */}
                  <div className="text-xs">
                    <p className="font-bold text-charcoal">{review.product_name}</p>
                    <p className="text-mid-gray">
                      by <span className="font-semibold">{review.user_first_name || review.username}</span>
                      <span className="text-mid-gray/60 ml-2">@{review.username}</span>
                      <span className="ml-2">·</span>
                      <span className="ml-2">{new Date(review.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                    </p>
                  </div>

                  {/* Star Rating */}
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${i < review.rating ? 'fill-brass text-brass' : 'text-warm-gray'}`}
                      />
                    ))}
                    <span className="text-xs font-bold text-charcoal ml-1">{review.rating}/5</span>
                  </div>

                  {/* Review Comment */}
                  <p className="text-xs text-charcoal/85 font-light leading-relaxed italic bg-charcoal/[0.04] border border-warm-gray rounded-xl p-4">
                    "{review.comment}"
                  </p>
                </div>

                {/* Right: Action Buttons */}
                <div className="flex sm:flex-col gap-2 shrink-0">
                  {!review.is_approved && (
                    <button
                      onClick={() => handleApprove(review.id)}
                      disabled={actionLoading === review.id}
                      className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 bg-[#A8BC8F] hover:bg-brass text-charcoal text-xs font-bold uppercase tracking-wider px-4 py-2.5 rounded-xl transition-colors disabled:opacity-50 shadow-sm cursor-pointer"
                    >
                      {actionLoading === review.id ? (
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      )}
                      Approve
                    </button>
                  )}
                  <button
                    onClick={() => handleReject(review.id)}
                    disabled={actionLoading === review.id}
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 bg-[#CEAA9D]/35 hover:bg-[#D69151] text-charcoal hover:text-warm-white border border-[#CEAA9D] text-xs font-bold uppercase tracking-wider px-4 py-2.5 rounded-xl transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    {actionLoading === review.id ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="w-3.5 h-3.5" />
                    )}
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminReviews;
