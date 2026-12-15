import {ExternalLink, RefreshCw, Trash2} from 'lucide-react';
import {useState} from 'react';
import {useStore} from '../../context/StoreContext';
import {InquiryRecord, InquiryStatus} from '../../data/products';

interface AdminInquiriesTabProps {
  inquiries: InquiryRecord[];
  loading: boolean;
  onRefresh: () => Promise<void>;
}

const INQUIRY_STATUSES: InquiryStatus[] = ['New', 'Contacted', 'Resolved'];

const BADGE_CLASS: Record<InquiryStatus, string> = {
  New: 'bg-amber-100 text-amber-800 border-amber-200',
  Contacted: 'bg-blue-100 text-blue-800 border-blue-200',
  Resolved: 'bg-emerald-100 text-emerald-800 border-emerald-200',
};

export function AdminInquiriesTab({inquiries, loading, onRefresh}: AdminInquiriesTabProps) {
  const {updateInquiryStatus, deleteInquiry} = useStore();
  const [filter, setFilter] = useState<'All' | InquiryStatus>('All');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const filtered = inquiries.filter((inq) => filter === 'All' || inq.status === filter);

  const toWaNumber = (raw: string) => {
    const digits = raw.replace(/\D/g, '');
    if (digits.startsWith('0')) return `92${digits.slice(1)}`;
    return digits;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-[#141A18]">Customer Messages &amp; Quote Requests</h2>
          <p className="text-xs text-[#55615C]">
            Inquiries submitted from Home, Contact Us, and Services pages.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(['All', ...INQUIRY_STATUSES] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilter(st)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                filter === st
                  ? 'bg-[#0B3B2E] text-white'
                  : 'border border-[#0B3B2E]/15 bg-white text-[#47544F] hover:bg-[#F2EDE3]'
              }`}
            >
              {st}
            </button>
          ))}
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#0B3B2E]/20 bg-white px-3 py-1.5 text-xs font-semibold text-[#0B3B2E] cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-lg border border-[#0B3B2E]/10 bg-white p-10 text-center text-sm text-[#55615C]">
          No customer inquiries match this view yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((inq) => (
            <div
              key={inq.id}
              className="rounded-lg border border-[#0B3B2E]/12 bg-white p-5 space-y-3 shadow-xs"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-[#F2EDE3] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#0B3B2E]">
                      {inq.source}
                    </span>
                    <span
                      className={`rounded border px-2 py-0.5 text-[10px] font-semibold ${
                        BADGE_CLASS[inq.status] ?? BADGE_CLASS.New
                      }`}
                    >
                      {inq.status}
                    </span>
                  </div>
                  <h3 className="mt-1.5 text-sm font-bold text-[#141A18]">{inq.name}</h3>
                  <p className="font-sans text-xs font-semibold tabular-nums text-[#0B3B2E]">
                    {inq.phone}
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  <select
                    value={inq.status}
                    disabled={busyId === inq.id}
                    onChange={async (e) => {
                      setBusyId(inq.id);
                      await updateInquiryStatus(inq.id, e.target.value as InquiryStatus);
                      await onRefresh();
                      setBusyId(null);
                    }}
                    className="rounded border border-[#0B3B2E]/20 bg-[#FAF8F4] px-2 py-1 text-xs font-semibold cursor-pointer"
                  >
                    {INQUIRY_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>

                  {confirmId === inq.id ? (
                    <button
                      type="button"
                      onClick={async () => {
                        setBusyId(inq.id);
                        await deleteInquiry(inq.id);
                        setConfirmId(null);
                        await onRefresh();
                        setBusyId(null);
                      }}
                      className="rounded bg-red-600 px-2 py-1 text-[11px] font-semibold text-white cursor-pointer"
                    >
                      Confirm
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmId(inq.id)}
                      className="rounded border border-red-200 p-1.5 text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {inq.subject && (
                <p className="text-xs font-semibold text-[#B8862D]">Topic: {inq.subject}</p>
              )}
              <p className="rounded bg-[#FAF8F4] p-3 text-xs leading-relaxed text-[#47544F]">
                {inq.message}
              </p>

              <a
                href={`https://wa.me/${toWaNumber(inq.phone)}?text=${encodeURIComponent(
                  `Assalam-o-Alaikum ${inq.name}, thank you for contacting Jalip Online Mart regarding "${inq.subject || 'your inquiry'}".`,
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded bg-[#25D366] px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90"
              >
                <span>Reply on WhatsApp</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
