import { useEffect, useState } from 'react';
import { AlertCircle, Send, X } from 'lucide-react';
import { ROLE_STYLES } from '../constants/valorant';

export function SendRequestModal({ isOpen, post, myProfile, onClose, onSubmit }) {
  const [offeredRole, setOfferedRole] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen && post) {
      const preferred =
        myProfile?.primaryRole && post.rolesNeeded?.includes(myProfile.primaryRole)
          ? myProfile.primaryRole
          : post.rolesNeeded?.[0] || myProfile?.primaryRole || '';
      setOfferedRole(preferred);
      setMessage('');
      setError('');
    }
  }, [isOpen, post, myProfile]);

  if (!isOpen || !post) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      await onSubmit({
        postId: post.id,
        offeredRole,
        message: message.trim(),
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Could not send join request.');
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
            <p className="text-[10px] font-semibold tracking-widest text-[#FF4655] uppercase">
              Squad Request
            </p>
            <h2 className="font-display text-xl font-bold tracking-wide text-white">
              REQUEST TO JOIN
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
          <div className="rounded-sm border border-[#263646] bg-[#0F1923] p-3">
            <p className="font-display text-base font-bold text-white">{post.title}</p>
            <p className="mt-0.5 text-xs text-[#8FA3B5]">
              Hosted by <span className="text-[#ECE8E1]">{post.author?.username}</span> ·{' '}
              {post.server} · {post.mode}
            </p>
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-sm border border-[#FF4655]/50 bg-[#FF4655]/10 p-3 text-xs text-[#FFB3B9]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF4655]" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <p className="mb-2 text-xs font-semibold tracking-wider text-[#ECE8E1] uppercase">
              Role You&apos;ll Play
            </p>
            <div className="flex flex-wrap gap-1.5">
              {(post.rolesNeeded || []).map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => setOfferedRole(role)}
                  className={`cursor-pointer rounded-sm border px-3 py-1.5 text-xs font-semibold transition ${
                    offeredRole === role
                      ? ROLE_STYLES[role] || ROLE_STYLES.Flex
                      : 'border-[#263646] bg-[#0F1923] text-[#8FA3B5] hover:text-white'
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="req-message"
                className="text-xs font-semibold tracking-wider text-[#ECE8E1] uppercase"
              >
                Short Message <span className="font-normal text-[#6B8094]">(optional)</span>
              </label>
              <span className="text-xs text-[#6B8094]">{message.length}/200</span>
            </div>
            <textarea
              id="req-message"
              rows={3}
              maxLength={200}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="I main Omen/Clove, good comms, ready to queue right now!"
              className="w-full resize-none rounded-sm border border-[#263646] bg-[#0F1923] px-3.5 py-2.5 text-sm text-white placeholder-[#5B7083] outline-none focus:border-[#FF4655]"
            />
          </div>

          <p className="text-xs text-[#8FA3B5]">
            Once the leader accepts your request, you&apos;ll instantly receive their{' '}
            <span className="font-semibold text-emerald-300">VALORANT Party Code</span>.
          </p>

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
              className="inline-flex cursor-pointer items-center gap-2 rounded-sm bg-[#FF4655] px-5 py-2 text-sm font-semibold tracking-wide text-white uppercase transition hover:bg-[#FF5D6A] disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Sending...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  Send Request
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
