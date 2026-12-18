import { useState } from 'react';
import { X, Send, BookOpen, Quote, Flame, Users } from 'lucide-react';
import type { Book, MemberProfile } from '../data/libraryData';
import { BookCover } from './BookCover';

export type ShareDmPayload =
  | { type: 'book'; book: Book }
  | { type: 'quote'; quote: { text: string; bookTitle: string; author: string } }
  | {
      type: 'streak';
      streak: {
        userName: string;
        streakDays: number;
        minutesThisMonth: number;
        booksCompleted: number;
      };
    };

interface ShareToDmModalProps {
  payload: ShareDmPayload | null;
  members: MemberProfile[];
  onClose: () => void;
  onSendToFriend: (friendId: string, note: string, payload: ShareDmPayload) => void;
  onGoToMessages: () => void;
}

export function ShareToDmModal({
  payload,
  members,
  onClose,
  onSendToFriend,
  onGoToMessages,
}: ShareToDmModalProps) {
  const [note, setNote] = useState('');

  if (!payload) return null;

  const friends = members.filter((m) => m.friendStatus === 'friend');

  const defaultNote =
    payload.type === 'book'
      ? `Cek buku "${payload.book.title}" ini deh, cocok buat bahan bacaanmu!`
      : payload.type === 'quote'
      ? `Kutipan dari "${payload.quote.bookTitle}" ini kepikiran terus nih.`
      : `Update progres baca mingguan nih! Streak sudah ${payload.streak.streakDays} hari berturut-turut.`;

  const handleSend = (friendId: string) => {
    onSendToFriend(friendId, note.trim() || defaultNote, payload);
    setNote('');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-dm-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#22252A]/60 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-lg rounded-xl border border-[#E2DCCE] dark:border-[#272D2A] bg-[#F8F5EE] dark:bg-[#141716] p-6 shadow-xl space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#1E3F32] dark:text-[#68B894]">
              Bagikan Lewat Pesan Langsung (DM)
            </p>
            <h2
              id="share-dm-title"
              className="mt-1 font-display text-xl font-bold text-[#22252A] dark:text-[#F2EFE8]"
            >
              Kirim ke Teman Mutual
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog bagikan"
            className="rounded-lg p-1.5 text-[#52565E] dark:text-[#A4ABA8] hover:bg-[#EFEAE0] dark:hover:bg-[#1B201E]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Preview of payload */}
        <div className="rounded-xl border border-[#E2DCCE] dark:border-[#272D2A] bg-[#EFEAE0] dark:bg-[#1B201E] p-4">
          {payload.type === 'book' && (
            <div className="flex items-center gap-3.5">
              <div className="w-12 shrink-0">
                <BookCover book={payload.book} className="aspect-[3/4] w-full" />
              </div>
              <div className="min-w-0 space-y-0.5">
                <p className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1E3F32] dark:text-[#68B894]">
                  <BookOpen className="h-3 w-3" />
                  <span>Kartu Pratinjau Buku</span>
                </p>
                <p className="font-display text-sm font-bold text-[#22252A] dark:text-[#F2EFE8] truncate">
                  {payload.book.title}
                </p>
                <p className="text-xs text-[#52565E] dark:text-[#A4ABA8] truncate">
                  {payload.book.author} · {payload.book.category}
                </p>
              </div>
            </div>
          )}

          {payload.type === 'quote' && (
            <div className="space-y-1.5">
              <p className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1E3F32] dark:text-[#68B894]">
                <Quote className="h-3 w-3" />
                <span>Kartu Kutipan</span>
              </p>
              <p className="font-serif italic text-sm text-[#22252A] dark:text-[#F2EFE8]">
                “{payload.quote.text}”
              </p>
              <p className="text-xs text-[#52565E] dark:text-[#A4ABA8]">
                {payload.quote.bookTitle} · {payload.quote.author}
              </p>
            </div>
          )}

          {payload.type === 'streak' && (
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#A85933] dark:text-[#E09B76]">
                  <Flame className="h-3.5 w-3.5" />
                  <span>Pencapaian Streak Membaca</span>
                </p>
                <p className="mt-0.5 font-display text-base font-bold text-[#22252A] dark:text-[#F2EFE8]">
                  {payload.streak.streakDays} Hari Beruntun
                </p>
                <p className="text-xs text-[#52565E] dark:text-[#A4ABA8] tabular-nums">
                  {payload.streak.minutesThisMonth} menit bulan ini · {payload.streak.booksCompleted} buku selesai
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Optional Note */}
        <div className="space-y-1.5">
          <label htmlFor="share-dm-note" className="block text-xs font-medium text-[#22252A] dark:text-[#F2EFE8]">
            Catatan pribadi (opsional)
          </label>
          <input
            id="share-dm-note"
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={defaultNote}
            className="w-full rounded-lg border border-[#DCD4C4] dark:border-[#2C3330] bg-[#EFEAE0] dark:bg-[#1B201E] px-3.5 py-2.5 text-sm text-[#22252A] dark:text-[#F2EFE8] placeholder:text-[#52565E]/80 focus:border-[#1E3F32] dark:focus:border-[#68B894] focus:outline-none"
          />
        </div>

        {/* Mutual Friends Selector */}
        <div className="space-y-2">
          <p className="text-xs font-medium text-[#52565E] dark:text-[#A4ABA8]">
            Pilih teman untuk mengirim pesan ({friends.length} teman mutual)
          </p>

          {friends.length === 0 ? (
            <div className="rounded-xl border border-[#E2DCCE] dark:border-[#272D2A] bg-[#EFEAE0] dark:bg-[#1B201E] p-4 text-center space-y-2.5">
              <p className="text-xs text-[#52565E] dark:text-[#A4ABA8]">
                Kamu belum memiliki teman mutual. Setujui permintaan masuk atau tambahkan teman terlebih dahulu.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onGoToMessages();
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E3F32] dark:bg-[#68B894] px-3.5 py-2 text-xs font-semibold text-[#F8F5EE] dark:text-[#141716]"
              >
                <Users className="h-3.5 w-3.5" />
                <span>Buka Pesan & Teman</span>
              </button>
            </div>
          ) : (
            <div className="max-h-56 overflow-y-auto space-y-2 pr-1">
              {friends.map((friend) => (
                <div
                  key={friend.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#E2DCCE] dark:border-[#272D2A] bg-[#EFEAE0] dark:bg-[#1B201E] px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="font-display text-sm font-semibold text-[#22252A] dark:text-[#F2EFE8] truncate">
                      {friend.name}
                    </p>
                    <p className="text-[11px] text-[#52565E] dark:text-[#A4ABA8] truncate">
                      {friend.campus}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSend(friend.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#C87D55] hover:bg-[#B86D45] px-3.5 py-1.5 text-xs font-semibold text-[#1E2024] shrink-0 transition-colors"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>Kirim</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
