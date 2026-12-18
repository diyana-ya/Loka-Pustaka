import { useState, useEffect } from 'react';
import {
  Users,
  Quote,
  Star,
  ThumbsUp,
  Send,
  Copy,
  Check,
  Calendar,
  Reply,
  BookOpen,
  X,
  Flame,
  Share2,
} from 'lucide-react';
import type { Book, BookClub, BookReview, ClubPost, MemberProfile } from '../data/libraryData';
import { BookCover } from './BookCover';

interface CommunityViewProps {
  books: Book[];
  clubs: BookClub[];
  reviews: BookReview[];
  members: MemberProfile[];
  onToggleJoinClub: (clubId: string) => void;
  onAddClubPost: (
    clubId: string,
    content: string,
    options?: {
      replyTo?: ClubPost['replyTo'];
      taggedBookId?: string;
    }
  ) => void;
  onToggleReviewLike: (reviewId: string) => void;
  onAddReview: (bookId: string, vibeNote: string, comment: string, rating: number) => void;
  initialQuote?: { text: string; bookTitle: string; author: string } | null;
  onShareQuoteCount: () => void;
  onShareQuoteToDm: (quote: { text: string; bookTitle: string; author: string }) => void;
  onOpenPublicProfile: (member: MemberProfile) => void;
  onSelectBook: (book: Book) => void;
}

type CommunitySection = 'clubs' | 'quotes' | 'reviews';

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function CommunityView({
  books,
  clubs,
  reviews,
  members,
  onToggleJoinClub,
  onAddClubPost,
  onToggleReviewLike,
  onAddReview,
  initialQuote,
  onShareQuoteCount,
  onShareQuoteToDm,
  onOpenPublicProfile,
  onSelectBook,
}: CommunityViewProps) {
  const [section, setSection] = useState<CommunitySection>(initialQuote ? 'quotes' : 'clubs');
  const [activeClubId, setActiveClubId] = useState<string>(clubs[0]?.id || '');
  const [newPostText, setNewPostText] = useState('');
  const [replyingTo, setReplyingTo] = useState<ClubPost | null>(null);
  const [taggedBookId, setTaggedBookId] = useState<string>('');
  const [showBookTagger, setShowBookTagger] = useState(false);

  // Quote Studio state
  const [selectedQuoteText, setSelectedQuoteText] = useState(
    initialQuote?.text || books[0].quotes[0]
  );
  const [selectedQuoteBook, setSelectedQuoteBook] = useState(
    initialQuote?.bookTitle || books[0].title
  );
  const [selectedQuoteAuthor, setSelectedQuoteAuthor] = useState(
    initialQuote?.author || books[0].author
  );
  const [quoteTheme, setQuoteTheme] = useState<'paper' | 'forest' | 'terracotta'>('paper');
  const [copiedQuote, setCopiedQuote] = useState(false);

  // Review form state
  const [reviewBookId, setReviewBookId] = useState(books[0].id);
  const [reviewVibe, setReviewVibe] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewRating, setReviewRating] = useState(5);

  useEffect(() => {
    if (initialQuote) {
      setSection('quotes');
      setSelectedQuoteText(initialQuote.text);
      setSelectedQuoteBook(initialQuote.bookTitle);
      setSelectedQuoteAuthor(initialQuote.author);
    }
  }, [initialQuote]);

  const activeClub = clubs.find((c) => c.id === activeClubId) || clubs[0];
  const taggedBook = books.find((b) => b.id === taggedBookId) || null;

  const findMemberByPost = (authorId: string, authorName: string): MemberProfile | undefined => {
    return (
      members.find((m) => m.id === authorId) ||
      members.find((m) => m.name.toLowerCase() === authorName.toLowerCase())
    );
  };

  const handleStartReply = (post: ClubPost) => {
    setReplyingTo(post);
    const mentionPrefix = `@${post.author} `;
    if (!newPostText.startsWith(mentionPrefix)) {
      setNewPostText(mentionPrefix + newPostText);
    }
  };

  const handleClubSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostText.trim() || !activeClub) return;
    onAddClubPost(activeClub.id, newPostText.trim(), {
      replyTo: replyingTo
        ? {
            postId: replyingTo.id,
            author: replyingTo.author,
            excerpt:
              replyingTo.content.length > 72
                ? `${replyingTo.content.slice(0, 72)}...`
                : replyingTo.content,
          }
        : undefined,
      taggedBookId: taggedBookId || undefined,
    });
    setNewPostText('');
    setReplyingTo(null);
    setTaggedBookId('');
    setShowBookTagger(false);
  };

  const handleCopyQuote = async () => {
    const formatted = `"${selectedQuoteText}" — ${selectedQuoteAuthor} (${selectedQuoteBook}) via Loka Pustaka`;
    try {
      await navigator.clipboard.writeText(formatted);
    } catch {
      // Clipboard may be restricted in sandboxed iframes; still confirm share action
    }
    setCopiedQuote(true);
    onShareQuoteCount();
    setTimeout(() => setCopiedQuote(false), 2200);
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewComment.trim()) return;
    onAddReview(
      reviewBookId,
      reviewVibe.trim() || 'Reflektif & Berkesan',
      reviewComment.trim(),
      reviewRating
    );
    setReviewVibe('');
    setReviewComment('');
    setReviewRating(5);
  };

  const presetQuotes = books.flatMap((b) =>
    b.quotes.map((q) => ({ text: q, bookTitle: b.title, author: b.author }))
  );

  return (
    <div className="space-y-10 pb-16">
      {/* Header + Segmented View Switch */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#E2DCCE] dark:border-[#272D2A] pb-6">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-semibold tracking-wide text-[#1E3F32] dark:text-[#68B894]">
            Ruang Interaksi Pembaca
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#22252A] dark:text-[#F2EFE8]">
            Klub baca virtual, ulasan buku, dan kartu kutipan
          </h1>
          <p className="text-sm sm:text-base text-[#52565E] dark:text-[#A4ABA8]">
            Diskusikan bab favorit, balas komentar teman, tautkan buku di obrolan, dan kunjungi profil pembaca lintas kampus.
          </p>
        </div>

        <div className="inline-flex self-start rounded-lg border border-[#E2DCCE] dark:border-[#272D2A] bg-[#EFEAE0] dark:bg-[#1B201E] p-1">
          <button
            type="button"
            onClick={() => setSection('clubs')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
              section === 'clubs'
                ? 'bg-[#1E3F32] dark:bg-[#68B894] text-[#F8F5EE] dark:text-[#141716]'
                : 'text-[#52565E] dark:text-[#A4ABA8] hover:text-[#22252A] dark:hover:text-[#F2EFE8]'
            }`}
          >
            <Users className="h-4 w-4" />
            <span>Klub Baca</span>
          </button>
          <button
            type="button"
            onClick={() => setSection('quotes')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
              section === 'quotes'
                ? 'bg-[#1E3F32] dark:bg-[#68B894] text-[#F8F5EE] dark:text-[#141716]'
                : 'text-[#52565E] dark:text-[#A4ABA8] hover:text-[#22252A] dark:hover:text-[#F2EFE8]'
            }`}
          >
            <Quote className="h-4 w-4" />
            <span>Kartu Kutipan</span>
          </button>
          <button
            type="button"
            onClick={() => setSection('reviews')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
              section === 'reviews'
                ? 'bg-[#1E3F32] dark:bg-[#68B894] text-[#F8F5EE] dark:text-[#141716]'
                : 'text-[#52565E] dark:text-[#A4ABA8] hover:text-[#22252A] dark:hover:text-[#F2EFE8]'
            }`}
          >
            <Star className="h-4 w-4" />
            <span>Ulasan Buku</span>
          </button>
        </div>
      </section>

      {/* Section 1: Virtual Book Clubs */}
      {section === 'clubs' && (
        <section aria-label="Klub baca virtual" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-3">
            {clubs.map((club) => {
              const isSelected = club.id === activeClub?.id;
              return (
                <div
                  key={club.id}
                  onClick={() => setActiveClubId(club.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') setActiveClubId(club.id);
                  }}
                  className={`cursor-pointer rounded-xl border p-5 transition-colors ${
                    isSelected
                      ? 'border-[#1E3F32] dark:border-[#68B894] bg-[#EFEAE0] dark:bg-[#1B201E]'
                      : 'border-[#E2DCCE] dark:border-[#272D2A] bg-transparent hover:bg-[#EFEAE0]/60 dark:hover:bg-[#1B201E]/60'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-[#52565E] dark:text-[#A4ABA8] font-mono tabular-nums">
                        {club.membersCount} anggota · {club.joined ? 'Sudah bergabung' : 'Terbuka'}
                      </p>
                      <h2 className="mt-1 font-display text-lg font-semibold text-[#22252A] dark:text-[#F2EFE8]">
                        {club.name}
                      </h2>
                    </div>
                  </div>
                  <p className="mt-2 text-xs text-[#52565E] dark:text-[#A4ABA8]">
                    Bacaan aktif: <span className="font-medium text-[#22252A] dark:text-[#F2EFE8]">{club.currentBook}</span>
                  </p>
                  <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-[#52565E] dark:text-[#A4ABA8]">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>{club.schedule}</span>
                  </p>
                </div>
              );
            })}
          </div>

          {activeClub && (
            <div className="lg:col-span-7 flex flex-col justify-between rounded-xl border border-[#E2DCCE] dark:border-[#272D2A] bg-[#EFEAE0] dark:bg-[#1B201E] p-6 space-y-6">
              <div className="space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#DFD8C8] dark:border-[#272D2A] pb-4">
                  <div>
                    <p className="text-xs font-semibold text-[#1E3F32] dark:text-[#68B894]">
                      Ruang Diskusi Klub
                    </p>
                    <h3 className="mt-1 font-display text-2xl font-bold text-[#22252A] dark:text-[#F2EFE8]">
                      {activeClub.name}
                    </h3>
                    <p className="mt-1 text-xs sm:text-sm text-[#52565E] dark:text-[#A4ABA8]">
                      {activeClub.topic}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleJoinClub(activeClub.id)}
                    className={`rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      activeClub.joined
                        ? 'border border-[#DCD4C4] dark:border-[#2C3330] text-[#22252A] dark:text-[#F2EFE8] hover:bg-[#E5DFD2] dark:hover:bg-[#232927]'
                        : 'bg-[#C87D55] hover:bg-[#B86D45] text-[#1E2024]'
                    }`}
                  >
                    {activeClub.joined ? 'Keluar dari Klub' : 'Gabung Klub'}
                  </button>
                </div>

                {/* Discussion Thread */}
                <div className="space-y-3">
                  {activeClub.posts.map((post) => {
                    const authorMember =
                      post.authorId !== 'me' ? findMemberByPost(post.authorId, post.author) : undefined;
                    const linkedBook = post.taggedBookId
                      ? books.find((b) => b.id === post.taggedBookId)
                      : undefined;

                    return (
                      <div
                        key={post.id}
                        className="rounded-lg border border-[#E2DCCE] dark:border-[#272D2A] bg-[#F8F5EE] dark:bg-[#141716] p-4 space-y-2.5"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs text-[#52565E] dark:text-[#A4ABA8]">
                          <div className="flex items-center gap-2.5 min-w-0">
                            {authorMember ? (
                              <button
                                type="button"
                                onClick={() => onOpenPublicProfile(authorMember)}
                                className="flex items-center gap-2 text-left group min-w-0"
                              >
                                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#1E3F32] text-[#F8F5EE] font-display text-[11px] font-bold">
                                  {getInitials(post.author)}
                                </span>
                                <span className="truncate">
                                  <strong className="font-semibold text-[#22252A] dark:text-[#F2EFE8] group-hover:text-[#1E3F32] dark:group-hover:text-[#68B894] group-hover:underline">
                                    {post.author}
                                  </strong>
                                  <span className="text-[#52565E] dark:text-[#A4ABA8]"> · {post.campus}</span>
                                </span>
                              </button>
                            ) : (
                              <div className="flex items-center gap-2 min-w-0">
                                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#C87D55] text-[#1E2024] font-display text-[11px] font-bold">
                                  {getInitials(post.author)}
                                </span>
                                <span className="truncate font-semibold text-[#22252A] dark:text-[#F2EFE8]">
                                  {post.author}{' '}
                                  <span className="font-normal text-[#52565E] dark:text-[#A4ABA8]">
                                    · {post.campus}
                                  </span>
                                </span>
                              </div>
                            )}
                          </div>

                          <div className="flex items-center gap-3 shrink-0">
                            <span>{post.timeAgo}</span>
                            <button
                              type="button"
                              onClick={() => handleStartReply(post)}
                              className="inline-flex items-center gap-1 font-semibold text-[#1E3F32] dark:text-[#68B894] hover:underline"
                            >
                              <Reply className="h-3.5 w-3.5" />
                              <span>Balas</span>
                            </button>
                          </div>
                        </div>

                        {/* Reply reference quote */}
                        {post.replyTo && (
                          <div className="rounded-md border border-[#E2DCCE] dark:border-[#272D2A] bg-[#EFEAE0] dark:bg-[#1B201E] px-3 py-1.5 text-xs text-[#52565E] dark:text-[#A4ABA8]">
                            Membalas <strong className="text-[#22252A] dark:text-[#F2EFE8]">@{post.replyTo.author}</strong>: “{post.replyTo.excerpt}”
                          </div>
                        )}

                        <p className="text-sm leading-relaxed text-[#22252A]/90 dark:text-[#F2EFE8]/90">
                          {post.content}
                        </p>

                        {/* Tagged Book Card */}
                        {linkedBook && (
                          <button
                            type="button"
                            onClick={() => onSelectBook(linkedBook)}
                            className="w-full flex items-center gap-3 rounded-lg border border-[#E2DCCE] dark:border-[#272D2A] bg-[#EFEAE0] dark:bg-[#1B201E] p-2.5 text-left hover:border-[#C87D55] transition-colors"
                          >
                            <div className="w-10 shrink-0">
                              <BookCover book={linkedBook} className="aspect-[3/4] w-full" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-[10px] font-semibold text-[#1E3F32] dark:text-[#68B894]">
                                Buku Ditautkan · Klik untuk Detail
                              </p>
                              <p className="font-display text-xs sm:text-sm font-bold text-[#22252A] dark:text-[#F2EFE8] truncate">
                                {linkedBook.title}
                              </p>
                              <p className="text-[11px] text-[#52565E] dark:text-[#A4ABA8] truncate">
                                {linkedBook.author}
                              </p>
                            </div>
                          </button>
                        )}

                        {/* Shared Streak Card in Club */}
                        {post.streakShare && (
                          <div className="flex items-center justify-between gap-3 rounded-lg border border-[#C87D55]/45 bg-[#C87D55]/10 px-3.5 py-2.5">
                            <div className="flex items-center gap-2.5">
                              <Flame className="h-5 w-5 text-[#A85933] dark:text-[#E09B76] shrink-0" />
                              <div>
                                <p className="font-display text-sm font-bold text-[#22252A] dark:text-[#F2EFE8] tabular-nums">
                                  Pencapaian Streak {post.streakShare.streakDays} Hari Beruntun
                                </p>
                                <p className="text-xs text-[#52565E] dark:text-[#A4ABA8] tabular-nums">
                                  {post.streakShare.minutesThisMonth} menit membaca bulan ini ·{' '}
                                  {post.streakShare.booksCompleted} buku selesai
                                </p>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Composer with Reply Indicator & Book Tagger */}
              <div className="border-t border-[#DFD8C8] dark:border-[#272D2A] pt-4 space-y-2.5">
                {replyingTo && (
                  <div className="flex items-center justify-between gap-2 rounded-lg border border-[#1E3F32]/30 dark:border-[#68B894]/30 bg-[#F8F5EE] dark:bg-[#141716] px-3 py-1.5 text-xs">
                    <span className="truncate text-[#1E3F32] dark:text-[#68B894]">
                      Membalas komentar <strong>@{replyingTo.author}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => setReplyingTo(null)}
                      aria-label="Batalkan balasan"
                      className="text-[#52565E] hover:text-[#22252A] dark:hover:text-[#F2EFE8]"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}

                {taggedBook && (
                  <div className="flex items-center justify-between gap-2 rounded-lg border border-[#C87D55]/40 bg-[#F8F5EE] dark:bg-[#141716] px-3 py-1.5 text-xs">
                    <span className="truncate font-medium text-[#A85933] dark:text-[#E09B76]">
                      Buku ditautkan: {taggedBook.title}
                    </span>
                    <button
                      type="button"
                      onClick={() => setTaggedBookId('')}
                      aria-label="Hapus tautan buku"
                      className="text-[#52565E] hover:text-[#22252A] dark:hover:text-[#F2EFE8]"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}

                {showBookTagger && (
                  <div className="rounded-lg border border-[#DCD4C4] dark:border-[#2C3330] bg-[#F8F5EE] dark:bg-[#141716] p-2.5 space-y-1.5">
                    <label htmlFor="club-book-tag" className="block text-[11px] font-medium text-[#52565E] dark:text-[#A4ABA8]">
                      Tautkan judul buku dalam komentarmu:
                    </label>
                    <select
                      id="club-book-tag"
                      value={taggedBookId}
                      onChange={(e) => setTaggedBookId(e.target.value)}
                      className="w-full rounded-md border border-[#DCD4C4] dark:border-[#2C3330] bg-[#EFEAE0] dark:bg-[#1B201E] px-3 py-2 text-xs text-[#22252A] dark:text-[#F2EFE8]"
                    >
                      <option value="">-- Pilih buku (opsional) --</option>
                      {books.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.title} — {b.author}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <form onSubmit={handleClubSubmit} className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowBookTagger((v) => !v)}
                    title="Tautkan judul buku"
                    aria-label="Tautkan judul buku ke komentar"
                    className={`rounded-lg border p-2.5 transition-colors shrink-0 ${
                      showBookTagger || taggedBookId
                        ? 'border-[#1E3F32] dark:border-[#68B894] bg-[#1E3F32]/10 text-[#1E3F32] dark:text-[#68B894]'
                        : 'border-[#DCD4C4] dark:border-[#2C3330] bg-[#F8F5EE] dark:bg-[#141716] text-[#52565E] dark:text-[#A4ABA8]'
                    }`}
                  >
                    <BookOpen className="h-4 w-4" />
                  </button>

                  <input
                    type="text"
                    value={newPostText}
                    onChange={(e) => setNewPostText(e.target.value)}
                    placeholder="Tulis tanggapan, @mention, atau catatan bab..."
                    aria-label="Tulis pesan diskusi klub"
                    className="flex-1 rounded-lg border border-[#DCD4C4] dark:border-[#2C3330] bg-[#F8F5EE] dark:bg-[#141716] px-3.5 py-2.5 text-sm text-[#22252A] dark:text-[#F2EFE8] placeholder:text-[#52565E] focus:border-[#1E3F32] dark:focus:border-[#68B894] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E3F32] dark:bg-[#68B894] px-4 py-2.5 text-sm font-semibold text-[#F8F5EE] dark:text-[#141716] hover:bg-[#163026] dark:hover:bg-[#7CC7A5] transition-colors whitespace-nowrap shrink-0"
                  >
                    <Send className="h-4 w-4" />
                    <span>Kirim</span>
                  </button>
                </form>
              </div>
            </div>
          )}
        </section>
      )}

      {/* Section 2: Quote Card Studio */}
      {section === 'quotes' && (
        <section aria-label="Studio kartu kutipan" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 space-y-5 rounded-xl border border-[#E2DCCE] dark:border-[#272D2A] bg-[#EFEAE0] dark:bg-[#1B201E] p-6">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#22252A] dark:text-[#F2EFE8]">
                Studio Kartu Kutipan
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-[#52565E] dark:text-[#A4ABA8]">
                Pilih kutipan favorit dari koleksi atau sunting teksnya, lalu salin atau kirim langsung ke DM temanmu.
              </p>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-medium text-[#22252A] dark:text-[#F2EFE8]">
                Pilih kutipan dari buku
              </label>
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {presetQuotes.map((item, index) => {
                  const selected = selectedQuoteText === item.text;
                  return (
                    <button
                      key={index}
                      type="button"
                      onClick={() => {
                        setSelectedQuoteText(item.text);
                        setSelectedQuoteBook(item.bookTitle);
                        setSelectedQuoteAuthor(item.author);
                      }}
                      className={`w-full rounded-lg border p-3 text-left text-xs transition-colors ${
                        selected
                          ? 'border-[#1E3F32] dark:border-[#68B894] bg-[#F8F5EE] dark:bg-[#141716]'
                          : 'border-[#E2DCCE] dark:border-[#272D2A] hover:bg-[#F8F5EE]/70 dark:hover:bg-[#141716]/70'
                      }`}
                    >
                      <p className="font-serif italic text-[#22252A] dark:text-[#F2EFE8] line-clamp-2">
                        "{item.text}"
                      </p>
                      <p className="mt-1 text-[11px] text-[#52565E] dark:text-[#A4ABA8]">
                        {item.bookTitle} · {item.author}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="custom-quote-input" className="block text-xs font-medium text-[#22252A] dark:text-[#F2EFE8]">
                Atau sunting kutipan pilihanmu
              </label>
              <textarea
                id="custom-quote-input"
                rows={3}
                value={selectedQuoteText}
                onChange={(e) => setSelectedQuoteText(e.target.value)}
                className="w-full rounded-lg border border-[#DCD4C4] dark:border-[#2C3330] bg-[#F8F5EE] dark:bg-[#141716] p-3 text-sm text-[#22252A] dark:text-[#F2EFE8] focus:border-[#1E3F32] dark:focus:border-[#68B894] focus:outline-none"
              />
            </div>

            <div className="space-y-2">
              <span className="block text-xs font-medium text-[#22252A] dark:text-[#F2EFE8]">
                Pilih gaya visual kartu
              </span>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: 'paper', label: 'Krem Hangat' },
                    { id: 'forest', label: 'Hutan Loka' },
                    { id: 'terracotta', label: 'Terakota Senja' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setQuoteTheme(t.id)}
                    className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors ${
                      quoteTheme === t.id
                        ? 'bg-[#1E3F32] dark:bg-[#68B894] text-[#F8F5EE] dark:text-[#141716]'
                        : 'border border-[#DCD4C4] dark:border-[#2C3330] text-[#22252A] dark:text-[#F2EFE8]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Live Preview Card */}
          <div className="lg:col-span-6 space-y-4">
            <div
              className={`flex min-h-[340px] flex-col justify-between rounded-xl border p-8 sm:p-10 transition-colors ${
                quoteTheme === 'paper'
                  ? 'border-[#DFD6C3] bg-[#F8F5EE] text-[#22252A]'
                  : quoteTheme === 'forest'
                  ? 'border-[#1E3F32] bg-[#1E3F32] text-[#F8F5EE]'
                  : 'border-[#B86D45] bg-[#C87D55] text-[#1E2024]'
              }`}
            >
              <div className="flex items-center justify-between text-xs opacity-75">
                <span className="font-display font-semibold tracking-tight">Loka Pustaka</span>
                <span>Kutipan Pilihan</span>
              </div>

              <blockquote className="my-8 font-serif text-xl sm:text-2xl italic leading-relaxed">
                “{selectedQuoteText}”
              </blockquote>

              <div className="border-t border-current/20 pt-4">
                <p className="font-display text-sm font-semibold">{selectedQuoteBook}</p>
                <p className="text-xs opacity-80">{selectedQuoteAuthor}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-[#52565E] dark:text-[#A4ABA8]">
                Bagikan kutipan untuk menambah progres lencana Kolektor Kutipan.
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onShareQuoteToDm({
                      text: selectedQuoteText,
                      bookTitle: selectedQuoteBook,
                      author: selectedQuoteAuthor,
                    })
                  }
                  className="inline-flex items-center gap-2 rounded-lg border border-[#1E3F32] dark:border-[#68B894] px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#1E3F32] dark:text-[#68B894] hover:bg-[#1E3F32]/10 transition-colors whitespace-nowrap"
                >
                  <Share2 className="h-4 w-4" />
                  <span>Bagikan ke Teman (DM)</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyQuote}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#C87D55] hover:bg-[#B86D45] px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#1E2024] transition-colors whitespace-nowrap"
                >
                  {copiedQuote ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  <span>{copiedQuote ? 'Kutipan Tersalin!' : 'Salin Kutipan'}</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Section 3: Book Reviews */}
      {section === 'reviews' && (
        <section aria-label="Ulasan pembaca" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-4">
            {reviews.map((rev) => {
              const reviewerMember = members.find(
                (m) => m.name.toLowerCase() === rev.reviewer.toLowerCase()
              );
              return (
                <article
                  key={rev.id}
                  className="rounded-xl border border-[#E2DCCE] dark:border-[#272D2A] bg-[#EFEAE0] dark:bg-[#1B201E] p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-xs text-[#1E3F32] dark:text-[#68B894] font-semibold">
                        {rev.bookTitle} · {rev.vibeNote}
                      </p>
                      <p className="mt-0.5 text-sm font-semibold text-[#22252A] dark:text-[#F2EFE8]">
                        {reviewerMember ? (
                          <button
                            type="button"
                            onClick={() => onOpenPublicProfile(reviewerMember)}
                            className="hover:text-[#1E3F32] dark:hover:text-[#68B894] hover:underline"
                          >
                            {rev.reviewer}
                          </button>
                        ) : (
                          rev.reviewer
                        )}{' '}
                        <span className="font-normal text-[#52565E] dark:text-[#A4ABA8]">
                          · {rev.campus}
                        </span>
                      </p>
                    </div>
                    <span className="font-mono text-xs tabular-nums text-[#52565E] dark:text-[#A4ABA8]">
                      ★ {rev.rating}.0 · {rev.createdAt}
                    </span>
                  </div>

                  <p className="text-sm leading-relaxed text-[#22252A]/90 dark:text-[#F2EFE8]/90">
                    {rev.comment}
                  </p>

                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => onToggleReviewLike(rev.id)}
                      className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                        rev.likedByMe
                          ? 'border-[#1E3F32] dark:border-[#68B894] bg-[#1E3F32]/10 dark:bg-[#68B894]/15 text-[#1E3F32] dark:text-[#68B894]'
                          : 'border-[#DCD4C4] dark:border-[#2C3330] text-[#52565E] dark:text-[#A4ABA8] hover:text-[#22252A] dark:hover:text-[#F2EFE8]'
                      }`}
                    >
                      <ThumbsUp className="h-3.5 w-3.5" />
                      <span className="tabular-nums">Membantu ({rev.likes})</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          <form
            onSubmit={handleReviewSubmit}
            className="lg:col-span-5 rounded-xl border border-[#E2DCCE] dark:border-[#272D2A] bg-[#EFEAE0] dark:bg-[#1B201E] p-6 space-y-4"
          >
            <h2 className="font-display text-xl font-semibold text-[#22252A] dark:text-[#F2EFE8]">
              Tulis Ulasan Singkat
            </h2>

            <div className="space-y-1.5">
              <label htmlFor="rev-book" className="block text-xs font-medium text-[#22252A] dark:text-[#F2EFE8]">
                Buku yang diulas
              </label>
              <select
                id="rev-book"
                value={reviewBookId}
                onChange={(e) => setReviewBookId(e.target.value)}
                className="w-full rounded-lg border border-[#DCD4C4] dark:border-[#2C3330] bg-[#F8F5EE] dark:bg-[#141716] px-3 py-2.5 text-sm text-[#22252A] dark:text-[#F2EFE8] focus:border-[#1E3F32] dark:focus:border-[#68B894] focus:outline-none"
              >
                {books.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label htmlFor="rev-vibe" className="block text-xs font-medium text-[#22252A] dark:text-[#F2EFE8]">
                  Suasana (1–2 kata)
                </label>
                <input
                  id="rev-vibe"
                  type="text"
                  value={reviewVibe}
                  onChange={(e) => setReviewVibe(e.target.value)}
                  placeholder="Misal: Bikin Tenang"
                  className="w-full rounded-lg border border-[#DCD4C4] dark:border-[#2C3330] bg-[#F8F5EE] dark:bg-[#141716] px-3 py-2 text-sm text-[#22252A] dark:text-[#F2EFE8] focus:border-[#1E3F32] dark:focus:border-[#68B894] focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="rev-rating" className="block text-xs font-medium text-[#22252A] dark:text-[#F2EFE8]">
                  Penilaian
                </label>
                <select
                  id="rev-rating"
                  value={reviewRating}
                  onChange={(e) => setReviewRating(Number(e.target.value))}
                  className="w-full rounded-lg border border-[#DCD4C4] dark:border-[#2C3330] bg-[#F8F5EE] dark:bg-[#141716] px-3 py-2 text-sm text-[#22252A] dark:text-[#F2EFE8] focus:border-[#1E3F32] dark:focus:border-[#68B894] focus:outline-none"
                >
                  <option value={5}>5 — Sangat Direkomendasikan</option>
                  <option value={4}>4 — Layak Dibaca</option>
                  <option value={3}>3 — Cukup Menarik</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="rev-comment" className="block text-xs font-medium text-[#22252A] dark:text-[#F2EFE8]">
                Ulasan jujurmu
              </label>
              <textarea
                id="rev-comment"
                rows={3}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Ceritakan kenapa buku ini cocok (atau kurang cocok) untuk teman kampusmu..."
                className="w-full rounded-lg border border-[#DCD4C4] dark:border-[#2C3330] bg-[#F8F5EE] dark:bg-[#141716] p-3 text-sm text-[#22252A] dark:text-[#F2EFE8] focus:border-[#1E3F32] dark:focus:border-[#68B894] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-lg bg-[#C87D55] hover:bg-[#B86D45] px-4 py-2.5 text-sm font-semibold text-[#1E2024] transition-colors"
            >
              Terbitkan Ulasan
            </button>
          </form>
        </section>
      )}
    </div>
  );
}
