/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useMemo } from 'react';
import { X } from 'lucide-react';
import {
  BOOKS,
  DEMO_USER_ACCOUNT,
  INITIAL_BADGES,
  INITIAL_CLUBS,
  INITIAL_REVIEWS,
  INITIAL_LOANS,
  INITIAL_HISTORY,
  INITIAL_MEMBERS,
  INITIAL_CHATS,
  type Book,
  type BadgeItem,
  type BookClub,
  type BookReview,
  type LoanRecord,
  type HistoryRecord,
  type MemberProfile,
  type ChatMessage,
  type ClubPost,
  type UserAccount,
} from './data/libraryData';
import { Navbar, type ActiveTab } from './components/Navbar';
import { DiscoverView } from './components/DiscoverView';
import { MyShelfView } from './components/MyShelfView';
import { GamificationView } from './components/GamificationView';
import { CommunityView } from './components/CommunityView';
import { MessagesFriendsView } from './components/MessagesFriendsView';
import { ProfileView } from './components/ProfileView';
import { OnboardingModal } from './components/OnboardingModal';
import { BookDetailModal } from './components/BookDetailModal';
import { ReaderOverlay } from './components/ReaderOverlay';
import { PublicProfileModal } from './components/PublicProfileModal';
import { ShareToDmModal, type ShareDmPayload } from './components/ShareToDmModal';
import { QrCodeSvg } from './components/QrCodeSvg';

const STORAGE_KEY = 'loka_pustaka_state_v2';

interface PersistedState {
  isDark: boolean;
  isLoggedIn: boolean;
  savedAccount: UserAccount | null;
  books: Book[];
  loans: LoanRecord[];
  history: HistoryRecord[];
  wishlistIds: string[];
  waitlistIds: string[];
  members: MemberProfile[];
  chats: Record<string, ChatMessage[]>;
  streakDays: number;
  streakPoints: number;
  todayLogged: boolean;
  minutesReadThisMonth: number;
  booksCompletedThisMonth: number;
  badges: BadgeItem[];
  clubs: BookClub[];
  reviews: BookReview[];
}

function getDefaultState(): PersistedState {
  return {
    isDark: false,
    isLoggedIn: false,
    savedAccount: null,
    books: BOOKS,
    loans: INITIAL_LOANS,
    history: INITIAL_HISTORY,
    wishlistIds: ['arsitektur-algoritma-hidup', 'orbit-sunyi-kepler'],
    waitlistIds: [],
    members: INITIAL_MEMBERS,
    chats: INITIAL_CHATS,
    streakDays: 6,
    streakPoints: 120,
    todayLogged: false,
    minutesReadThisMonth: 345,
    booksCompletedThisMonth: 3,
    badges: INITIAL_BADGES,
    clubs: INITIAL_CLUBS,
    reviews: INITIAL_REVIEWS,
  };
}

function loadState(): PersistedState {
  const fallback = getDefaultState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      ...fallback,
      ...parsed,
      books: Array.isArray(parsed.books) && parsed.books.length > 0 ? parsed.books : fallback.books,
      loans: Array.isArray(parsed.loans) ? parsed.loans : fallback.loans,
      history: Array.isArray(parsed.history) ? parsed.history : fallback.history,
      wishlistIds: Array.isArray(parsed.wishlistIds) ? parsed.wishlistIds : fallback.wishlistIds,
      waitlistIds: Array.isArray(parsed.waitlistIds) ? parsed.waitlistIds : fallback.waitlistIds,
      members:
        Array.isArray(parsed.members) && parsed.members.length > 0
          ? parsed.members
          : fallback.members,
      chats: parsed.chats && typeof parsed.chats === 'object' ? parsed.chats : fallback.chats,
      badges:
        Array.isArray(parsed.badges) && parsed.badges.length > 0
          ? parsed.badges
          : fallback.badges,
      clubs:
        Array.isArray(parsed.clubs) && parsed.clubs.length > 0 ? parsed.clubs : fallback.clubs,
      reviews:
        Array.isArray(parsed.reviews) && parsed.reviews.length > 0
          ? parsed.reviews
          : fallback.reviews,
    };
  } catch {
    return fallback;
  }
}

function formatDateYmd(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function addDaysToYmd(ymd: string, days: number): string {
  const parts = ymd.split('-').map(Number);
  const base =
    parts.length === 3 ? new Date(parts[0], parts[1] - 1, parts[2]) : new Date();
  base.setDate(base.getDate() + days);
  return formatDateYmd(base);
}

function formatTimeNow(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `Baru saja · ${hh}:${mm}`;
}

export default function App() {
  const [initial] = useState<PersistedState>(() => loadState());

  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [isDark, setIsDark] = useState(initial.isDark);

  // Membership & auth state
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register'>('register');
  const [isLoggedIn, setIsLoggedIn] = useState(initial.isLoggedIn);
  const [savedAccount, setSavedAccount] = useState<UserAccount | null>(initial.savedAccount);

  // Active member biodata derived safely
  const activeAccount = isLoggedIn ? savedAccount : null;
  const userName = activeAccount ? activeAccount.name : null;
  const userCampus = activeAccount?.campus || DEMO_USER_ACCOUNT.campus;
  const preferredGenres = activeAccount?.genres || DEMO_USER_ACCOUNT.genres;
  const dailyGoal = activeAccount?.dailyGoal || DEMO_USER_ACCOUNT.dailyGoal;

  // Catalog, borrowing, wishlist & reader state
  const [books, setBooks] = useState<Book[]>(initial.books);
  const [loans, setLoans] = useState<LoanRecord[]>(initial.loans);
  const [history, setHistory] = useState<HistoryRecord[]>(initial.history);
  const [wishlistIds, setWishlistIds] = useState<string[]>(initial.wishlistIds);
  const [waitlistIds, setWaitlistIds] = useState<string[]>(initial.waitlistIds);
  const [selectedBookId, setSelectedBookId] = useState<string | null>(null);
  const [readingBookId, setReadingBookId] = useState<string | null>(null);
  const [quickQrLoanId, setQuickQrLoanId] = useState<string | null>(null);

  // Social & DM state
  const [members, setMembers] = useState<MemberProfile[]>(initial.members);
  const [chats, setChats] = useState<Record<string, ChatMessage[]>>(initial.chats);
  const [selectedChatMemberId, setSelectedChatMemberId] = useState<string | null>('m-nayla');
  const [publicProfileMemberId, setPublicProfileMemberId] = useState<string | null>(null);
  const [shareDmPayload, setShareDmPayload] = useState<ShareDmPayload | null>(null);

  // Gamification state
  const [streakDays, setStreakDays] = useState(initial.streakDays);
  const [streakPoints, setStreakPoints] = useState(initial.streakPoints);
  const [todayLogged, setTodayLogged] = useState(initial.todayLogged);
  const [minutesReadThisMonth, setMinutesReadThisMonth] = useState(initial.minutesReadThisMonth);
  const [booksCompletedThisMonth, setBooksCompletedThisMonth] = useState(
    initial.booksCompletedThisMonth
  );
  const [badges, setBadges] = useState<BadgeItem[]>(initial.badges);

  // Community state
  const [clubs, setClubs] = useState<BookClub[]>(initial.clubs);
  const [reviews, setReviews] = useState<BookReview[]>(initial.reviews);
  const [sharedQuote, setSharedQuote] = useState<{
    text: string;
    bookTitle: string;
    author: string;
  } | null>(null);

  // Subtle inline toast notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const openAuthModal = (mode: 'login' | 'register') => {
    setAuthModalMode(mode);
    setOnboardingOpen(true);
  };

  // Sync dark mode class
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDark]);

  // Persist to localStorage
  useEffect(() => {
    const snapshot: PersistedState = {
      isDark,
      isLoggedIn,
      savedAccount,
      books,
      loans,
      history,
      wishlistIds,
      waitlistIds,
      members,
      chats,
      streakDays,
      streakPoints,
      todayLogged,
      minutesReadThisMonth,
      booksCompletedThisMonth,
      badges,
      clubs,
      reviews,
    };
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [
    isDark,
    isLoggedIn,
    savedAccount,
    books,
    loans,
    history,
    wishlistIds,
    waitlistIds,
    members,
    chats,
    streakDays,
    streakPoints,
    todayLogged,
    minutesReadThisMonth,
    booksCompletedThisMonth,
    badges,
    clubs,
    reviews,
  ]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3200);
  };

  const borrowedIds = useMemo(
    () => Array.from(new Set(loans.map((l) => l.bookId))),
    [loans]
  );

  const selectedBook = useMemo(
    () => books.find((b) => b.id === selectedBookId) || null,
    [books, selectedBookId]
  );

  const readingBook = useMemo(
    () => books.find((b) => b.id === readingBookId) || null,
    [books, readingBookId]
  );

  const publicProfileMember = useMemo(
    () => members.find((m) => m.id === publicProfileMemberId) || null,
    [members, publicProfileMemberId]
  );

  const quickQrLoan = useMemo(
    () => loans.find((l) => l.id === quickQrLoanId) || null,
    [loans, quickQrLoanId]
  );
  const quickQrBook = quickQrLoan
    ? books.find((b) => b.id === quickQrLoan.bookId) || null
    : null;

  const dmBadgeCount = useMemo(
    () => members.filter((m) => m.friendStatus === 'pending_incoming').length,
    [members]
  );

  // Borrowing & Booking handlers
  const handleBorrowEbook = (book: Book) => {
    if (book.copiesAvailable <= 0) return;
    if (loans.some((l) => l.bookId === book.id && l.type === 'ebook')) return;

    const today = formatDateYmd(new Date());
    const due = addDaysToYmd(today, 14);
    const code = Math.floor(1000 + Math.random() * 9000);
    const newLoan: LoanRecord = {
      id: `LP-EBK-${code}`,
      bookId: book.id,
      type: 'ebook',
      borrowedAt: today,
      dueDate: due,
      extendedCount: 0,
      status: 'Aktif',
      qrPayload: `LOKA-EBK-${code}-${book.id.toUpperCase()}`,
    };

    setLoans((prev) => [newLoan, ...prev]);
    setWaitlistIds((prev) => prev.filter((id) => id !== book.id));
    setBooks((prev) =>
      prev.map((b) =>
        b.id === book.id
          ? { ...b, copiesAvailable: Math.max(0, b.copiesAvailable - 1) }
          : b
      )
    );
    showToast(`E-book "${book.title}" berhasil dipinjam hingga ${due}.`);
  };

  const handleBookPhysical = (book: Book) => {
    if (book.physicalCopiesAvailable <= 0) return;
    if (loans.some((l) => l.bookId === book.id && l.type === 'physical')) return;

    const today = formatDateYmd(new Date());
    const due = addDaysToYmd(today, 14);
    const code = Math.floor(1000 + Math.random() * 9000);
    const newLoan: LoanRecord = {
      id: `LP-FIS-${code}`,
      bookId: book.id,
      type: 'physical',
      borrowedAt: today,
      dueDate: due,
      extendedCount: 0,
      status: 'Menunggu Diambil',
      qrPayload: `LOKA-FIS-${code}-${book.id.toUpperCase()}`,
    };

    setLoans((prev) => [newLoan, ...prev]);
    setBooks((prev) =>
      prev.map((b) =>
        b.id === book.id
          ? {
              ...b,
              physicalCopiesAvailable: Math.max(0, b.physicalCopiesAvailable - 1),
            }
          : b
      )
    );
    showToast(
      `Booking fisik "${book.title}" sukses (${newLoan.id}). Tunjukkan QR di Perpus Pusat!`
    );
  };

  const handleReturnLoan = (loanId: string) => {
    const target = loans.find((l) => l.id === loanId);
    if (!target) return;
    const book = books.find((b) => b.id === target.bookId);

    setLoans((prev) => prev.filter((l) => l.id !== loanId));
    setBooks((prev) =>
      prev.map((b) => {
        if (b.id !== target.bookId) return b;
        if (target.type === 'ebook') {
          return {
            ...b,
            copiesAvailable: Math.min(b.totalCopies, b.copiesAvailable + 1),
          };
        }
        return {
          ...b,
          physicalCopiesAvailable: Math.min(
            b.physicalTotalCopies,
            b.physicalCopiesAvailable + 1
          ),
        };
      })
    );

    const historyEntry: HistoryRecord = {
      id: target.id.replace('LP-', 'LP-HIS-'),
      bookId: target.bookId,
      type: target.type,
      borrowedAt: target.borrowedAt,
      returnedAt: formatDateYmd(new Date()),
    };
    setHistory((prev) => [historyEntry, ...prev]);

    showToast(
      book
        ? `"${book.title}" (${target.type === 'ebook' ? 'E-Book' : 'Fisik'}) telah dikembalikan.`
        : 'Pinjaman telah dikembalikan.'
    );
  };

  const handleExtendLoan = (loanId: string) => {
    const target = loans.find((l) => l.id === loanId);
    if (!target) return;
    if (streakPoints < 50) {
      showToast('Poin Streak belum mencukupi (minimal 50 poin).');
      return;
    }
    if (target.extendedCount >= 2) {
      showToast('Maksimal perpanjangan untuk pinjaman ini sudah tercapai.');
      return;
    }

    const nextDue = addDaysToYmd(target.dueDate, 7);
    setStreakPoints((p) => p - 50);
    setLoans((prev) =>
      prev.map((l) =>
        l.id === loanId
          ? {
              ...l,
              dueDate: nextDue,
              extendedCount: l.extendedCount + 1,
              status: 'Diperpanjang',
            }
          : l
      )
    );
    showToast(`Masa pinjam diperpanjang +7 hari hingga ${nextDue} (-50 Poin Streak).`);
  };

  const handleToggleWaitlist = (book: Book) => {
    const exists = waitlistIds.includes(book.id);
    if (exists) {
      setWaitlistIds((prev) => prev.filter((id) => id !== book.id));
      showToast(`Keluar dari antrean "${book.title}".`);
    } else {
      setWaitlistIds((prev) => [...prev, book.id]);
      showToast(`Kamu masuk Antrean Pintar untuk "${book.title}".`);
    }
  };

  const handleToggleWishlist = (bookId: string) => {
    const exists = wishlistIds.includes(bookId);
    const book = books.find((b) => b.id === bookId);
    if (exists) {
      setWishlistIds((prev) => prev.filter((id) => id !== bookId));
      showToast(book ? `"${book.title}" dihapus dari wishlist.` : 'Dihapus dari wishlist.');
    } else {
      setWishlistIds((prev) => [bookId, ...prev]);
      showToast(book ? `"${book.title}" disimpan ke wishlist.` : 'Disimpan ke wishlist.');
    }
  };

  // Gamification & Reading session
  const handleLogReadingSession = (bookId?: string) => {
    setStreakPoints((p) => p + 30);
    if (!todayLogged) {
      setTodayLogged(true);
      setStreakDays((d) => d + 1);
      setBadges((prev) =>
        prev.map((badge) =>
          badge.id === 'streak-7'
            ? { ...badge, progress: badge.goal, unlocked: true }
            : badge
        )
      );
      showToast('Sesi baca tercatat! +30 Poin Streak & streak harian naik.');
    } else {
      showToast('+15 menit baca & +30 Poin Streak berhasil ditambahkan.');
    }

    setMinutesReadThisMonth((m) => m + 15);

    if (bookId) {
      setBooks((prev) =>
        prev.map((b) => {
          if (b.id !== bookId) return b;
          const nextPct = Math.min(100, (b.progressPercent ?? 10) + 18);
          if (nextPct === 100 && (b.progressPercent ?? 0) < 100) {
            setBooksCompletedThisMonth((c) => c + 1);
          }
          return { ...b, progressPercent: nextPct };
        })
      );
    }
  };

  const handleShareQuote = (text: string, bookTitle: string, author: string) => {
    setSelectedBookId(null);
    setReadingBookId(null);
    setSharedQuote({ text, bookTitle, author });
    setActiveTab('clubs');
  };

  const handleShareQuoteCount = () => {
    setBadges((prev) =>
      prev.map((badge) => {
        if (badge.id !== 'quote-curator') return badge;
        const nextProgress = Math.min(badge.goal, badge.progress + 1);
        return {
          ...badge,
          progress: nextProgress,
          unlocked: nextProgress >= badge.goal,
        };
      })
    );
    showToast('Kutipan disalin dan siap dibagikan.');
  };

  // Mutual Friendship & DM handlers
  const handleSendFriendRequest = (targetId: string) => {
    const target = members.find((m) => m.id === targetId);
    setMembers((prev) =>
      prev.map((m) =>
        m.id === targetId && m.friendStatus === 'none'
          ? { ...m, friendStatus: 'pending_outgoing' }
          : m
      )
    );
    if (target) {
      showToast(`Permintaan pertemanan terkirim ke ${target.name}.`);
    }
  };

  const handleAcceptFriend = (targetId: string) => {
    const target = members.find((m) => m.id === targetId);
    setMembers((prev) =>
      prev.map((m) => (m.id === targetId ? { ...m, friendStatus: 'friend' } : m))
    );
    setChats((prev) => {
      if (prev[targetId] && prev[targetId].length > 0) return prev;
      return {
        ...prev,
        [targetId]: [
          {
            id: `msg-welcome-${Date.now()}`,
            senderId: targetId,
            text: `Halo! Senang bisa berteman di Loka Pustaka. Lagi baca buku apa minggu ini?`,
            timestamp: formatTimeNow(),
          },
        ],
      };
    });
    if (target) {
      showToast(`Kamu dan ${target.name} sekarang berteman! DM terbuka.`);
    }
  };

  const handleDeclineFriend = (targetId: string) => {
    setMembers((prev) =>
      prev.map((m) => (m.id === targetId ? { ...m, friendStatus: 'none' } : m))
    );
    showToast('Permintaan pertemanan ditolak.');
  };

  const handleRemoveFriend = (targetId: string) => {
    const target = members.find((m) => m.id === targetId);
    setMembers((prev) =>
      prev.map((m) => (m.id === targetId ? { ...m, friendStatus: 'none' } : m))
    );
    if (target) {
      showToast(`${target.name} dihapus dari daftar teman.`);
    }
  };

  const handleSendMessage = (targetId: string, text: string, sharedBookId?: string) => {
    const target = members.find((m) => m.id === targetId);
    if (!target || target.friendStatus !== 'friend') {
      showToast('Kirim pesan hanya tersedia untuk teman yang sudah terhubung.');
      return;
    }

    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      senderId: 'me',
      text,
      timestamp: formatTimeNow(),
      sharedBookId,
    };

    setChats((prev) => ({
      ...prev,
      [targetId]: [...(prev[targetId] || []), newMsg],
    }));
  };

  const handleSendShareToDm = (
    friendId: string,
    note: string,
    payload: ShareDmPayload
  ) => {
    const target = members.find((m) => m.id === friendId);
    if (!target || target.friendStatus !== 'friend') return;

    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      senderId: 'me',
      text: note,
      timestamp: formatTimeNow(),
      sharedBookId: payload.type === 'book' ? payload.book.id : undefined,
      sharedQuote: payload.type === 'quote' ? payload.quote : undefined,
      sharedStreak: payload.type === 'streak' ? payload.streak : undefined,
    };

    setChats((prev) => ({
      ...prev,
      [friendId]: [...(prev[friendId] || []), newMsg],
    }));

    if (payload.type === 'quote') {
      setBadges((prev) =>
        prev.map((badge) => {
          if (badge.id !== 'quote-curator') return badge;
          const nextProgress = Math.min(badge.goal, badge.progress + 1);
          return {
            ...badge,
            progress: nextProgress,
            unlocked: nextProgress >= badge.goal,
          };
        })
      );
    }

    setShareDmPayload(null);
    setSelectedBookId(null);
    setSelectedChatMemberId(friendId);
    setActiveTab('messages');
    showToast(`Berhasil dikirim ke DM ${target.name}.`);
  };

  // Community & Club handlers
  const handleToggleJoinClub = (clubId: string) => {
    setClubs((prev) =>
      prev.map((club) => {
        if (club.id !== clubId) return club;
        const joining = !club.joined;
        showToast(
          joining
            ? `Berhasil bergabung ke ${club.name}.`
            : `Kamu keluar dari ${club.name}.`
        );
        return {
          ...club,
          joined: joining,
          membersCount: joining ? club.membersCount + 1 : club.membersCount - 1,
        };
      })
    );
  };

  const handleAddClubPost = (
    clubId: string,
    content: string,
    options?: {
      replyTo?: ClubPost['replyTo'];
      taggedBookId?: string;
      streakShare?: ClubPost['streakShare'];
    }
  ) => {
    const authorName = userName || 'Mahasiswa Tamu';
    setClubs((prev) =>
      prev.map((club) =>
        club.id === clubId
          ? {
              ...club,
              posts: [
                ...club.posts,
                {
                  id: `post-${Date.now()}`,
                  authorId: 'me',
                  author: authorName,
                  campus: userCampus,
                  timeAgo: 'Baru saja',
                  content,
                  replyTo: options?.replyTo,
                  taggedBookId: options?.taggedBookId,
                  streakShare: options?.streakShare,
                },
              ],
            }
          : club
      )
    );
  };

  const handleShareStreakToClub = (clubId: string) => {
    const targetClub = clubs.find((c) => c.id === clubId) || clubs[0];
    if (!targetClub) return;

    handleAddClubPost(
      targetClub.id,
      `Baru saja mencatat progres baca ${streakDays} hari berturut-turut! Semangat menjaga ritme membaca teman-teman.`,
      {
        streakShare: {
          streakDays,
          minutesThisMonth: minutesReadThisMonth,
          booksCompleted: booksCompletedThisMonth,
        },
      }
    );
    setActiveTab('clubs');
    showToast(`Kartu pencapaian streak dibagikan ke ${targetClub.name}.`);
  };

  const handleToggleReviewLike = (reviewId: string) => {
    setReviews((prev) =>
      prev.map((rev) =>
        rev.id === reviewId
          ? {
              ...rev,
              likedByMe: !rev.likedByMe,
              likes: rev.likedByMe ? rev.likes - 1 : rev.likes + 1,
            }
          : rev
      )
    );
  };

  const handleAddReview = (
    bookId: string,
    vibeNote: string,
    comment: string,
    rating: number
  ) => {
    const targetBook = books.find((b) => b.id === bookId) || books[0];
    const newReview: BookReview = {
      id: `rev-${Date.now()}`,
      bookId: targetBook.id,
      bookTitle: targetBook.title,
      reviewer: userName || 'Mahasiswa Tamu',
      campus: userCampus,
      rating,
      vibeNote,
      comment,
      likes: 1,
      likedByMe: true,
      createdAt: 'Baru saja',
    };
    setReviews((prev) => [newReview, ...prev]);
    showToast('Ulasanmu telah diterbitkan untuk pembaca lain.');
  };

  const handleResetDemoData = () => {
    const fresh = getDefaultState();
    setIsDark(fresh.isDark);
    setIsLoggedIn(fresh.isLoggedIn);
    setSavedAccount(fresh.savedAccount);
    setBooks(fresh.books);
    setLoans(fresh.loans);
    setHistory(fresh.history);
    setWishlistIds(fresh.wishlistIds);
    setWaitlistIds(fresh.waitlistIds);
    setMembers(fresh.members);
    setChats(fresh.chats);
    setStreakDays(fresh.streakDays);
    setStreakPoints(fresh.streakPoints);
    setTodayLogged(fresh.todayLogged);
    setMinutesReadThisMonth(fresh.minutesReadThisMonth);
    setBooksCompletedThisMonth(fresh.booksCompletedThisMonth);
    setBadges(fresh.badges);
    setClubs(fresh.clubs);
    setReviews(fresh.reviews);
    setActiveTab('home');
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    showToast('Data simulasi Loka Pustaka dikembalikan ke kondisi awal.');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F5EE] dark:bg-[#141716] text-[#22252A] dark:text-[#F2EFE8]">
      <Navbar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenLogin={() => openAuthModal('login')}
        onOpenOnboarding={() => openAuthModal('register')}
        isLoggedIn={isLoggedIn}
        userName={userName}
        dmBadgeCount={dmBadgeCount}
      />

      <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 pt-6 sm:px-6 lg:px-8 sm:pt-8">
        {activeTab === 'home' && (
          <DiscoverView
            books={books}
            borrowedIds={borrowedIds}
            waitlistIds={waitlistIds}
            isDark={isDark}
            onToggleDark={() => setIsDark((d) => !d)}
            onSelectBook={(book) => setSelectedBookId(book.id)}
            onOpenReader={(book) => setReadingBookId(book.id)}
            onOpenShelf={() => setActiveTab('shelf')}
            preferredGenres={preferredGenres}
            userName={userName}
          />
        )}

        {activeTab === 'shelf' && (
          <MyShelfView
            books={books}
            loans={loans}
            waitlistIds={waitlistIds}
            streakPoints={streakPoints}
            onSelectBook={(book) => setSelectedBookId(book.id)}
            onOpenReader={(book) => setReadingBookId(book.id)}
            onReturnLoan={handleReturnLoan}
            onExtendLoan={handleExtendLoan}
            onToggleWaitlist={handleToggleWaitlist}
            onGoHome={() => setActiveTab('home')}
            isDark={isDark}
            onToggleDark={() => setIsDark((d) => !d)}
            userName={userName}
            userCampus={userCampus}
            dailyGoal={dailyGoal}
          />
        )}

        {activeTab === 'challenges' && (
          <GamificationView
            streakDays={streakDays}
            streakPoints={streakPoints}
            minutesReadThisMonth={minutesReadThisMonth}
            booksCompletedThisMonth={booksCompletedThisMonth}
            monthlyBookGoal={5}
            todayLogged={todayLogged}
            onLogReadingSession={() => handleLogReadingSession()}
            badges={badges}
            members={members}
            clubs={clubs}
            userName={userName}
            userCampus={userCampus}
            onOpenPublicProfile={(member) => setPublicProfileMemberId(member.id)}
            onShareStreakToClub={handleShareStreakToClub}
            onShareStreakToDm={() =>
              setShareDmPayload({
                type: 'streak',
                streak: {
                  userName: userName || 'Mahasiswa Loka Pustaka',
                  streakDays,
                  minutesThisMonth: minutesReadThisMonth,
                  booksCompleted: booksCompletedThisMonth,
                },
              })
            }
          />
        )}

        {activeTab === 'clubs' && (
          <CommunityView
            books={books}
            clubs={clubs}
            reviews={reviews}
            members={members}
            onToggleJoinClub={handleToggleJoinClub}
            onAddClubPost={handleAddClubPost}
            onToggleReviewLike={handleToggleReviewLike}
            onAddReview={handleAddReview}
            initialQuote={sharedQuote}
            onShareQuoteCount={handleShareQuoteCount}
            onShareQuoteToDm={(quote) => setShareDmPayload({ type: 'quote', quote })}
            onOpenPublicProfile={(member) => setPublicProfileMemberId(member.id)}
            onSelectBook={(book) => setSelectedBookId(book.id)}
          />
        )}

        {activeTab === 'messages' && (
          <MessagesFriendsView
            members={members}
            books={books}
            chats={chats}
            selectedMemberId={selectedChatMemberId}
            onSelectMemberId={(id) => setSelectedChatMemberId(id)}
            onSendFriendRequest={handleSendFriendRequest}
            onAcceptFriend={handleAcceptFriend}
            onDeclineFriend={handleDeclineFriend}
            onSendMessage={handleSendMessage}
            onOpenPublicProfile={(member) => setPublicProfileMemberId(member.id)}
            onSelectBook={(book) => setSelectedBookId(book.id)}
            isLoggedIn={isLoggedIn}
            onOpenOnboarding={() => openAuthModal('login')}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileView
            isLoggedIn={isLoggedIn}
            account={activeAccount}
            booksCompleted={booksCompletedThisMonth + history.length}
            minutesRead={minutesReadThisMonth}
            streakDays={streakDays}
            streakPoints={streakPoints}
            badges={badges}
            books={books}
            history={history}
            wishlistIds={wishlistIds}
            members={members}
            onOpenLogin={() => openAuthModal('login')}
            onOpenRegister={() => openAuthModal('register')}
            onUpdateAccount={(updated) => {
              setSavedAccount(updated);
              showToast('Biodata & preferensi anggota berhasil diperbarui.');
            }}
            onLogout={() => {
              setIsLoggedIn(false);
              showToast('Kamu telah keluar dari akun anggota.');
            }}
            onSelectBook={(book) => setSelectedBookId(book.id)}
            onToggleWishlist={handleToggleWishlist}
            onAcceptFriend={handleAcceptFriend}
            onDeclineFriend={handleDeclineFriend}
            onRemoveFriend={handleRemoveFriend}
            onOpenDmWith={(id) => {
              setSelectedChatMemberId(id);
              setActiveTab('messages');
            }}
            onOpenPublicProfile={(member) => setPublicProfileMemberId(member.id)}
            onGoToSearchFriends={() => setActiveTab('messages')}
          />
        )}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-[#E2DCCE] dark:border-[#272D2A] pb-20 md:pb-8 pt-6 mt-auto">
        <div className="mx-auto flex max-w-[1280px] flex-col sm:flex-row items-start sm:items-center justify-between gap-4 px-4 sm:px-6 lg:px-8 text-xs text-[#52565E] dark:text-[#A4ABA8]">
          <p>Loka Pustaka · Ruang Baca & Diskusi Mahasiswa</p>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => setActiveTab('shelf')}
              className="hover:text-[#22252A] dark:hover:text-[#F2EFE8] transition-colors"
            >
              Rak Saya
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('messages')}
              className="hover:text-[#22252A] dark:hover:text-[#F2EFE8] transition-colors"
            >
              Pesan & Teman
            </button>
            {isLoggedIn && userName ? (
              <button
                type="button"
                onClick={() => setActiveTab('profile')}
                className="hover:text-[#22252A] dark:hover:text-[#F2EFE8] transition-colors"
              >
                Profil Saya
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => openAuthModal('login')}
                  className="hover:text-[#22252A] dark:hover:text-[#F2EFE8] transition-colors"
                >
                  Masuk Akun
                </button>
                <button
                  type="button"
                  onClick={() => openAuthModal('register')}
                  className="hover:text-[#22252A] dark:hover:text-[#F2EFE8] transition-colors"
                >
                  Daftar Anggota
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => setIsDark((d) => !d)}
              className="hover:text-[#22252A] dark:hover:text-[#F2EFE8] transition-colors"
            >
              {isDark ? 'Tema Krem Hangat' : 'Tema Malam Teduh'}
            </button>
            <button
              type="button"
              onClick={handleResetDemoData}
              className="hover:text-[#A85933] dark:hover:text-[#E09B76] transition-colors"
            >
              Reset Data Simulasi
            </button>
          </div>
        </div>
      </footer>

      {/* Subtle Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-50 max-w-sm rounded-lg border border-[#1E3F32] bg-[#1E3F32] px-4 py-3 text-xs sm:text-sm font-medium text-[#F8F5EE] shadow-lg"
        >
          {toastMessage}
        </div>
      )}

      {/* Modals & Reader Overlay */}
      <OnboardingModal
        isOpen={onboardingOpen}
        initialMode={authModalMode}
        onClose={() => setOnboardingOpen(false)}
        savedAccount={savedAccount}
        onLoginSuccess={(acc) => {
          setSavedAccount(acc);
          setIsLoggedIn(true);
          setActiveTab('profile');
          showToast(`Selamat datang kembali, ${acc.name}!`);
        }}
        onRegisterComplete={(newAcc) => {
          setSavedAccount(newAcc);
          setIsLoggedIn(true);
          setActiveTab('profile');
          showToast(`Selamat datang, ${newAcc.name}! Kartu Anggota & Biodatamu aktif.`);
        }}
      />

      <BookDetailModal
        book={selectedBook}
        activeEbookLoan={
          selectedBook
            ? loans.find((l) => l.bookId === selectedBook.id && l.type === 'ebook') || null
            : null
        }
        activePhysicalLoan={
          selectedBook
            ? loans.find((l) => l.bookId === selectedBook.id && l.type === 'physical') || null
            : null
        }
        isWaitlisted={selectedBook ? waitlistIds.includes(selectedBook.id) : false}
        isWishlisted={selectedBook ? wishlistIds.includes(selectedBook.id) : false}
        onClose={() => setSelectedBookId(null)}
        onBorrowEbook={handleBorrowEbook}
        onBookPhysical={handleBookPhysical}
        onReturnLoan={handleReturnLoan}
        onToggleWaitlist={handleToggleWaitlist}
        onToggleWishlist={handleToggleWishlist}
        onOpenReader={(book) => {
          setSelectedBookId(null);
          setReadingBookId(book.id);
        }}
        onShareQuote={handleShareQuote}
        onShareBookToDm={(book) => setShareDmPayload({ type: 'book', book })}
        onShareQuoteToDm={(quote) => setShareDmPayload({ type: 'quote', quote })}
        onOpenLoanQr={(loan) => {
          setSelectedBookId(null);
          setQuickQrLoanId(loan.id);
        }}
      />

      <ReaderOverlay
        book={readingBook}
        onClose={() => setReadingBookId(null)}
        onFinishChapter={(bookId) => handleLogReadingSession(bookId)}
        onShareQuote={handleShareQuote}
      />

      <PublicProfileModal
        member={publicProfileMember}
        books={books}
        onClose={() => setPublicProfileMemberId(null)}
        onSendFriendRequest={handleSendFriendRequest}
        onAcceptFriend={handleAcceptFriend}
        onDeclineFriend={handleDeclineFriend}
        onOpenDm={(targetId) => {
          setSelectedChatMemberId(targetId);
          setActiveTab('messages');
        }}
        onSelectBook={(book) => setSelectedBookId(book.id)}
      />

      <ShareToDmModal
        payload={shareDmPayload}
        members={members}
        onClose={() => setShareDmPayload(null)}
        onSendToFriend={handleSendShareToDm}
        onGoToMessages={() => setActiveTab('messages')}
      />

      {/* Quick Loan QR Modal when opened from BookDetailModal */}
      {quickQrLoan && quickQrBook && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Kode QR Peminjaman Buku"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#22252A]/65 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-xl border border-[#E2DCCE] dark:border-[#272D2A] bg-[#F8F5EE] dark:bg-[#141716] p-6 shadow-2xl space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#1E3F32] dark:text-[#68B894]">
                  Bukti Transaksi Peminjaman Loka Pustaka
                </p>
                <h3 className="mt-0.5 font-display text-lg font-bold text-[#22252A] dark:text-[#F2EFE8]">
                  {quickQrBook.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setQuickQrLoanId(null)}
                aria-label="Tutup QR pinjam"
                className="rounded-lg p-1.5 text-[#52565E] hover:bg-[#EFEAE0] dark:hover:bg-[#1B201E]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex justify-center py-2">
              <QrCodeSvg value={quickQrLoan.qrPayload} size={196} />
            </div>

            <div className="rounded-xl border border-[#E2DCCE] dark:border-[#272D2A] bg-[#EFEAE0] dark:bg-[#1B201E] p-4 space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#52565E] dark:text-[#A4ABA8]">ID Transaksi</span>
                <span className="font-mono font-semibold tabular-nums text-[#22252A] dark:text-[#F2EFE8]">
                  {quickQrLoan.id}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#52565E] dark:text-[#A4ABA8]">Jenis</span>
                <span className="font-semibold text-[#22252A] dark:text-[#F2EFE8]">
                  {quickQrLoan.type === 'ebook' ? 'Lisensi E-Book' : 'Buku Fisik Perpus Pusat'}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#52565E] dark:text-[#A4ABA8]">Status</span>
                <span className="font-semibold text-[#1E3F32] dark:text-[#68B894]">
                  {quickQrLoan.status}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#52565E] dark:text-[#A4ABA8]">Batas Waktu</span>
                <span className="font-mono font-semibold tabular-nums text-[#A85933] dark:text-[#E09B76]">
                  {quickQrLoan.dueDate}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
