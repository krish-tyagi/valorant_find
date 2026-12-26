import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, CheckCircle2, Copy, Inbox, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getSocket } from '../utils/socket';

export function LiveRequestToast() {
  const { isAuthenticated } = useAuth();
  const [toast, setToast] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) return undefined;
    const socket = getSocket();
    if (!socket) return undefined;

    const handleIncoming = ({ request }) => {
      if (!request) return;
      setCopied(false);
      setToast({
        type: 'incoming',
        title: `${request.sender?.username || 'A player'} requested to join`,
        subtitle: request.post?.title || 'Your live requirement',
        link: `/requests?postId=${request.post?.id || ''}`,
      });
    };

    const handleUpdated = ({ request }) => {
      if (!request) return;
      if (request.status === 'accepted') {
        setCopied(false);
        setToast({
          type: 'accepted',
          title: 'Request Accepted!',
          subtitle: `${request.receiver?.username || 'Leader'} shared a party code`,
          partyCode: request.partyCode || '',
          link: '/requests',
        });
      }
    };

    socket.on('request:created', handleIncoming);
    socket.on('request:updated', handleUpdated);

    return () => {
      socket.off('request:created', handleIncoming);
      socket.off('request:updated', handleUpdated);
    };
  }, [isAuthenticated]);

  if (!toast) return null;

  const handleCopy = async () => {
    if (!toast.partyCode) return;
    try {
      await navigator.clipboard.writeText(toast.partyCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API may be unavailable
    }
  };

  return (
    <div className="fixed right-4 bottom-4 z-50 w-[min(92vw,360px)] overflow-hidden rounded-sm border border-[#263646] bg-[#16212C] shadow-2xl">
      <div
        className={`h-1 w-full ${
          toast.type === 'accepted' ? 'bg-emerald-500' : 'bg-[#FF4655]'
        }`}
      />
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-start gap-2.5">
            {toast.type === 'accepted' ? (
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
            ) : (
              <Inbox className="mt-0.5 h-5 w-5 shrink-0 text-[#FF4655]" />
            )}
            <div>
              <p className="font-display text-lg font-bold leading-tight text-white">
                {toast.title}
              </p>
              <p className="mt-0.5 text-xs text-[#8FA3B5]">{toast.subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="cursor-pointer rounded-sm p-1 text-[#8FA3B5] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {toast.partyCode && (
          <div className="mt-3 flex items-center justify-between gap-2 rounded-sm border border-emerald-500/40 bg-emerald-500/15 px-3 py-2">
            <span className="font-mono text-base font-bold tracking-widest text-white">
              {toast.partyCode}
            </span>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex cursor-pointer items-center gap-1 rounded-sm bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-500"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        )}

        <div className="mt-3 flex justify-end">
          <Link
            to={toast.link}
            onClick={() => setToast(null)}
            className="text-xs font-semibold tracking-wider text-[#FF4655] uppercase hover:text-[#FF5D6A]"
          >
            View Requests →
          </Link>
        </div>
      </div>
    </div>
  );
}
