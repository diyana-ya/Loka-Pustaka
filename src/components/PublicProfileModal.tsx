import { X, UserPlus, Check, Clock, MessageSquare, BookOpen, Flame, Award, UserX } from 'lucide-react';
import type { Book, MemberProfile } from '../data/libraryData';

interface PublicProfileModalProps {
  member: MemberProfile | null;
  books: Book[];
  onClose: () => void;
  onSendFriendRequest: (memberId: string) => void;
  onAcceptFriend: (memberId: string) => void;
  onDeclineFriend: (memberId: string) => void;
  onOpenDm: (memberId: string) => void;
  onSelectBook: (book: Book) => void;
}

export function PublicProfileModal({
  member,
  books,
  onClose,
  onSendFriendRequest,
  onAcceptFriend,
  onDeclineFriend,
  onOpenDm,
  onSelectBook,
}: PublicProfileModalProps) {
  if (!member) return null;

  const favBook = books.find((b) => b.id === member.favoriteBookId);
  const initials = member.name
    .split(/\s+/)
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="public-profile-name"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#22252A]/60 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-lg rounded-xl border border-[#E2DCCE] dark:border-[#272D2A] bg-[#F8F5EE] dark:bg-[#141716] p-6 sm:p-7 shadow-xl space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#1E3F32] text-[#F8F5EE] font-display text-xl font-bold">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="font-mono text-[11px] tabular-nums text-[#1E3F32] dark:text-[#68B894]">
                Profil Anggota · {member.memberId}
              </p>
              <h2
                id="public-profile-name"
                className="font-display text-2xl font-bold text-[#22252A] dark:text-[#F2EFE8] truncate"
              >
                {member.name}
              </h2>
              <p className="text-xs text-[#52565E] dark:text-[#A4ABA8] truncate">
                {member.campus} · {member.major}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup profil publik"
            className="rounded-lg p-2 text-[#52565E] dark:text-[#A4ABA8] hover:bg-[#EFEAE0] dark:hover:bg-[#1B201E]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="text-sm leading-relaxed text-[#22252A]/90 dark:text-[#F2EFE8]/90">
          {member.bio}
        </p>

        {/* Detailed Member Biodata */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 rounded-xl border border-[#E2DCCE] dark:border-[#272D2A] bg-[#EFEAE0]/70 dark:bg-[#1B201E]/70 p-3.5 text-xs">
          <div>
            <span className="text-[#52565E] dark:text-[#A4ABA8]">NIM: </span>
            <span className="font-mono font-semibold text-[#22252A] dark:text-[#F2EFE8]">
              {member.nim}
            </span>
          </div>
          <div>
            <span className="text-[#52565E] dark:text-[#A4ABA8]">Domisili: </span>
            <span className="font-medium text-[#22252A] dark:text-[#F2EFE8]">{member.city}</span>
          </div>
          <div className="truncate">
            <span className="text-[#52565E] dark:text-[#A4ABA8]">Email: </span>
            <span className="font-medium text-[#22252A] dark:text-[#F2EFE8]">{member.email}</span>
          </div>
          <div>
            <span className="text-[#52565E] dark:text-[#A4ABA8]">Anggota sejak: </span>
            <span className="font-medium text-[#22252A] dark:text-[#F2EFE8]">{member.joinedAt}</span>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-3 gap-3 rounded-xl border border-[#E2DCCE] dark:border-[#272D2A] bg-[#EFEAE0] dark:bg-[#1B201E] p-4">
          <div>
            <p className="text-[11px] text-[#52565E] dark:text-[#A4ABA8] inline-flex items-center gap-1">
              <BookOpen className="h-3.5 w-3.5" />
              <span>Buku Selesai</span>
            </p>
            <p className="mt-1 font-display text-xl font-bold tabular-nums text-[#22252A] dark:text-[#F2EFE8]">
              {member.booksCompleted}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-[#52565E] dark:text-[#A4ABA8] inline-flex items-center gap-1">
              <Flame className="h-3.5 w-3.5" />
              <span>Streak</span>
            </p>
            <p className="mt-1 font-display text-xl font-bold tabular-nums text-[#A85933] dark:text-[#E09B76]">
              {member.streakDays} hr
            </p>
          </div>
          <div>
            <p className="text-[11px] text-[#52565E] dark:text-[#A4ABA8] inline-flex items-center gap-1">
              <Award className="h-3.5 w-3.5" />
              <span>Lencana</span>
            </p>
            <p className="mt-1 font-display text-xl font-bold tabular-nums text-[#1E3F32] dark:text-[#68B894]">
              {member.badgesCount}
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-xs text-[#52565E] dark:text-[#A4ABA8]">
            Minat baca: <span className="font-medium text-[#22252A] dark:text-[#F2EFE8]">{member.genres.join(' · ')}</span>
          </p>
          {favBook && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onSelectBook(favBook);
              }}
              className="w-full rounded-lg border border-[#E2DCCE] dark:border-[#272D2A] bg-[#EFEAE0] dark:bg-[#1B201E] px-3.5 py-2.5 text-left text-xs hover:border-[#C87D55] transition-colors"
            >
              <span className="text-[#52565E] dark:text-[#A4ABA8]">Buku Favorit: </span>
              <span className="font-semibold text-[#1E3F32] dark:text-[#68B894]">{favBook.title}</span>
              <span className="text-[#52565E] dark:text-[#A4ABA8]"> · {favBook.author}</span>
            </button>
          )}
        </div>

        {/* Mutual Friendship / DM Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2DCCE] dark:border-[#272D2A] pt-4">
          {member.friendStatus === 'friend' && (
            <>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E3F32] dark:text-[#68B894]">
                <Check className="h-4 w-4" />
                <span>Sudah Berteman (Mutual)</span>
              </span>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenDm(member.id);
                }}
                className="inline-flex items-center gap-2 rounded-lg bg-[#C87D55] hover:bg-[#B86D45] px-4 py-2.5 text-sm font-semibold text-[#1E2024] transition-colors"
              >
                <MessageSquare className="h-4 w-4" />
                <span>Kirim Pesan (DM)</span>
              </button>
            </>
          )}

          {member.friendStatus === 'none' && (
            <>
              <span className="text-xs text-[#52565E] dark:text-[#A4ABA8]">
                DM hanya terbuka setelah berteman dua arah
              </span>
              <button
                type="button"
                onClick={() => onSendFriendRequest(member.id)}
                className="inline-flex items-center gap-2 rounded-lg bg-[#1E3F32] dark:bg-[#68B894] px-4 py-2.5 text-sm font-semibold text-[#F8F5EE] dark:text-[#141716] hover:bg-[#163026] transition-colors"
              >
                <UserPlus className="h-4 w-4" />
                <span>Tambah Teman</span>
              </button>
            </>
          )}

          {member.friendStatus === 'pending_outgoing' && (
            <>
              <span className="text-xs text-[#52565E] dark:text-[#A4ABA8]">
                Menunggu persetujuan {member.name.split(' ')[0]}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCD4C4] dark:border-[#2C3330] px-4 py-2 text-xs font-medium text-[#52565E] dark:text-[#A4ABA8]">
                <Clock className="h-4 w-4" />
                <span>Permintaan Terkirim</span>
              </span>
            </>
          )}

          {member.friendStatus === 'pending_incoming' && (
            <>
              <span className="text-xs font-medium text-[#A85933] dark:text-[#E09B76]">
                Mengajakmu berteman
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onAcceptFriend(member.id)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E3F32] dark:bg-[#68B894] px-4 py-2 text-xs font-semibold text-[#F8F5EE] dark:text-[#141716]"
                >
                  <Check className="h-4 w-4" />
                  <span>Terima</span>
                </button>
                <button
                  type="button"
                  onClick={() => onDeclineFriend(member.id)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCD4C4] dark:border-[#2C3330] px-3 py-2 text-xs font-medium text-[#52565E] dark:text-[#A4ABA8]"
                >
                  <UserX className="h-4 w-4" />
                  <span>Tolak</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
