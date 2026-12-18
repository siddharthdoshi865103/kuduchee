import React, { useCallback, useEffect, useState } from 'react';
import { siteService, type ContactInquiryData } from '../../../services/siteService';
import { StaggerGrid, StaggerItem } from '../../../components/ui/Motion';
import toast from 'react-hot-toast';
import {
  Mail,
  Phone,
  CheckCircle2,
  Clock,
  Trash2,
  RefreshCw,
  Search,
  MessageSquare,
  ExternalLink,
} from 'lucide-react';

type FilterTab = 'pending' | 'resolved' | 'all';

export const AdminInquiries: React.FC = () => {
  const [inquiries, setInquiries] = useState<ContactInquiryData[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<FilterTab>('pending');
  const [searchQuery, setSearchQuery] = useState('');
  const [actionId, setActionId] = useState<number | null>(null);

  const loadInquiries = useCallback(async () => {
    try {
      setLoading(true);
      const data = await siteService.getInquiries();
      setInquiries(data);
    } catch {
      toast.error('Failed to load contact inquiries');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInquiries();
  }, [loadInquiries]);

  const handleToggleResolved = async (inq: ContactInquiryData) => {
    try {
      setActionId(inq.id);
      const updated = await siteService.updateInquiry(inq.id, { is_resolved: !inq.is_resolved });
      setInquiries((prev) => prev.map((item) => (item.id === inq.id ? updated : item)));
      toast.success(updated.is_resolved ? 'Inquiry marked as resolved' : 'Inquiry reopened');
    } catch {
      toast.error('Failed to update inquiry status');
    } finally {
      setActionId(null);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete this customer inquiry permanently?')) return;
    try {
      setActionId(id);
      await siteService.deleteInquiry(id);
      setInquiries((prev) => prev.filter((item) => item.id !== id));
      toast.success('Inquiry deleted');
    } catch {
      toast.error('Failed to delete inquiry');
    } finally {
      setActionId(null);
    }
  };

  const filtered = inquiries.filter((inq) => {
    if (activeTab === 'pending' && inq.is_resolved) return false;
    if (activeTab === 'resolved' && !inq.is_resolved) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        inq.name.toLowerCase().includes(q) ||
        inq.email.toLowerCase().includes(q) ||
        (inq.phone || '').toLowerCase().includes(q) ||
        inq.message.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const pendingCount = inquiries.filter((i) => !i.is_resolved).length;
  const resolvedCount = inquiries.filter((i) => i.is_resolved).length;

  return (
    <div className="space-y-6 font-sans pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-warm-gray/40 pb-5">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-brass block mb-1">
            Studio Concierge Inbox
          </span>
          <h1 className="font-brand text-2xl md:text-3xl text-charcoal">Customer Inquiries</h1>
          <p className="text-xs text-mid-gray font-light mt-0.5">
            Respond to Contact Us messages, bespoke dinnerware requests &amp; studio queries
          </p>
        </div>

        <button
          onClick={loadInquiries}
          disabled={loading}
          className="inline-flex items-center gap-2 text-xs font-semibold text-mid-gray hover:text-charcoal border border-warm-gray/50 bg-white rounded-xl px-4 py-2 transition-all self-start sm:self-auto cursor-pointer"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-center">
          <Clock className="w-5 h-5 text-amber-600 mx-auto mb-1" />
          <p className="font-brand text-2xl text-amber-700">{pendingCount}</p>
          <p className="text-[10px] font-bold uppercase tracking-wider text-amber-600">Open</p>
        </div>
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 text-center">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 mx-auto mb-1" />
          <p className="font-brand text-2xl text-emerald-700">{resolvedCount}</p>
          <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">Resolved</p>
        </div>
        <div className="bg-white border border-warm-gray/50 rounded-2xl p-4 text-center">
          <MessageSquare className="w-5 h-5 text-mid-gray mx-auto mb-1" />
          <p className="font-brand text-2xl text-charcoal">{inquiries.length}</p>
          <p className="text-[10px] font-bold uppercase tracking-wider text-mid-gray">Total</p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-warm-gray/50 shadow-xs">
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide">
          {[
            { key: 'pending', label: 'Open', count: pendingCount },
            { key: 'resolved', label: 'Resolved', count: resolvedCount },
            { key: 'all', label: 'All', count: inquiries.length },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as FilterTab)}
              className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap border cursor-pointer ${
                activeTab === tab.key
                  ? 'bg-brass text-charcoal border-brass shadow-sm'
                  : 'bg-porcelain/40 text-mid-gray border-warm-gray/40 hover:text-charcoal'
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>

        <div className="relative sm:max-w-xs w-full">
          <Search className="w-4 h-4 text-mid-gray absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search name, email, message…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-porcelain/50 border border-warm-gray/40 rounded-xl pl-9 pr-3 py-2 text-xs focus:outline-none focus:border-brass"
          />
        </div>
      </div>

      {/* List */}
      {loading ? (
        <div className="py-24 text-center">
          <div className="w-8 h-8 border-3 border-brass border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-xs text-mid-gray uppercase tracking-widest">Loading Inquiries…</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-dashed border-warm-gray rounded-2xl p-16 text-center shadow-xs">
          <Mail className="w-10 h-10 text-mid-gray/30 mx-auto mb-3" />
          <h3 className="font-brand text-xl text-charcoal mb-1">No Inquiries Found</h3>
          <p className="text-xs text-mid-gray font-light">
            {activeTab === 'pending'
              ? 'All customer messages have been resolved.'
              : 'No customer inquiries match the current filter.'}
          </p>
        </div>
      ) : (
        <StaggerGrid immediate className="space-y-4">
          {filtered.map((inq) => (
            <StaggerItem
              key={inq.id}
              className={`bg-white border rounded-2xl p-6 shadow-xs transition-all space-y-4 ${
                inq.is_resolved ? 'border-emerald-200/80' : 'border-amber-200'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-warm-gray/30 pb-3">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-bold text-sm text-charcoal">{inq.name}</h3>
                    <span
                      className={`text-[9px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                        inq.is_resolved
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border-amber-200'
                      }`}
                    >
                      {inq.is_resolved ? 'Resolved' : 'Open'}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-mid-gray mt-1">
                    <a href={`mailto:${inq.email}`} className="inline-flex items-center gap-1 hover:text-brass">
                      <Mail className="w-3.5 h-3.5 text-brass" /> {inq.email}
                    </a>
                    {inq.phone && (
                      <a href={`tel:${inq.phone}`} className="inline-flex items-center gap-1 hover:text-brass">
                        <Phone className="w-3.5 h-3.5 text-brass" /> {inq.phone}
                      </a>
                    )}
                  </div>
                </div>
                <span className="text-[11px] text-mid-gray">
                  {new Date(inq.created_at).toLocaleString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>

              <p className="text-xs text-charcoal/85 bg-porcelain/40 border border-warm-gray/30 rounded-xl p-4 leading-relaxed whitespace-pre-line">
                {inq.message}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <a
                  href={`mailto:${inq.email}?subject=Re: Your Inquiry to Kuduchee Studio`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-brass hover:underline"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> Reply via Email
                </a>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleToggleResolved(inq)}
                    disabled={actionId === inq.id}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50 ${
                      inq.is_resolved
                        ? 'bg-porcelain text-charcoal border border-warm-gray/60 hover:bg-warm-gray/30'
                        : 'bg-emerald-700 text-white hover:bg-emerald-800 shadow-xs'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{inq.is_resolved ? 'Reopen' : 'Mark Resolved'}</span>
                  </button>

                  <button
                    onClick={() => handleDelete(inq.id)}
                    disabled={actionId === inq.id}
                    className="p-2 rounded-xl bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 transition-colors cursor-pointer disabled:opacity-50"
                    title="Delete Inquiry"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </StaggerItem>
          ))}
        </StaggerGrid>
      )}
    </div>
  );
};

export default AdminInquiries;
