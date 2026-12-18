import { useState } from 'react';
import {
  BookOpen,
  Clock,
  RotateCcw,
  Eye,
  ArrowRight,
  QrCode,
  CalendarPlus,
  X,
  Building2,
  Tablet,
} from 'lucide-react';
import type { Book, LoanRecord } from '../data/libraryData';
import { BookCover } from './BookCover';
import { QrCodeSvg } from './QrCodeSvg';

interface MyShelfViewProps {
  books: Book[];
  loans: LoanRecord[];
  waitlistIds: string[];
  streakPoints: number;
  onSelectBook: (book: Book) => void;
  onOpenReader: (book: Book) => void;
  onReturnLoan: (loanId: string) => void;
  onExtendLoan: (loanId: string) => void;
  onToggleWaitlist: (book: Book) => void;
  onGoHome: () => void;
  isDark: boolean;
  onToggleDark: () => void;
  userName: string | null;
  userCampus: string;
  dailyGoal: number;
}

const EXTEND_COST_POINTS = 50;

export function MyShelfView({
  books,
  loans,
  waitlistIds,
  streakPoints,
  onSelectBook,
  onOpenReader,
  onReturnLoan,
  onExtendLoan,
  onToggleWaitlist,
  onGoHome,
  isDark,
  onToggleDark,
  userName,
  userCampus,
  dailyGoal,
}: MyShelfViewProps) {
  const [qrModalLoanId, setQrModalLoanId] = useState<string | null>(null);

  const waitlistedBooks = books.filter((b) => waitlistIds.includes(b.id));
  const activeQrLoan = loans.find((l) => l.id === qrModalLoanId) || null;
  const activeQrBook = activeQrLoan
    ? books.find((b) => b.id === activeQrLoan.bookId) || null
    : null;

  return (
    <div className="space-y-12 pb-16">
      {/* Header */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E2DCCE] dark:border-[#272D2A] pb-6">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-[#1E3F32] dark:text-[#68B894]">
            {userName ? `${userName} · ${userCampus}` : 'Rak Pribadi Anggota Loka Pustaka'}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#22252A] dark:text-[#F2EFE8]">
            Rak Saya & Daftar Pinjaman
          </h1>
          <p className="text-sm text-[#52565E] dark:text-[#A4ABA8]">
            Kelola pinjaman e-book dan booking buku fisik, tunjukkan Kode QR transaksi, serta perpanjang masa pinjam dengan poin streak.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onToggleDark}
            className="inline-flex items-center gap-2 rounded-lg border border-[#DCD4C4] dark:border-[#2C3330] bg-[#EFEAE0] dark:bg-[#1B201E] px-4 py-2 text-xs sm:text-sm font-medium text-[#22252A] dark:text-[#F2EFE8] hover:bg-[#E5DFD2] dark:hover:bg-[#232927] transition-colors whitespace-nowrap"
          >
            <Eye className="h-4 w-4" />
            <span>{isDark ? 'Tampilan Krem Hangat' : 'Tampilan Malam Teduh'}</span>
          </button>
        </div>
      </section>

      {/* Active Summary Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-[#E2DCCE] dark:border-[#272D2A] bg-[#EFEAE0] dark:bg-[#1B201E] p-5">
          <p className="text-xs text-[#52565E] dark:text-[#A4ABA8]">Pinjaman Aktif</p>
          <p className="mt-1 font-display text-3xl font-bold tabular-nums text-[#22252A] dark:text-[#F2EFE8]">
            {loans.length} <span className="text-sm font-normal text-[#52565E] dark:text-[#A4ABA8]">/ 5 slot</span>
          </p>
          <p className="mt-1 text-xs text-[#52565E] dark:text-[#A4ABA8]">
            Termasuk e-book & booking fisik
          </p>
        </div>

        <div className="rounded-xl border border-[#E2DCCE] dark:border-[#272D2A] bg-[#EFEAE0] dark:bg-[#1B201E] p-5">
          <p className="text-xs text-[#52565E] dark:text-[#A4ABA8]">Poin Streak Tersedia</p>
          <p className="mt-1 font-display text-3xl font-bold tabular-nums text-[#1E3F32] dark:text-[#68B894]">
            {streakPoints} <span className="text-sm font-normal text-[#52565E] dark:text-[#A4ABA8]">poin</span>
          </p>
          <p className="mt-1 text-xs text-[#52565E] dark:text-[#A4ABA8]">
            Tukar {EXTEND_COST_POINTS} poin untuk perpanjang +7 hari
          </p>
        </div>

        <div className="rounded-xl border border-[#E2DCCE] dark:border-[#272D2A] bg-[#EFEAE0] dark:bg-[#1B201E] p-5">
          <p className="text-xs text-[#52565E] dark:text-[#A4ABA8]">Target Baca Harian</p>
          <p className="mt-1 font-display text-3xl font-bold tabular-nums text-[#22252A] dark:text-[#F2EFE8]">
            {dailyGoal} <span className="text-sm font-normal text-[#52565E] dark:text-[#A4ABA8]">menit/hari</span>
          </p>
          <p className="mt-1 text-xs text-[#52565E] dark:text-[#A4ABA8]">
            {waitlistedBooks.length} judul dalam antrean pintar
          </p>
        </div>
      </section>

      {/* Active Loans List ("Sedang Kamu Baca") */}
      <section aria-label="Buku sedang dipinjam" className="space-y-4">
        <h2 className="font-display text-2xl font-semibold text-[#22252A] dark:text-[#F2EFE8]">
          Sedang Kamu Baca ({loans.length})
        </h2>

        {loans.length === 0 ? (
          <div className="rounded-xl border border-[#E2DCCE] dark:border-[#272D2A] bg-[#EFEAE0] dark:bg-[#1B201E] p-8 text-center space-y-3">
            <p className="font-display text-lg font-semibold text-[#22252A] dark:text-[#F2EFE8]">
              Belum ada buku yang sedang dipinjam
            </p>
            <p className="text-sm text-[#52565E] dark:text-[#A4ABA8]">
              Pilih e-book atau booking buku fisik dari beranda untuk memulai bacaan barumu.
            </p>
            <button
              type="button"
              onClick={onGoHome}
              className="inline-flex items-center gap-2 rounded-lg bg-[#C87D55] hover:bg-[#B86D45] px-4 py-2 text-sm font-semibold text-[#1E2024] transition-colors"
            >
              <span>Jelajahi Koleksi</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {loans.map((loan) => {
              const book = books.find((b) => b.id === loan.bookId);
              if (!book) return null;
              const progress = book.progressPercent ?? 15;
              const canExtend = streakPoints >= EXTEND_COST_POINTS && loan.extendedCount < 2;

              return (
                <div
                  key={loan.id}
                  className="flex flex-col sm:flex-row gap-4 rounded-xl border border-[#E2DCCE] dark:border-[#272D2A] bg-[#EFEAE0] dark:bg-[#1B201E] p-4"
                >
                  <button
                    type="button"
                    onClick={() => onOpenReader(book)}
                    className="w-24 shrink-0 self-start"
                  >
                    <BookCover book={book} className="aspect-[3/4] w-full" />
                  </button>

                  <div className="flex min-w-0 flex-1 flex-col justify-between space-y-3">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono tabular-nums text-[#52565E] dark:text-[#A4ABA8]">
                        <span className="inline-flex items-center gap-1 font-sans font-semibold text-[#1E3F32] dark:text-[#68B894]">
                          {loan.type === 'ebook' ? (
                            <Tablet className="h-3.5 w-3.5" />
                          ) : (
                            <Building2 className="h-3.5 w-3.5 text-[#A85933] dark:text-[#E09B76]" />
                          )}
                          <span>
                            {loan.type === 'ebook' ? 'E-Book' : 'Buku Fisik · Perpus Pusat'}
                          </span>
                        </span>
                        <span>{loan.status}</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onSelectBook(book)}
                        className="mt-1 block w-full text-left font-display text-lg font-semibold text-[#22252A] dark:text-[#F2EFE8] truncate hover:underline"
                      >
                        {book.title}
                      </button>
                      <p className="text-xs text-[#52565E] dark:text-[#A4ABA8]">
                        {book.author} · <span className="font-mono tabular-nums">{loan.id}</span>
                      </p>
                      <p className="mt-1 text-xs font-mono tabular-nums text-[#52565E] dark:text-[#A4ABA8]">
                        Batas kembali/ambil: <strong className="text-[#22252A] dark:text-[#F2EFE8]">{loan.dueDate}</strong>
                      </p>
                    </div>

                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between text-xs font-mono tabular-nums text-[#52565E] dark:text-[#A4ABA8]">
                        <span>Progres {progress}%</span>
                        <span>{book.pages} hlm</span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#DFD8C8] dark:bg-[#2A312E]">
                        <div
                          className="h-full rounded-full bg-[#1E3F32] dark:bg-[#68B894]"
                          style={{ width: `${progress}%` }}
                        />
                      </div>

                      {/* Action Buttons including QR & Extend */}
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => onOpenReader(book)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#C87D55] hover:bg-[#B86D45] px-3 py-1.5 text-xs font-semibold text-[#1E2024] transition-colors"
                        >
                          <BookOpen className="h-3.5 w-3.5" />
                          <span>Lanjut Baca</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setQrModalLoanId(loan.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E3F32] dark:bg-[#68B894] px-3 py-1.5 text-xs font-semibold text-[#F8F5EE] dark:text-[#141716] hover:bg-[#163026] transition-colors"
                        >
                          <QrCode className="h-3.5 w-3.5" />
                          <span>Tampilkan QR Pinjam</span>
                        </button>

                        <button
                          type="button"
                          disabled={!canExtend}
                          onClick={() => onExtendLoan(loan.id)}
                          title={
                            loan.extendedCount >= 2
                              ? 'Batas maksimal perpanjangan tercapai (2x)'
                              : streakPoints < EXTEND_COST_POINTS
                              ? `Butuh ${EXTEND_COST_POINTS} Poin Streak`
                              : `Perpanjang +7 hari (${EXTEND_COST_POINTS} Poin Streak)`
                          }
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                            canExtend
                              ? 'border-[#1E3F32]/40 dark:border-[#68B894]/40 text-[#1E3F32] dark:text-[#68B894] hover:bg-[#1E3F32]/10'
                              : 'cursor-not-allowed border-[#DCD4C4] dark:border-[#2C3330] text-[#52565E] dark:text-[#A4ABA8] opacity-55'
                          }`}
                        >
                          <CalendarPlus className="h-3.5 w-3.5" />
                          <span>
                            {loan.extendedCount >= 2
                              ? 'Maks. Perpanjang'
                              : `Perpanjang Pinjam (${EXTEND_COST_POINTS} Poin)`}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onReturnLoan(loan.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCD4C4] dark:border-[#2C3330] px-3 py-1.5 text-xs font-medium text-[#22252A] dark:text-[#F2EFE8] hover:bg-[#E5DFD2] dark:hover:bg-[#232927] transition-colors"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          <span>Kembalikan</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Waitlisted Books */}
      <section aria-label="Antrean buku" className="space-y-4">
        <h2 className="font-display text-2xl font-semibold text-[#22252A] dark:text-[#F2EFE8]">
          Daftar Antrean Pintar ({waitlistedBooks.length})
        </h2>

        {waitlistedBooks.length === 0 ? (
          <div className="rounded-xl border border-[#E2DCCE] dark:border-[#272D2A] bg-transparent p-6 text-sm text-[#52565E] dark:text-[#A4ABA8]">
            Tidak ada buku dalam antrean saat ini. Jika lisensi e-book sedang penuh, kamu bisa masuk antrean dari halaman detail buku.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {waitlistedBooks.map((book) => (
              <div
                key={book.id}
                className="flex items-center justify-between gap-4 rounded-xl border border-[#E2DCCE] dark:border-[#272D2A] bg-[#EFEAE0] dark:bg-[#1B201E] p-4"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-14 shrink-0">
                    <BookCover book={book} className="aspect-[3/4] w-full" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-[#A85933] dark:text-[#E09B76] inline-flex items-center gap-1 font-medium">
                      <Clock className="h-3.5 w-3.5" />
                      <span>Estimasi tersedia ~2 hari</span>
                    </p>
                    <h3 className="font-display text-base font-semibold text-[#22252A] dark:text-[#F2EFE8] truncate">
                      {book.title}
                    </h3>
                    <p className="text-xs text-[#52565E] dark:text-[#A4ABA8] truncate">
                      {book.author}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleWaitlist(book)}
                  className="rounded-lg border border-[#DCD4C4] dark:border-[#2C3330] px-3 py-1.5 text-xs font-medium text-[#22252A] dark:text-[#F2EFE8] hover:bg-[#E5DFD2] dark:hover:bg-[#232927] whitespace-nowrap shrink-0"
                >
                  Batalkan
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* QR Loan Transaction Modal */}
      {activeQrLoan && activeQrBook && (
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
                  {activeQrBook.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setQrModalLoanId(null)}
                aria-label="Tutup QR pinjam"
                className="rounded-lg p-1.5 text-[#52565E] hover:bg-[#EFEAE0] dark:hover:bg-[#1B201E]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex justify-center py-2">
              <QrCodeSvg value={activeQrLoan.qrPayload} size={196} />
            </div>

            <div className="rounded-xl border border-[#E2DCCE] dark:border-[#272D2A] bg-[#EFEAE0] dark:bg-[#1B201E] p-4 space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#52565E] dark:text-[#A4ABA8]">ID Booking / Transaksi</span>
                <span className="font-mono font-semibold tabular-nums text-[#22252A] dark:text-[#F2EFE8]">
                  {activeQrLoan.id}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#52565E] dark:text-[#A4ABA8]">Jenis Peminjaman</span>
                <span className="font-semibold text-[#22252A] dark:text-[#F2EFE8]">
                  {activeQrLoan.type === 'ebook' ? 'Lisensi E-Book' : 'Buku Fisik Perpus Pusat'}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#52565E] dark:text-[#A4ABA8]">Status</span>
                <span className="font-semibold text-[#1E3F32] dark:text-[#68B894]">
                  {activeQrLoan.status}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#52565E] dark:text-[#A4ABA8]">
                  {activeQrLoan.status === 'Menunggu Diambil'
                    ? 'Batas Pengambilan & Kembali'
                    : 'Batas Pengembalian'}
                </span>
                <span className="font-mono font-semibold tabular-nums text-[#A85933] dark:text-[#E09B76]">
                  {activeQrLoan.dueDate}
                </span>
              </div>
              {activeQrLoan.type === 'physical' && (
                <div className="border-t border-[#DFD8C8] dark:border-[#272D2A] pt-2 text-[11px] text-[#52565E] dark:text-[#A4ABA8]">
                  Lokasi Rak: {activeQrBook.shelfLocation}
                </div>
              )}
            </div>

            <p className="text-center text-[11px] text-[#52565E] dark:text-[#A4ABA8]">
              Pindai kode QR ini di kios peminjaman mandiri Perpus Pusat atau tunjukkan ke pustakawan saat pengambilan & pengembalian.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
