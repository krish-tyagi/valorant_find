import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Lock, X } from 'lucide-react';

export function AcceptRequestModal({ isOpen, request, onClose, onConfirm }) {
  const [partyCode, setPartyCode] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen && request) {
      setPartyCode(request.post?.partyCode || '');
      setError('');
    }
  }, [isOpen, request]);

  if (!isOpen || !request) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleaned = partyCode.trim().toUpperCase();
    if (!cleaned) {
      setError('Enter your VALORANT party code so the player can join your lobby.');
      return;
    }

    setError('');
    setIsSubmitting(true);
    try {
      await onConfirm(request.id, cleaned);
      onClose();
    } catch (err) {
      setError(err.message || 'Could not accept request.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-md rounded-sm border border-[#263646] bg-[#16212C] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#263646] px-6 py-4">
          <div>
            <p className="text-[10px] font-semibold tracking-widest text-emerald-400 uppercase">
              Confirm &amp; Share Party Code
            </p>
            <h2 className="font-display text-xl font-bold tracking-wide text-white">
              ACCEPT {request.sender?.username?.toUpperCase()}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="cursor-pointer rounded-sm p-1.5 text-[#8FA3B5] hover:bg-[#1A2633] hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          <p className="text-sm text-[#C5D2DE]">
            Accepting <span className="font-semibold text-white">{request.sender?.username}</span>{' '}
            will immediately send them your VALORANT party code below.
          </p>

          {error && (
            <div className="flex items-start gap-2 rounded-sm border border-[#FF4655]/50 bg-[#FF4655]/10 p-3 text-xs text-[#FFB3B9]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF4655]" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label
              htmlFor="accept-party-code"
              className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#ECE8E1] uppercase"
            >
              <Lock className="h-3.5 w-3.5 text-emerald-400" />
              VALORANT Party Code
            </label>
            <input
              id="accept-party-code"
              type="text"
              required
              maxLength={20}
              value={partyCode}
              onChange={(e) => setPartyCode(e.target.value.toUpperCase())}
              placeholder="e.g. ABC123"
              className="w-full rounded-sm border border-emerald-500/50 bg-[#0F1923] px-3.5 py-2.5 font-mono text-base font-bold tracking-widest text-emerald-200 uppercase placeholder-[#5B7083] outline-none focus:border-emerald-400"
            />
            <p className="mt-1 text-xs text-[#6B8094]">
              Only {request.sender?.username} (and you) can see this code.
            </p>
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-[#263646] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-sm border border-[#263646] bg-[#1A2633] px-4 py-2 text-sm font-medium text-[#ECE8E1] hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex cursor-pointer items-center gap-2 rounded-sm bg-emerald-600 px-5 py-2 text-sm font-semibold tracking-wide text-white uppercase transition hover:bg-emerald-500 disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Sending...
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Accept &amp; Send Code
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
