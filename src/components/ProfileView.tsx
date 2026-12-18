import { useState } from 'react';
import {
  Maximize2,
  X,
  LogOut,
  LogIn,
  Award,
  BookOpen,
  Heart,
  Users,
  MessageSquare,
  Check,
  UserX,
  History,
  Trash2,
  Pencil,
  Mail,
  Phone,
  IdCard,
  GraduationCap,
  MapPin,
  Calendar,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import type {
  Book,
  BadgeItem,
  HistoryRecord,
  MemberProfile,
  UserAccount,
} from '../data/libraryData';
import { QrCodeSvg } from './QrCodeSvg';
import { BookCover } from './BookCover';

interface ProfileViewProps {
  isLoggedIn: boolean;
  account: UserAccount | null;
  booksCompleted: number;
  minutesRead: number;
  streakDays: number;
  streakPoints: number;
  badges: BadgeItem[];
  books: Book[];
  history: HistoryRecord[];
  wishlistIds: string[];
  members: MemberProfile[];
  onOpenLogin: () => void;
  onOpenRegister: () => void;
  onUpdateAccount: (updated: UserAccount) => void;
  onLogout: () => void;
  onSelectBook: (book: Book) => void;
  onToggleWishlist: (bookId: string) => void;
  onAcceptFriend: (memberId: string) => void;
  onDeclineFriend: (memberId: string) => void;
  onRemoveFriend: (memberId: string) => void;
  onOpenDmWith: (memberId: string) => void;
  onOpenPublicProfile: (member: MemberProfile) => void;
  onGoToSearchFriends: () => void;
}

type ProfileTab = 'history' | 'wishlist' | 'friends';

const GENRE_OPTIONS = [
  'Fiksi & Sastra',
  'Psikologi',
  'Riset & Skripsi',
  'Teknologi & Desain',
  'Sci-Fi',
  'Filosofi & Esai',
];

export function ProfileView({
  isLoggedIn,
  account,
  booksCompleted,
  minutesRead,
  streakDays,
  streakPoints,
  badges,
  books,
  history,
  wishlistIds,
  members,
  onOpenLogin,
  onOpenRegister,
  onUpdateAccount,
  onLogout,
  onSelectBook,
  onToggleWishlist,
  onAcceptFriend,
  onDeclineFriend,
  onRemoveFriend,
  onOpenDmWith,
  onOpenPublicProfile,
  onGoToSearchFriends,
}: ProfileViewProps) {
  const [subTab, setSubTab] = useState<ProfileTab>('history');
  const [qrZoomOpen, setQrZoomOpen] = useState(false);
  const [isEditingBio, setIsEditingBio] = useState(false);

  // Edit biodata form state
  const [editName, setEditName] = useState(account?.name || '');
  const [editEmail, setEditEmail] = useState(account?.email || '');
  const [editPhone, setEditPhone] = useState(account?.phone || '');
  const [editNim, setEditNim] = useState(account?.nim || '');
  const [editCampus, setEditCampus] = useState(account?.campus || '');
  const [editMajor, setEditMajor] = useState(account?.major || '');
  const [editCity, setEditCity] = useState(account?.city || '');
  const [editBio, setEditBio] = useState(account?.bio || '');
  const [editDailyGoal, setEditDailyGoal] = useState(account?.dailyGoal || 15);
  const [editGenres, setEditGenres] = useState<string[]>(account?.genres || []);

  const friends = members.filter((m) => m.friendStatus === 'friend');
  const incomingRequests = members.filter((m) => m.friendStatus === 'pending_incoming');
  const wishlistBooks = books.filter((b) => wishlistIds.includes(b.id));
  const unlockedBadges = badges.filter((b) => b.unlocked);

  const openEditModal = () => {
    if (!account) return;
    setEditName(account.name);
    setEditEmail(account.email);
    setEditPhone(account.phone);
    setEditNim(account.nim);
    setEditCampus(account.campus);
    setEditMajor(account.major);
    setEditCity(account.city);
    setEditBio(account.bio);
    setEditDailyGoal(account.dailyGoal);
    setEditGenres(account.genres);
    setIsEditingBio(true);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!account) return;
    onUpdateAccount({
      ...account,
      name: editName.trim() || account.name,
      email: editEmail.trim() || account.email,
      phone: editPhone.trim() || account.phone,
      nim: editNim.trim() || account.nim,
      campus: editCampus.trim() || account.campus,
      major: editMajor.trim() || account.major,
      city: editCity.trim() || account.city,
      bio: editBio.trim() || account.bio,
      dailyGoal: Number(editDailyGoal) || 15,
      genres: editGenres.length > 0 ? editGenres : account.genres,
    });
    setIsEditingBio(false);
  };

  const toggleEditGenre = (genre: string) => {
    setEditGenres((prev) =>
      prev.includes(genre) ? prev.filter((g) => g !== genre) : [...prev, genre]
    );
  };

  if (!isLoggedIn || !account) {
    return (
      <div className="mx-auto max-w-xl py-16 text-center space-y-5">
        <div className="rounded-xl border border-[#E2DCCE] dark:border-[#272D2A] bg-[#EFEAE0] dark:bg-[#1B201E] p-8 space-y-5">
          <div className="space-y-2">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#22252A] dark:text-[#F2EFE8]">
              Kamu belum masuk ke akun anggota
            </h1>
            <p className="text-sm text-[#52565E] dark:text-[#A4ABA8]">
              Masuk dengan akun Loka Pustaka atau daftar anggota baru untuk melihat Kartu Anggota Digital, biodata lengkap, riwayat peminjaman, wishlist, dan daftar teman.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onOpenLogin}
              className="inline-flex items-center gap-2 rounded-lg bg-[#C87D55] hover:bg-[#B86D45] px-5 py-2.5 text-sm font-semibold text-[#1E2024] transition-colors"
            >
              <LogIn className="h-4 w-4" />
              <span>Masuk Akun</span>
            </button>
            <button
              type="button"
              onClick={onOpenRegister}
              className="inline-flex items-center gap-2 rounded-lg bg-[#1E3F32] dark:bg-[#68B894] px-5 py-2.5 text-sm font-semibold text-[#F8F5EE] dark:text-[#141716] hover:bg-[#163026] transition-colors"
            >
              <UserPlus className="h-4 w-4" />
              <span>Daftar Anggota Baru</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-10 pb-16">
      {/* Header & Account Action */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E2DCCE] dark:border-[#272D2A] pb-6">
        <div className="space-y-1">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E3F32] dark:text-[#68B894]">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>
              {account.membershipTier} · {account.memberId}
            </span>
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#22252A] dark:text-[#F2EFE8]">
            Profil & Biodata Anggota
          </h1>
          <p className="text-sm text-[#52565E] dark:text-[#A4ABA8]">
            Identitas keanggotaan kampus, kartu QR perpustakaan, statistik membaca, dan riwayat pinjaman.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={openEditModal}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCD4C4] dark:border-[#2C3330] bg-[#EFEAE0] dark:bg-[#1B201E] px-3.5 py-2 text-xs sm:text-sm font-medium text-[#22252A] dark:text-[#F2EFE8] hover:bg-[#E5DFD2] dark:hover:bg-[#232927] transition-colors whitespace-nowrap"
          >
            <Pencil className="h-3.5 w-3.5" />
            <span>Edit Biodata & Minat</span>
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#A85933]/40 px-3.5 py-2 text-xs sm:text-sm font-medium text-[#A85933] dark:text-[#E09B76] hover:bg-[#C87D55]/10 transition-colors whitespace-nowrap"
          >
            <LogOut className="h-4 w-4" />
            <span>Keluar (Logout)</span>
          </button>
        </div>
      </section>

      {/* Top Grid: Permanent Digital Member Card + Reading Stats */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Permanent Digital Member Card */}
        <div className="lg:col-span-6 flex flex-col justify-between rounded-xl border border-[#1E3F32] bg-[#1E3F32] p-6 sm:p-7 text-[#F8F5EE]">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1 min-w-0">
              <p className="font-display text-xs font-semibold tracking-wide opacity-80">
                Kartu Anggota Digital · Loka Pustaka
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold truncate">
                {account.name}
              </h2>
              <p className="text-xs sm:text-sm opacity-90 truncate">
                NIM <span className="font-mono tabular-nums">{account.nim}</span> · {account.campus}
              </p>
              <p className="text-xs opacity-80 truncate">{account.email}</p>
            </div>
            <span className="font-mono text-xs tabular-nums opacity-85 shrink-0">
              {account.memberId}
            </span>
          </div>

          <div className="mt-6 flex flex-col sm:flex-row sm:items-end justify-between gap-5 border-t border-white/15 pt-5">
            <div className="space-y-2 text-xs opacity-90">
              <p>
                <span className="opacity-70">Program Studi:</span> {account.major}
              </p>
              <p>
                <span className="opacity-70">Minat baca:</span> {account.genres.join(' · ')}
              </p>
              <p>
                <span className="opacity-70">Target harian:</span> {account.dailyGoal} mnt/hari ·{' '}
                <span className="font-mono tabular-nums">{streakPoints}</span> Poin Streak
              </p>
              <button
                type="button"
                onClick={() => setQrZoomOpen(true)}
                className="mt-1 inline-flex items-center gap-1.5 rounded-lg bg-[#C87D55] hover:bg-[#B86D45] px-3.5 py-2 text-xs font-semibold text-[#1E2024] transition-colors"
              >
                <Maximize2 className="h-3.5 w-3.5" />
                <span>Perbesar Kode QR Anggota</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setQrZoomOpen(true)}
              aria-label="Perbesar kode QR anggota"
              className="self-start sm:self-end shrink-0 transition-transform hover:scale-[1.03]"
            >
              <QrCodeSvg
                value={`LOKA-MEMBER:${account.memberId}:${account.nim}:${account.name}`}
                size={104}
              />
            </button>
          </div>
        </div>

        {/* Reading Stats & Badges Summary */}
        <div className="lg:col-span-6 flex flex-col justify-between rounded-xl border border-[#E2DCCE] dark:border-[#272D2A] bg-[#EFEAE0] dark:bg-[#1B201E] p-6 space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <p className="text-xs text-[#52565E] dark:text-[#A4ABA8]">Buku Selesai</p>
              <p className="mt-1 font-display text-2xl font-bold tabular-nums text-[#22252A] dark:text-[#F2EFE8]">
                {booksCompleted}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#52565E] dark:text-[#A4ABA8]">Menit Baca</p>
              <p className="mt-1 font-display text-2xl font-bold tabular-nums text-[#22252A] dark:text-[#F2EFE8]">
                {minutesRead}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#52565E] dark:text-[#A4ABA8]">Teman Aktif</p>
              <p className="mt-1 font-display text-2xl font-bold tabular-nums text-[#1E3F32] dark:text-[#68B894]">
                {friends.length}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#52565E] dark:text-[#A4ABA8]">Streak</p>
              <p className="mt-1 font-display text-2xl font-bold tabular-nums text-[#A85933] dark:text-[#E09B76]">
                {streakDays} hr
              </p>
            </div>
          </div>

          <div className="border-t border-[#DFD8C8] dark:border-[#272D2A] pt-4 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-[#22252A] dark:text-[#F2EFE8]">
                Lencana Terbuka ({unlockedBadges.length}/{badges.length})
              </p>
              <span className="font-mono text-xs tabular-nums text-[#1E3F32] dark:text-[#68B894]">
                {streakPoints} Poin Streak
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {badges.slice(0, 4).map((b) => (
                <div
                  key={b.id}
                  className={`flex items-center gap-2.5 rounded-lg border px-3 py-2 text-xs ${
                    b.unlocked
                      ? 'border-[#1E3F32]/30 dark:border-[#68B894]/30 bg-[#F8F5EE] dark:bg-[#141716] text-[#22252A] dark:text-[#F2EFE8]'
                      : 'border-[#E2DCCE] dark:border-[#272D2A] opacity-60 text-[#52565E] dark:text-[#A4ABA8]'
                  }`}
                >
                  <Award className="h-4 w-4 shrink-0 text-[#1E3F32] dark:text-[#68B894]" />
                  <span className="truncate font-medium">{b.title}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Detailed Member Biodata Card */}
      <section
        aria-label="Biodata lengkap anggota"
        className="rounded-xl border border-[#E2DCCE] dark:border-[#272D2A] bg-[#EFEAE0] dark:bg-[#1B201E] p-6 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DFD8C8] dark:border-[#272D2A] pb-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[#22252A] dark:text-[#F2EFE8]">
              Biodata & Informasi Kontak Anggota
            </h2>
            <p className="text-xs text-[#52565E] dark:text-[#A4ABA8]">
              Data digunakan untuk verifikasi peminjaman buku fisik di Perpus Pusat serta identifikasi lintas kampus.
            </p>
          </div>
          <button
            type="button"
            onClick={openEditModal}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#1E3F32]/35 dark:border-[#68B894]/35 px-3 py-1.5 text-xs font-semibold text-[#1E3F32] dark:text-[#68B894] hover:bg-[#1E3F32]/10 transition-colors"
          >
            <Pencil className="h-3.5 w-3.5" />
            <span>Ubah Biodata</span>
          </button>
        </div>

        <p className="text-sm leading-relaxed text-[#22252A]/90 dark:text-[#F2EFE8]/90">
          “{account.bio}”
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-1">
          <div className="rounded-lg border border-[#E2DCCE] dark:border-[#272D2A] bg-[#F8F5EE] dark:bg-[#141716] p-3.5 space-y-1">
            <p className="inline-flex items-center gap-1.5 text-[11px] text-[#52565E] dark:text-[#A4ABA8]">
              <Mail className="h-3.5 w-3.5" />
              <span>Email Kampus / Aktif</span>
            </p>
            <p className="text-sm font-medium text-[#22252A] dark:text-[#F2EFE8] break-all">
              {account.email}
            </p>
          </div>

          <div className="rounded-lg border border-[#E2DCCE] dark:border-[#272D2A] bg-[#F8F5EE] dark:bg-[#141716] p-3.5 space-y-1">
            <p className="inline-flex items-center gap-1.5 text-[11px] text-[#52565E] dark:text-[#A4ABA8]">
              <Phone className="h-3.5 w-3.5" />
              <span>Nomor HP / WhatsApp</span>
            </p>
            <p className="font-mono text-sm font-medium tabular-nums text-[#22252A] dark:text-[#F2EFE8]">
              {account.phone}
            </p>
          </div>

          <div className="rounded-lg border border-[#E2DCCE] dark:border-[#272D2A] bg-[#F8F5EE] dark:bg-[#141716] p-3.5 space-y-1">
            <p className="inline-flex items-center gap-1.5 text-[11px] text-[#52565E] dark:text-[#A4ABA8]">
              <IdCard className="h-3.5 w-3.5" />
              <span>NIM / Nomor Induk</span>
            </p>
            <p className="font-mono text-sm font-medium tabular-nums text-[#22252A] dark:text-[#F2EFE8]">
              {account.nim}
            </p>
          </div>

          <div className="rounded-lg border border-[#E2DCCE] dark:border-[#272D2A] bg-[#F8F5EE] dark:bg-[#141716] p-3.5 space-y-1">
            <p className="inline-flex items-center gap-1.5 text-[11px] text-[#52565E] dark:text-[#A4ABA8]">
              <GraduationCap className="h-3.5 w-3.5" />
              <span>Kampus & Program Studi</span>
            </p>
            <p className="text-sm font-medium text-[#22252A] dark:text-[#F2EFE8]">
              {account.campus} · {account.major}
            </p>
          </div>

          <div className="rounded-lg border border-[#E2DCCE] dark:border-[#272D2A] bg-[#F8F5EE] dark:bg-[#141716] p-3.5 space-y-1">
            <p className="inline-flex items-center gap-1.5 text-[11px] text-[#52565E] dark:text-[#A4ABA8]">
              <MapPin className="h-3.5 w-3.5" />
              <span>Kota Domisili</span>
            </p>
            <p className="text-sm font-medium text-[#22252A] dark:text-[#F2EFE8]">
              {account.city}
            </p>
          </div>

          <div className="rounded-lg border border-[#E2DCCE] dark:border-[#272D2A] bg-[#F8F5EE] dark:bg-[#141716] p-3.5 space-y-1">
            <p className="inline-flex items-center gap-1.5 text-[11px] text-[#52565E] dark:text-[#A4ABA8]">
              <Calendar className="h-3.5 w-3.5" />
              <span>Terdaftar Sejak</span>
            </p>
            <p className="text-sm font-medium text-[#22252A] dark:text-[#F2EFE8]">
              {account.joinedAt}
            </p>
          </div>
        </div>
      </section>

      {/* Profile Sub-Navigation Tabs */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-center gap-2 border-b border-[#E2DCCE] dark:border-[#272D2A] pb-3">
          <button
            type="button"
            onClick={() => setSubTab('history')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
              subTab === 'history'
                ? 'bg-[#1E3F32] dark:bg-[#68B894] text-[#F8F5EE] dark:text-[#141716]'
                : 'bg-[#EFEAE0] dark:bg-[#1B201E] text-[#52565E] dark:text-[#A4ABA8] hover:text-[#22252A] dark:hover:text-[#F2EFE8]'
            }`}
          >
            <History className="h-4 w-4" />
            <span>Riwayat Peminjaman ({history.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('wishlist')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
              subTab === 'wishlist'
                ? 'bg-[#1E3F32] dark:bg-[#68B894] text-[#F8F5EE] dark:text-[#141716]'
                : 'bg-[#EFEAE0] dark:bg-[#1B201E] text-[#52565E] dark:text-[#A4ABA8] hover:text-[#22252A] dark:hover:text-[#F2EFE8]'
            }`}
          >
            <Heart className="h-4 w-4" />
            <span>Wishlist Buku ({wishlistBooks.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('friends')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
              subTab === 'friends'
                ? 'bg-[#1E3F32] dark:bg-[#68B894] text-[#F8F5EE] dark:text-[#141716]'
                : 'bg-[#EFEAE0] dark:bg-[#1B201E] text-[#52565E] dark:text-[#A4ABA8] hover:text-[#22252A] dark:hover:text-[#F2EFE8]'
            }`}
          >
            <Users className="h-4 w-4" />
            <span>
              Teman & Permintaan ({friends.length}
              {incomingRequests.length > 0 ? ` · +${incomingRequests.length} baru` : ''})
            </span>
          </button>
        </div>

        {/* Tab 1: Riwayat Peminjaman */}
        {subTab === 'history' && (
          <div className="space-y-3">
            {history.length === 0 ? (
              <div className="rounded-xl border border-[#E2DCCE] dark:border-[#272D2A] bg-[#EFEAE0] dark:bg-[#1B201E] p-8 text-center text-sm text-[#52565E] dark:text-[#A4ABA8]">
                Belum ada riwayat buku yang sudah dikembalikan.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {history.map((item) => {
                  const book = books.find((b) => b.id === item.bookId);
                  if (!book) return null;
                  return (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-4 rounded-xl border border-[#E2DCCE] dark:border-[#272D2A] bg-[#EFEAE0] dark:bg-[#1B201E] p-4"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-14 shrink-0">
                          <BookCover book={book} className="aspect-[3/4] w-full" />
                        </div>
                        <div className="min-w-0 space-y-0.5">
                          <p className="text-[11px] font-mono tabular-nums text-[#52565E] dark:text-[#A4ABA8]">
                            {item.id} · {item.type === 'ebook' ? 'E-Book' : 'Buku Fisik'}
                          </p>
                          <h3 className="font-display text-base font-semibold text-[#22252A] dark:text-[#F2EFE8] truncate">
                            {book.title}
                          </h3>
                          <p className="text-xs text-[#52565E] dark:text-[#A4ABA8]">
                            Dipinjam {item.borrowedAt} · Kembali {item.returnedAt}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelectBook(book)}
                        className="rounded-lg border border-[#DCD4C4] dark:border-[#2C3330] px-3 py-1.5 text-xs font-medium text-[#22252A] dark:text-[#F2EFE8] hover:bg-[#E5DFD2] dark:hover:bg-[#232927] whitespace-nowrap shrink-0"
                      >
                        Pinjam Lagi
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Wishlist Buku */}
        {subTab === 'wishlist' && (
          <div className="space-y-3">
            {wishlistBooks.length === 0 ? (
              <div className="rounded-xl border border-[#E2DCCE] dark:border-[#272D2A] bg-[#EFEAE0] dark:bg-[#1B201E] p-8 text-center text-sm text-[#52565E] dark:text-[#A4ABA8]">
                Wishlist bukumu masih kosong. Buka detail buku mana saja untuk menyimpannya ke wishlist.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {wishlistBooks.map((book) => (
                  <div
                    key={book.id}
                    className="flex items-center justify-between gap-4 rounded-xl border border-[#E2DCCE] dark:border-[#272D2A] bg-[#EFEAE0] dark:bg-[#1B201E] p-4"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-14 shrink-0">
                        <BookCover book={book} className="aspect-[3/4] w-full" />
                      </div>
                      <div className="min-w-0 space-y-0.5">
                        <p className="text-xs text-[#1E3F32] dark:text-[#68B894] font-medium truncate">
                          {book.category} · {book.vibe}
                        </p>
                        <h3 className="font-display text-base font-semibold text-[#22252A] dark:text-[#F2EFE8] truncate">
                          {book.title}
                        </h3>
                        <p className="text-xs text-[#52565E] dark:text-[#A4ABA8] truncate">
                          {book.author}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onSelectBook(book)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#C87D55] hover:bg-[#B86D45] px-3 py-1.5 text-xs font-semibold text-[#1E2024]"
                      >
                        <BookOpen className="h-3.5 w-3.5" />
                        <span>Detail</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleWishlist(book.id)}
                        aria-label={`Hapus ${book.title} dari wishlist`}
                        className="rounded-lg border border-[#DCD4C4] dark:border-[#2C3330] p-1.5 text-[#52565E] dark:text-[#A4ABA8] hover:text-[#A85933]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Daftar Teman & Permintaan Pertemanan */}
        {subTab === 'friends' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Incoming Mutual Friend Requests */}
            <div className="lg:col-span-5 space-y-3">
              <h3 className="font-display text-lg font-semibold text-[#22252A] dark:text-[#F2EFE8]">
                Permintaan Pertemanan Masuk ({incomingRequests.length})
              </h3>
              {incomingRequests.length === 0 ? (
                <div className="rounded-xl border border-[#E2DCCE] dark:border-[#272D2A] bg-[#EFEAE0] dark:bg-[#1B201E] p-5 text-xs text-[#52565E] dark:text-[#A4ABA8]">
                  Tidak ada permintaan pertemanan tertunda saat ini.
                </div>
              ) : (
                incomingRequests.map((req) => (
                  <div
                    key={req.id}
                    className="rounded-xl border border-[#E2DCCE] dark:border-[#272D2A] bg-[#EFEAE0] dark:bg-[#1B201E] p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <button
                          type="button"
                          onClick={() => onOpenPublicProfile(req)}
                          className="font-display text-base font-semibold text-[#22252A] dark:text-[#F2EFE8] hover:text-[#1E3F32] dark:hover:text-[#68B894] hover:underline text-left"
                        >
                          {req.name}
                        </button>
                        <p className="text-xs text-[#52565E] dark:text-[#A4ABA8]">
                          {req.campus} · {req.major}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onAcceptFriend(req.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E3F32] dark:bg-[#68B894] px-3.5 py-1.5 text-xs font-semibold text-[#F8F5EE] dark:text-[#141716] hover:bg-[#163026]"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>Terima</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeclineFriend(req.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCD4C4] dark:border-[#2C3330] px-3.5 py-1.5 text-xs font-medium text-[#52565E] dark:text-[#A4ABA8] hover:text-[#22252A] dark:hover:text-[#F2EFE8]"
                      >
                        <UserX className="h-3.5 w-3.5" />
                        <span>Tolak</span>
                      </button>
                    </div>
                  </div>
                ))
              )}

              <button
                type="button"
                onClick={onGoToSearchFriends}
                className="w-full rounded-lg border border-[#1E3F32]/35 dark:border-[#68B894]/35 px-4 py-2.5 text-xs font-semibold text-[#1E3F32] dark:text-[#68B894] hover:bg-[#1E3F32]/10 transition-colors"
              >
                Cari Mahasiswa Lainnya →
              </button>
            </div>

            {/* Mutual Friends List */}
            <div className="lg:col-span-7 space-y-3">
              <h3 className="font-display text-lg font-semibold text-[#22252A] dark:text-[#F2EFE8]">
                Daftar Teman Terhubung ({friends.length})
              </h3>
              {friends.length === 0 ? (
                <div className="rounded-xl border border-[#E2DCCE] dark:border-[#272D2A] bg-[#EFEAE0] dark:bg-[#1B201E] p-6 text-sm text-[#52565E] dark:text-[#A4ABA8]">
                  Kamu belum memiliki teman terhubung. Terima permintaan masuk atau cari teman di halaman Pesan & Teman.
                </div>
              ) : (
                <div className="space-y-3">
                  {friends.map((friend) => (
                    <div
                      key={friend.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2DCCE] dark:border-[#272D2A] bg-[#EFEAE0] dark:bg-[#1B201E] p-4"
                    >
                      <button
                        type="button"
                        onClick={() => onOpenPublicProfile(friend)}
                        className="text-left min-w-0"
                      >
                        <p className="font-display text-base font-semibold text-[#22252A] dark:text-[#F2EFE8] hover:underline">
                          {friend.name}
                        </p>
                        <p className="text-xs text-[#52565E] dark:text-[#A4ABA8]">
                          {friend.campus} · Streak {friend.streakDays} hari
                        </p>
                      </button>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => onOpenDmWith(friend.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#C87D55] hover:bg-[#B86D45] px-3.5 py-1.5 text-xs font-semibold text-[#1E2024]"
                        >
                          <MessageSquare className="h-3.5 w-3.5" />
                          <span>Kirim Pesan</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemoveFriend(friend.id)}
                          className="rounded-lg border border-[#DCD4C4] dark:border-[#2C3330] px-2.5 py-1.5 text-xs text-[#52565E] dark:text-[#A4ABA8] hover:text-[#A85933]"
                        >
                          Hapus
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Edit Biodata Modal */}
      {isEditingBio && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Edit Biodata Anggota"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#22252A]/65 p-4 backdrop-blur-xs"
        >
          <form
            onSubmit={handleSaveEdit}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-[#E2DCCE] dark:border-[#272D2A] bg-[#F8F5EE] dark:bg-[#141716] p-6 sm:p-7 shadow-2xl space-y-5"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#E2DCCE] dark:border-[#272D2A] pb-3">
              <div>
                <p className="text-xs font-semibold text-[#1E3F32] dark:text-[#68B894]">
                  Perbarui Data Keanggotaan · {account.memberId}
                </p>
                <h2 className="mt-0.5 font-display text-xl font-bold text-[#22252A] dark:text-[#F2EFE8]">
                  Edit Biodata & Preferensi Baca
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsEditingBio(false)}
                aria-label="Tutup edit biodata"
                className="rounded-lg p-1.5 text-[#52565E] hover:bg-[#EFEAE0] dark:hover:bg-[#1B201E]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="space-y-1">
                <label htmlFor="edit-name" className="block text-xs font-medium text-[#22252A] dark:text-[#F2EFE8]">
                  Nama Lengkap
                </label>
                <input
                  id="edit-name"
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full rounded-lg border border-[#DCD4C4] dark:border-[#2C3330] bg-[#EFEAE0] dark:bg-[#1B201E] px-3 py-2 text-sm text-[#22252A] dark:text-[#F2EFE8]"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="edit-nim" className="block text-xs font-medium text-[#22252A] dark:text-[#F2EFE8]">
                  NIM / Nomor Induk
                </label>
                <input
                  id="edit-nim"
                  type="text"
                  value={editNim}
                  onChange={(e) => setEditNim(e.target.value)}
                  className="w-full rounded-lg border border-[#DCD4C4] dark:border-[#2C3330] bg-[#EFEAE0] dark:bg-[#1B201E] px-3 py-2 font-mono text-sm text-[#22252A] dark:text-[#F2EFE8]"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="edit-email" className="block text-xs font-medium text-[#22252A] dark:text-[#F2EFE8]">
                  Email Kampus / Aktif
                </label>
                <input
                  id="edit-email"
                  type="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="w-full rounded-lg border border-[#DCD4C4] dark:border-[#2C3330] bg-[#EFEAE0] dark:bg-[#1B201E] px-3 py-2 text-sm text-[#22252A] dark:text-[#F2EFE8]"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="edit-phone" className="block text-xs font-medium text-[#22252A] dark:text-[#F2EFE8]">
                  Nomor HP / WhatsApp
                </label>
                <input
                  id="edit-phone"
                  type="tel"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  className="w-full rounded-lg border border-[#DCD4C4] dark:border-[#2C3330] bg-[#EFEAE0] dark:bg-[#1B201E] px-3 py-2 font-mono text-sm text-[#22252A] dark:text-[#F2EFE8]"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="edit-campus" className="block text-xs font-medium text-[#22252A] dark:text-[#F2EFE8]">
                  Asal Kampus
                </label>
                <input
                  id="edit-campus"
                  type="text"
                  value={editCampus}
                  onChange={(e) => setEditCampus(e.target.value)}
                  className="w-full rounded-lg border border-[#DCD4C4] dark:border-[#2C3330] bg-[#EFEAE0] dark:bg-[#1B201E] px-3 py-2 text-sm text-[#22252A] dark:text-[#F2EFE8]"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="edit-major" className="block text-xs font-medium text-[#22252A] dark:text-[#F2EFE8]">
                  Fakultas / Jurusan & Semester
                </label>
                <input
                  id="edit-major"
                  type="text"
                  value={editMajor}
                  onChange={(e) => setEditMajor(e.target.value)}
                  className="w-full rounded-lg border border-[#DCD4C4] dark:border-[#2C3330] bg-[#EFEAE0] dark:bg-[#1B201E] px-3 py-2 text-sm text-[#22252A] dark:text-[#F2EFE8]"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="edit-city" className="block text-xs font-medium text-[#22252A] dark:text-[#F2EFE8]">
                  Kota / Domisili
                </label>
                <input
                  id="edit-city"
                  type="text"
                  value={editCity}
                  onChange={(e) => setEditCity(e.target.value)}
                  className="w-full rounded-lg border border-[#DCD4C4] dark:border-[#2C3330] bg-[#EFEAE0] dark:bg-[#1B201E] px-3 py-2 text-sm text-[#22252A] dark:text-[#F2EFE8]"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="edit-goal" className="block text-xs font-medium text-[#22252A] dark:text-[#F2EFE8]">
                  Target Harian (menit/hari)
                </label>
                <select
                  id="edit-goal"
                  value={editDailyGoal}
                  onChange={(e) => setEditDailyGoal(Number(e.target.value))}
                  className="w-full rounded-lg border border-[#DCD4C4] dark:border-[#2C3330] bg-[#EFEAE0] dark:bg-[#1B201E] px-3 py-2 text-sm text-[#22252A] dark:text-[#F2EFE8]"
                >
                  <option value={10}>10 menit / hari</option>
                  <option value={15}>15 menit / hari</option>
                  <option value={25}>25 menit / hari</option>
                  <option value={45}>45 menit / hari</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label htmlFor="edit-bio" className="block text-xs font-medium text-[#22252A] dark:text-[#F2EFE8]">
                Bio Singkat Pembaca
              </label>
              <textarea
                id="edit-bio"
                rows={2}
                value={editBio}
                onChange={(e) => setEditBio(e.target.value)}
                className="w-full rounded-lg border border-[#DCD4C4] dark:border-[#2C3330] bg-[#EFEAE0] dark:bg-[#1B201E] p-3 text-sm text-[#22252A] dark:text-[#F2EFE8]"
              />
            </div>

            <div className="space-y-2">
              <span className="block text-xs font-medium text-[#22252A] dark:text-[#F2EFE8]">
                Minat Bacaan
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {GENRE_OPTIONS.map((genre) => {
                  const active = editGenres.includes(genre);
                  return (
                    <button
                      key={genre}
                      type="button"
                      onClick={() => toggleEditGenre(genre)}
                      className={`flex items-center justify-between rounded-lg border px-3 py-2 text-xs font-medium ${
                        active
                          ? 'border-[#1E3F32] dark:border-[#68B894] bg-[#1E3F32]/10 dark:bg-[#68B894]/15 text-[#1E3F32] dark:text-[#68B894]'
                          : 'border-[#DCD4C4] dark:border-[#2C3330] bg-[#EFEAE0] dark:bg-[#1B201E] text-[#22252A] dark:text-[#F2EFE8]'
                      }`}
                    >
                      <span>{genre}</span>
                      {active && <Check className="h-3.5 w-3.5" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-[#E2DCCE] dark:border-[#272D2A] pt-4">
              <button
                type="button"
                onClick={() => setIsEditingBio(false)}
                className="rounded-lg border border-[#DCD4C4] dark:border-[#2C3330] px-4 py-2 text-xs sm:text-sm font-medium text-[#52565E] dark:text-[#A4ABA8]"
              >
                Batal
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#C87D55] hover:bg-[#B86D45] px-5 py-2 text-xs sm:text-sm font-semibold text-[#1E2024]"
              >
                Simpan Perubahan
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Enlarged Member QR Modal */}
      {qrZoomOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Kode QR Anggota Diperbesar"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#22252A]/70 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-sm rounded-xl border border-[#E2DCCE] dark:border-[#272D2A] bg-[#F8F5EE] dark:bg-[#141716] p-6 text-center shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-display text-sm font-semibold text-[#1E3F32] dark:text-[#68B894]">
                Kartu QR Anggota Loka Pustaka
              </span>
              <button
                type="button"
                onClick={() => setQrZoomOpen(false)}
                aria-label="Tutup kode QR"
                className="rounded-lg p-1.5 text-[#52565E] hover:bg-[#EFEAE0] dark:hover:bg-[#1B201E]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex justify-center py-2">
              <QrCodeSvg
                value={`LOKA-MEMBER:${account.memberId}:${account.nim}:${account.name}`}
                size={220}
              />
            </div>

            <div className="space-y-1">
              <p className="font-display text-lg font-bold text-[#22252A] dark:text-[#F2EFE8]">
                {account.name}
              </p>
              <p className="font-mono text-xs tabular-nums text-[#52565E] dark:text-[#A4ABA8]">
                {account.memberId} · NIM {account.nim}
              </p>
              <p className="text-xs text-[#52565E] dark:text-[#A4ABA8]">
                {account.campus} · {account.email}
              </p>
              <p className="pt-2 text-[11px] text-[#52565E] dark:text-[#A4ABA8]">
                Pindai di gerbang Perpus Pusat atau meja peminjaman mandiri.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
