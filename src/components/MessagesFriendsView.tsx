import { useState, useMemo } from 'react';
import {
  Search,
  UserPlus,
  Check,
  UserX,
  Clock,
  Lock,
  Send,
  BookOpen,
  Paperclip,
  X,
  Flame,
  Quote,
  MessageSquare,
} from 'lucide-react';
import type { Book, ChatMessage, MemberProfile } from '../data/libraryData';
import { BookCover } from './BookCover';

interface MessagesFriendsViewProps {
  members: MemberProfile[];
  books: Book[];
  chats: Record<string, ChatMessage[]>;
  selectedMemberId: string | null;
  onSelectMemberId: (id: string) => void;
  onSendFriendRequest: (memberId: string) => void;
  onAcceptFriend: (memberId: string) => void;
  onDeclineFriend: (memberId: string) => void;
  onSendMessage: (memberId: string, text: string, sharedBookId?: string) => void;
  onOpenPublicProfile: (member: MemberProfile) => void;
  onSelectBook: (book: Book) => void;
  isLoggedIn: boolean;
  onOpenOnboarding: () => void;
}

export function MessagesFriendsView({
  members,
  books,
  chats,
  selectedMemberId,
  onSelectMemberId,
  onSendFriendRequest,
  onAcceptFriend,
  onDeclineFriend,
  onSendMessage,
  onOpenPublicProfile,
  onSelectBook,
  isLoggedIn,
  onOpenOnboarding,
}: MessagesFriendsViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [messageInput, setMessageInput] = useState('');
  const [attachBookOpen, setAttachBookOpen] = useState(false);
  const [attachedBookId, setAttachedBookId] = useState<string>('');

  const incomingRequests = useMemo(
    () => members.filter((m) => m.friendStatus === 'pending_incoming'),
    [members]
  );

  const friends = useMemo(
    () => members.filter((m) => m.friendStatus === 'friend'),
    [members]
  );

  const searchedMembers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return members.filter((m) => {
      if (!q) return m.friendStatus !== 'friend' && m.friendStatus !== 'pending_incoming';
      return (
        m.name.toLowerCase().includes(q) ||
        m.campus.toLowerCase().includes(q) ||
        m.major.toLowerCase().includes(q)
      );
    });
  }, [members, searchQuery]);

  const activeMember = useMemo(() => {
    return (
      members.find((m) => m.id === selectedMemberId) ||
      friends[0] ||
      members[0] ||
      null
    );
  }, [members, friends, selectedMemberId]);

  const activeMessages = activeMember ? chats[activeMember.id] || [] : [];
  const attachedBook = books.find((b) => b.id === attachedBookId) || null;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeMember || activeMember.friendStatus !== 'friend') return;
    if (!messageInput.trim() && !attachedBookId) return;

    const textToSend =
      messageInput.trim() ||
      (attachedBook ? `Aku rekomendasikan buku "${attachedBook.title}" untuk kamu baca!` : '');
    onSendMessage(activeMember.id, textToSend, attachedBookId || undefined);
    setMessageInput('');
    setAttachedBookId('');
    setAttachBookOpen(false);
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Header */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E2DCCE] dark:border-[#272D2A] pb-6">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-[#1E3F32] dark:text-[#68B894]">
            Pertemanan Dua Arah & Obrolan Buku
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#22252A] dark:text-[#F2EFE8]">
            Pesan & Teman Kampus
          </h1>
          <p className="text-sm text-[#52565E] dark:text-[#A4ABA8]">
            Cari sesama pembaca berdasarkan nama atau kampus, kelola permintaan pertemanan mutual, dan bagikan buku langsung di ruang obrolan.
          </p>
        </div>

        {!isLoggedIn && (
          <button
            type="button"
            onClick={onOpenOnboarding}
            className="rounded-lg bg-[#C87D55] hover:bg-[#B86D45] px-4 py-2 text-xs sm:text-sm font-semibold text-[#1E2024] whitespace-nowrap shrink-0"
          >
            Daftar / Masuk untuk Identitas Penuh
          </button>
        )}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Sidebar: Search + Incoming Requests + Friends + Directory */}
        <div className="lg:col-span-5 space-y-6">
          {/* Search Input */}
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52565E] dark:text-[#A4ABA8]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama anggota atau kampus (UI, ITB, UGM, ITS)..."
              aria-label="Cari anggota berdasarkan nama atau kampus"
              className="w-full rounded-lg border border-[#E2DCCE] dark:border-[#272D2A] bg-[#EFEAE0] dark:bg-[#1B201E] py-2.5 pl-10 pr-4 text-sm text-[#22252A] dark:text-[#F2EFE8] placeholder:text-[#52565E] dark:placeholder:text-[#A4ABA8] focus:border-[#1E3F32] dark:focus:border-[#68B894] focus:outline-none"
            />
          </div>

          {/* Incoming Friend Requests */}
          {incomingRequests.length > 0 && (
            <div className="space-y-2.5">
              <h2 className="font-display text-sm font-semibold text-[#A85933] dark:text-[#E09B76]">
                Permintaan Pertemanan Masuk ({incomingRequests.length})
              </h2>
              <div className="space-y-2.5">
                {incomingRequests.map((req) => (
                  <div
                    key={req.id}
                    className="rounded-xl border border-[#C87D55]/45 bg-[#EFEAE0] dark:bg-[#1B201E] p-3.5 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenPublicProfile(req)}
                        className="text-left min-w-0"
                      >
                        <p className="font-display text-sm font-bold text-[#22252A] dark:text-[#F2EFE8] hover:underline">
                          {req.name}
                        </p>
                        <p className="text-xs text-[#52565E] dark:text-[#A4ABA8] truncate">
                          {req.campus} · {req.major}
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectMemberId(req.id)}
                        className="text-[11px] font-medium text-[#1E3F32] dark:text-[#68B894] hover:underline shrink-0"
                      >
                        Lihat
                      </button>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onAcceptFriend(req.id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#1E3F32] dark:bg-[#68B894] px-3 py-1.5 text-xs font-semibold text-[#F8F5EE] dark:text-[#141716] hover:bg-[#163026]"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>Terima</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeclineFriend(req.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#DCD4C4] dark:border-[#2C3330] px-3 py-1.5 text-xs font-medium text-[#52565E] dark:text-[#A4ABA8] hover:text-[#22252A] dark:hover:text-[#F2EFE8]"
                      >
                        <UserX className="h-3.5 w-3.5" />
                        <span>Tolak</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Mutual Friends List (only when not searching or matching search) */}
          {!searchQuery.trim() && (
            <div className="space-y-2.5">
              <h2 className="font-display text-sm font-semibold text-[#22252A] dark:text-[#F2EFE8]">
                Teman Terhubung · DM Aktif ({friends.length})
              </h2>
              {friends.length === 0 ? (
                <div className="rounded-xl border border-[#E2DCCE] dark:border-[#272D2A] bg-[#EFEAE0] dark:bg-[#1B201E] p-4 text-xs text-[#52565E] dark:text-[#A4ABA8]">
                  Belum ada teman terhubung. Terima permintaan di atas atau tambahkan teman baru di bawah.
                </div>
              ) : (
                <div className="space-y-2">
                  {friends.map((friend) => {
                    const isSelected = activeMember?.id === friend.id;
                    const msgs = chats[friend.id] || [];
                    const lastMsg = msgs[msgs.length - 1];
                    return (
                      <button
                        key={friend.id}
                        type="button"
                        onClick={() => onSelectMemberId(friend.id)}
                        className={`w-full flex items-center justify-between gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                          isSelected
                            ? 'border-[#1E3F32] dark:border-[#68B894] bg-[#EFEAE0] dark:bg-[#1B201E]'
                            : 'border-[#E2DCCE] dark:border-[#272D2A] bg-transparent hover:bg-[#EFEAE0]/60 dark:hover:bg-[#1B201E]/60'
                        }`}
                      >
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <div className="flex items-center justify-between gap-2">
                            <p className="font-display text-sm font-bold text-[#22252A] dark:text-[#F2EFE8] truncate">
                              {friend.name}
                            </p>
                            <span className="text-[11px] font-mono text-[#52565E] dark:text-[#A4ABA8] shrink-0">
                              {lastMsg ? lastMsg.timestamp : ''}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#1E3F32] dark:text-[#68B894] truncate">
                            {friend.campus}
                          </p>
                          <p className="text-xs text-[#52565E] dark:text-[#A4ABA8] truncate">
                            {lastMsg ? lastMsg.text : 'Mulai obrolan seputar buku...'}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Discover / Searchable Directory */}
          <div className="space-y-2.5">
            <h2 className="font-display text-sm font-semibold text-[#22252A] dark:text-[#F2EFE8]">
              {searchQuery.trim()
                ? `Hasil Pencarian Anggota (${searchedMembers.length})`
                : 'Direktori Mahasiswa Pembaca'}
            </h2>

            {searchedMembers.length === 0 ? (
              <div className="rounded-xl border border-[#E2DCCE] dark:border-[#272D2A] bg-[#EFEAE0] dark:bg-[#1B201E] p-4 text-xs text-[#52565E] dark:text-[#A4ABA8]">
                Tidak ada anggota yang cocok dengan kata kunci tersebut.
              </div>
            ) : (
              <div className="space-y-2">
                {searchedMembers.map((member) => (
                  <div
                    key={member.id}
                    className={`flex items-center justify-between gap-3 rounded-xl border p-3.5 transition-colors ${
                      activeMember?.id === member.id
                        ? 'border-[#1E3F32] dark:border-[#68B894] bg-[#EFEAE0] dark:bg-[#1B201E]'
                        : 'border-[#E2DCCE] dark:border-[#272D2A] bg-[#EFEAE0]/50 dark:bg-[#1B201E]/50'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectMemberId(member.id)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <p className="font-display text-sm font-semibold text-[#22252A] dark:text-[#F2EFE8] truncate">
                        {member.name}
                      </p>
                      <p className="text-xs text-[#52565E] dark:text-[#A4ABA8] truncate">
                        {member.campus}
                      </p>
                    </button>

                    <div className="shrink-0">
                      {member.friendStatus === 'friend' && (
                        <button
                          type="button"
                          onClick={() => onSelectMemberId(member.id)}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#C87D55] px-3 py-1.5 text-xs font-semibold text-[#1E2024]"
                        >
                          <MessageSquare className="h-3.5 w-3.5" />
                          <span>Chat</span>
                        </button>
                      )}
                      {member.friendStatus === 'none' && (
                        <button
                          type="button"
                          onClick={() => onSendFriendRequest(member.id)}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#1E3F32] dark:bg-[#68B894] px-3 py-1.5 text-xs font-semibold text-[#F8F5EE] dark:text-[#141716] hover:bg-[#163026]"
                        >
                          <UserPlus className="h-3.5 w-3.5" />
                          <span>Tambah Teman</span>
                        </button>
                      )}
                      {member.friendStatus === 'pending_outgoing' && (
                        <span className="inline-flex items-center gap-1 rounded-lg border border-[#DCD4C4] dark:border-[#2C3330] px-2.5 py-1.5 text-[11px] font-medium text-[#52565E] dark:text-[#A4ABA8]">
                          <Clock className="h-3 w-3" />
                          <span>Menunggu</span>
                        </span>
                      )}
                      {member.friendStatus === 'pending_incoming' && (
                        <button
                          type="button"
                          onClick={() => onAcceptFriend(member.id)}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#1E3F32] dark:bg-[#68B894] px-3 py-1.5 text-xs font-semibold text-[#F8F5EE] dark:text-[#141716]"
                        >
                          <Check className="h-3.5 w-3.5" />
                          <span>Terima</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Panel: Direct Message Room */}
        <div className="lg:col-span-7 flex flex-col rounded-xl border border-[#E2DCCE] dark:border-[#272D2A] bg-[#EFEAE0] dark:bg-[#1B201E] min-h-[540px]">
          {activeMember ? (
            <>
              {/* Chat Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DFD8C8] dark:border-[#272D2A] px-5 py-4">
                <button
                  type="button"
                  onClick={() => onOpenPublicProfile(activeMember)}
                  className="text-left min-w-0 group"
                >
                  <p className="font-display text-lg font-bold text-[#22252A] dark:text-[#F2EFE8] group-hover:text-[#1E3F32] dark:group-hover:text-[#68B894] group-hover:underline">
                    {activeMember.name}
                  </p>
                  <p className="text-xs text-[#52565E] dark:text-[#A4ABA8]">
                    {activeMember.campus} · {activeMember.major}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => onOpenPublicProfile(activeMember)}
                  className="rounded-lg border border-[#DCD4C4] dark:border-[#2C3330] px-3 py-1.5 text-xs font-medium text-[#22252A] dark:text-[#F2EFE8] hover:bg-[#E5DFD2] dark:hover:bg-[#232927]"
                >
                  Profil Publik
                </button>
              </div>

              {/* Chat Body or Mutual Gate */}
              {activeMember.friendStatus !== 'friend' ? (
                <div className="flex flex-1 flex-col items-center justify-center p-8 text-center space-y-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#E5DFD2] dark:bg-[#272D2A] text-[#52565E] dark:text-[#A4ABA8]">
                    <Lock className="h-6 w-6" />
                  </div>
                  <div className="max-w-md space-y-1.5">
                    <h3 className="font-display text-lg font-bold text-[#22252A] dark:text-[#F2EFE8]">
                      Ruang Pesan Terkunci
                    </h3>
                    <p className="text-xs sm:text-sm text-[#52565E] dark:text-[#A4ABA8]">
                      Di Loka Pustaka, pesan langsung (DM) hanya bisa dikirim setelah kamu dan {activeMember.name} saling menyetujui pertemanan dua arah.
                    </p>
                  </div>

                  {activeMember.friendStatus === 'none' && (
                    <button
                      type="button"
                      onClick={() => onSendFriendRequest(activeMember.id)}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#1E3F32] dark:bg-[#68B894] px-4 py-2.5 text-sm font-semibold text-[#F8F5EE] dark:text-[#141716]"
                    >
                      <UserPlus className="h-4 w-4" />
                      <span>Kirim Permintaan Teman</span>
                    </button>
                  )}

                  {activeMember.friendStatus === 'pending_outgoing' && (
                    <span className="inline-flex items-center gap-2 rounded-lg border border-[#DCD4C4] dark:border-[#2C3330] px-4 py-2 text-xs font-medium text-[#52565E] dark:text-[#A4ABA8]">
                      <Clock className="h-4 w-4" />
                      <span>Permintaan pertemanan sudah terkirim</span>
                    </span>
                  )}

                  {activeMember.friendStatus === 'pending_incoming' && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onAcceptFriend(activeMember.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E3F32] dark:bg-[#68B894] px-4 py-2 text-xs font-semibold text-[#F8F5EE] dark:text-[#141716]"
                      >
                        <Check className="h-4 w-4" />
                        <span>Terima Pertemanan & Buka DM</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeclineFriend(activeMember.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCD4C4] dark:border-[#2C3330] px-3.5 py-2 text-xs font-medium text-[#52565E] dark:text-[#A4ABA8]"
                      >
                        <UserX className="h-4 w-4" />
                        <span>Tolak</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  {/* Messages Thread */}
                  <div className="flex-1 overflow-y-auto p-5 space-y-4 max-h-[460px]">
                    {activeMessages.length === 0 ? (
                      <div className="py-12 text-center text-xs text-[#52565E] dark:text-[#A4ABA8]">
                        Kalian sudah berteman! Sapa {activeMember.name.split(' ')[0]} atau bagikan rekomendasi buku favoritmu.
                      </div>
                    ) : (
                      activeMessages.map((msg) => {
                        const isMe = msg.senderId === 'me';
                        const sharedBook = msg.sharedBookId
                          ? books.find((b) => b.id === msg.sharedBookId)
                          : undefined;
                        return (
                          <div
                            key={msg.id}
                            className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                          >
                            <div
                              className={`max-w-[85%] sm:max-w-[78%] rounded-xl px-4 py-3 space-y-2.5 ${
                                isMe
                                  ? 'bg-[#1E3F32] text-[#F8F5EE]'
                                  : 'border border-[#E2DCCE] dark:border-[#272D2A] bg-[#F8F5EE] dark:bg-[#141716] text-[#22252A] dark:text-[#F2EFE8]'
                              }`}
                            >
                              {msg.text && (
                                <p className="text-sm leading-relaxed">{msg.text}</p>
                              )}

                              {/* Clickable Book Preview Card */}
                              {sharedBook && (
                                <button
                                  type="button"
                                  onClick={() => onSelectBook(sharedBook)}
                                  className={`w-full flex items-center gap-3 rounded-lg border p-2.5 text-left transition-colors ${
                                    isMe
                                      ? 'border-white/20 bg-white/10 hover:bg-white/15'
                                      : 'border-[#E2DCCE] dark:border-[#272D2A] bg-[#EFEAE0] dark:bg-[#1B201E] hover:border-[#C87D55]'
                                  }`}
                                >
                                  <div className="w-11 shrink-0">
                                    <BookCover book={sharedBook} className="aspect-[3/4] w-full" />
                                  </div>
                                  <div className="min-w-0 flex-1">
                                    <p className="text-[10px] font-semibold opacity-80 inline-flex items-center gap-1">
                                      <BookOpen className="h-3 w-3" />
                                      <span>Buku Dibagikan · Klik untuk Detail</span>
                                    </p>
                                    <p className="font-display text-sm font-bold truncate">
                                      {sharedBook.title}
                                    </p>
                                    <p className="text-xs opacity-80 truncate">
                                      {sharedBook.author}
                                    </p>
                                  </div>
                                </button>
                              )}

                              {/* Shared Quote Card */}
                              {msg.sharedQuote && (
                                <div
                                  className={`rounded-lg border p-3 space-y-1 ${
                                    isMe
                                      ? 'border-white/20 bg-white/10'
                                      : 'border-[#E2DCCE] dark:border-[#272D2A] bg-[#EFEAE0] dark:bg-[#1B201E]'
                                  }`}
                                >
                                  <p className="inline-flex items-center gap-1 text-[10px] font-semibold opacity-80">
                                    <Quote className="h-3 w-3" />
                                    <span>Kartu Kutipan</span>
                                  </p>
                                  <p className="font-serif italic text-xs sm:text-sm leading-relaxed">
                                    “{msg.sharedQuote.text}”
                                  </p>
                                  <p className="text-[11px] opacity-80">
                                    {msg.sharedQuote.bookTitle} · {msg.sharedQuote.author}
                                  </p>
                                </div>
                              )}

                              {/* Shared Streak Card */}
                              {msg.sharedStreak && (
                                <div
                                  className={`rounded-lg border p-3 space-y-1 ${
                                    isMe
                                      ? 'border-white/20 bg-white/10'
                                      : 'border-[#C87D55]/40 bg-[#C87D55]/10'
                                  }`}
                                >
                                  <p className="inline-flex items-center gap-1 text-[11px] font-semibold">
                                    <Flame className="h-3.5 w-3.5 text-[#C87D55]" />
                                    <span>Pencapaian Streak {msg.sharedStreak.userName}</span>
                                  </p>
                                  <p className="font-display text-base font-bold tabular-nums">
                                    {msg.sharedStreak.streakDays} Hari Beruntun
                                  </p>
                                  <p className="text-[11px] opacity-85 tabular-nums">
                                    {msg.sharedStreak.minutesThisMonth} menit bulan ini ·{' '}
                                    {msg.sharedStreak.booksCompleted} buku selesai
                                  </p>
                                </div>
                              )}
                            </div>
                            <span className="mt-1 px-1 font-mono text-[10px] text-[#52565E] dark:text-[#A4ABA8]">
                              {msg.timestamp}
                            </span>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* Composer */}
                  <div className="border-t border-[#DFD8C8] dark:border-[#272D2A] p-4 space-y-2.5">
                    {attachedBook && (
                      <div className="flex items-center justify-between gap-2 rounded-lg border border-[#1E3F32]/30 dark:border-[#68B894]/30 bg-[#F8F5EE] dark:bg-[#141716] px-3 py-2 text-xs">
                        <span className="truncate font-medium text-[#1E3F32] dark:text-[#68B894]">
                          Buku terlampir: {attachedBook.title}
                        </span>
                        <button
                          type="button"
                          onClick={() => setAttachedBookId('')}
                          aria-label="Hapus lampiran buku"
                          className="text-[#52565E] hover:text-[#22252A] dark:hover:text-[#F2EFE8]"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    )}

                    {attachBookOpen && (
                      <div className="rounded-lg border border-[#DCD4C4] dark:border-[#2C3330] bg-[#F8F5EE] dark:bg-[#141716] p-2.5 space-y-2">
                        <p className="text-[11px] font-medium text-[#52565E] dark:text-[#A4ABA8]">
                          Pilih buku untuk disisipkan sebagai kartu pratinjau:
                        </p>
                        <select
                          value={attachedBookId}
                          onChange={(e) => setAttachedBookId(e.target.value)}
                          aria-label="Pilih buku untuk dilampirkan di chat"
                          className="w-full rounded-md border border-[#DCD4C4] dark:border-[#2C3330] bg-[#EFEAE0] dark:bg-[#1B201E] px-3 py-2 text-xs text-[#22252A] dark:text-[#F2EFE8]"
                        >
                          <option value="">-- Tidak ada buku terlampir --</option>
                          {books.map((b) => (
                            <option key={b.id} value={b.id}>
                              {b.title} ({b.author})
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    <form onSubmit={handleSend} className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setAttachBookOpen((o) => !o)}
                        title="Sisipkan kartu buku"
                        aria-label="Sisipkan kartu buku ke pesan"
                        className={`rounded-lg border p-2.5 transition-colors shrink-0 ${
                          attachBookOpen || attachedBookId
                            ? 'border-[#1E3F32] dark:border-[#68B894] bg-[#1E3F32]/10 text-[#1E3F32] dark:text-[#68B894]'
                            : 'border-[#DCD4C4] dark:border-[#2C3330] bg-[#F8F5EE] dark:bg-[#141716] text-[#52565E] dark:text-[#A4ABA8]'
                        }`}
                      >
                        <Paperclip className="h-4 w-4" />
                      </button>

                      <input
                        type="text"
                        value={messageInput}
                        onChange={(e) => setMessageInput(e.target.value)}
                        placeholder={`Kirim pesan ke ${activeMember.name.split(' ')[0]}...`}
                        aria-label="Tulis pesan DM"
                        className="flex-1 rounded-lg border border-[#DCD4C4] dark:border-[#2C3330] bg-[#F8F5EE] dark:bg-[#141716] px-3.5 py-2.5 text-sm text-[#22252A] dark:text-[#F2EFE8] placeholder:text-[#52565E] focus:border-[#1E3F32] dark:focus:border-[#68B894] focus:outline-none"
                      />

                      <button
                        type="submit"
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#C87D55] hover:bg-[#B86D45] px-4 py-2.5 text-sm font-semibold text-[#1E2024] transition-colors shrink-0"
                      >
                        <Send className="h-4 w-4" />
                        <span className="hidden sm:inline">Kirim</span>
                      </button>
                    </form>
                  </div>
                </>
              )}
            </>
          ) : (
            <div className="flex flex-1 items-center justify-center p-8 text-sm text-[#52565E] dark:text-[#A4ABA8]">
              Pilih teman di sebelah kiri untuk membuka ruang obrolan.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
