import {
  X,
  BookOpen,
  Tablet,
  Building2,
  Clock,
  Headphones,
  Quote,
  Heart,
  Share2,
  MapPin,
  Check,
} from 'lucide-react';
import type { Book, LoanRecord } from '../data/libraryData';
import { BookCover } from './BookCover';

interface BookDetailModalProps {
  book: Book | null;
  activeEbookLoan: LoanRecord | null;
  activePhysicalLoan: LoanRecord | null;
  isWaitlisted: boolean;
  isWishlisted: boolean;
  onClose: () => void;
  onBorrowEbook: (book: Book) => void;
  onBookPhysical: (book: Book) => void;
  onReturnLoan: (loanId: string) => void;
  onToggleWaitlist: (book: Book) => void;
  onToggleWishlist: (bookId: string) => void;
  onOpenReader: (book: Book) => void;
  onShareQuote: (text: string, bookTitle: string, author: string) => void;
  onShareBookToDm: (book: Book) => void;
  onShareQuoteToDm: (quote: { text: string; bookTitle: string; author: string }) => void;
  onOpenLoanQr: (loan: LoanRecord) => void;
}

export function BookDetailModal({
  book,
  activeEbookLoan,
  activePhysicalLoan,
  isWaitlisted,
  isWishlisted,
  onClose,
  onBorrowEbook,
  onBookPhysical,
  onReturnLoan,
  onToggleWaitlist,
  onToggleWishlist,
  onOpenReader,
  onShareQuote,
  onShareBookToDm,
  onShareQuoteToDm,
  onOpenLoanQr,
}: BookDetailModalProps) {
  if (!book) return null;

  const isEbookBorrowed = Boolean(activeEbookLoan);
  const isPhysicalBooked = Boolean(activePhysicalLoan);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="book-detail-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#22252A]/60 p-4 backdrop-blur-xs"
    >
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl border border-[#E2DCCE] dark:border-[#272D2A] bg-[#F8F5EE] dark:bg-[#141716] p-6 sm:p-8 shadow-xl">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleWishlist(book.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                isWishlisted
                  ? 'border-[#C87D55] bg-[#C87D55]/15 text-[#A85933] dark:text-[#E09B76]'
                  : 'border-[#DCD4C4] dark:border-[#2C3330] text-[#52565E] dark:text-[#A4ABA8] hover:text-[#22252A] dark:hover:text-[#F2EFE8]'
              }`}
            >
              <Heart className={`h-3.5 w-3.5 ${isWishlisted ? 'fill-current' : ''}`} />
              <span>{isWishlisted ? 'Tersimpan di Wishlist' : 'Simpan ke Wishlist'}</span>
            </button>

            <button
              type="button"
              onClick={() => onShareBookToDm(book)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#1E3F32]/30 dark:border-[#68B894]/35 px-3 py-1.5 text-xs font-semibold text-[#1E3F32] dark:text-[#68B894] hover:bg-[#1E3F32]/10 transition-colors"
            >
              <Share2 className="h-3.5 w-3.5" />
              <span>Bagikan ke Teman (DM)</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail buku"
            className="rounded-lg p-2 text-[#52565E] dark:text-[#A4ABA8] hover:bg-[#EFEAE0] dark:hover:bg-[#1B201E] transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-12 gap-6 sm:gap-8">
          <div className="sm:col-span-4 space-y-3">
            <BookCover book={book} className="aspect-[3/4] w-full max-w-[220px] mx-auto sm:max-w-none" />
            <button
              type="button"
              onClick={() => onOpenReader(book)}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#C87D55] hover:bg-[#B86D45] px-4 py-2.5 text-sm font-semibold text-[#1E2024] transition-colors"
            >
              <BookOpen className="h-4 w-4" />
              <span>{isEbookBorrowed ? 'Baca E-Book Sekarang' : 'Baca Pratinjau & Audio'}</span>
            </button>
          </div>

          <div className="sm:col-span-8 flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <p className="text-xs font-semibold text-[#1E3F32] dark:text-[#68B894]">
                {book.category} · {book.vibe}
              </p>
              <h2
                id="book-detail-title"
                className="font-display text-2xl sm:text-3xl font-bold leading-tight text-[#22252A] dark:text-[#F2EFE8]"
              >
                {book.title}
              </h2>
              <p className="text-sm text-[#52565E] dark:text-[#A4ABA8]">
                Oleh <strong className="font-semibold text-[#22252A] dark:text-[#F2EFE8]">{book.author}</strong> · Terbit {book.year}
              </p>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-y border-[#E2DCCE] dark:border-[#272D2A] py-3 text-xs font-mono tabular-nums text-[#52565E] dark:text-[#A4ABA8]">
                <span>★ {book.rating}</span>
                <span aria-hidden="true">·</span>
                <span>{book.pages} halaman</span>
                <span aria-hidden="true">·</span>
                <span>~{book.readingTimeMinutes} mnt baca</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <Headphones className="h-3.5 w-3.5" />
                  <span>Audio {book.audioSummaryMinutes} mnt</span>
                </span>
              </div>

              <p className="text-sm leading-relaxed text-[#22252A]/90 dark:text-[#F2EFE8]/90">
                {book.synopsis}
              </p>

              {/* Real-time Detailed Stock Panel */}
              <div className="rounded-xl border border-[#DCD4C4] dark:border-[#2C3330] bg-[#EFEAE0] dark:bg-[#1B201E] p-4 space-y-3">
                <p className="text-xs font-semibold text-[#22252A] dark:text-[#F2EFE8]">
                  Ketersediaan Stok Real-Time
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* E-Book Stock & Action */}
                  <div className="flex flex-col justify-between rounded-lg border border-[#E2DCCE] dark:border-[#272D2A] bg-[#F8F5EE] dark:bg-[#141716] p-3.5 space-y-3">
                    <div className="space-y-1">
                      <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E3F32] dark:text-[#68B894]">
                        <Tablet className="h-3.5 w-3.5" />
                        <span>Lisensi E-Book</span>
                      </p>
                      <p className="text-xs font-mono tabular-nums text-[#22252A] dark:text-[#F2EFE8]">
                        E-book: Tersedia {book.copiesAvailable}/{book.totalCopies} lisensi
                      </p>
                    </div>

                    {isEbookBorrowed && activeEbookLoan ? (
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-[11px] text-[#1E3F32] dark:text-[#68B894] font-medium">
                          <span className="inline-flex items-center gap-1">
                            <Check className="h-3 w-3" />
                            <span>Sedang Dipinjam</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => onOpenLoanQr(activeEbookLoan)}
                            className="underline"
                          >
                            Lihat QR
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => onReturnLoan(activeEbookLoan.id)}
                          className="w-full rounded-lg border border-[#DCD4C4] dark:border-[#2C3330] px-3 py-2 text-xs font-semibold text-[#22252A] dark:text-[#F2EFE8] hover:bg-[#EFEAE0] dark:hover:bg-[#1B201E]"
                        >
                          Kembalikan E-Book
                        </button>
                      </div>
                    ) : book.copiesAvailable > 0 ? (
                      <button
                        type="button"
                        onClick={() => onBorrowEbook(book)}
                        className="w-full rounded-lg bg-[#1E3F32] dark:bg-[#68B894] px-3 py-2 text-xs font-semibold text-[#F8F5EE] dark:text-[#141716] hover:bg-[#163026] transition-colors"
                      >
                        Pinjam E-Book
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onToggleWaitlist(book)}
                        className={`w-full inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                          isWaitlisted
                            ? 'border-[#C87D55] bg-[#C87D55]/15 text-[#A85933] dark:text-[#E09B76]'
                            : 'border-[#DCD4C4] dark:border-[#2C3330] text-[#22252A] dark:text-[#F2EFE8]'
                        }`}
                      >
                        <Clock className="h-3.5 w-3.5" />
                        <span>{isWaitlisted ? 'Di Antrean E-Book' : 'Antre Lisensi E-Book'}</span>
                      </button>
                    )}
                  </div>

                  {/* Physical Book Stock & Booking Action */}
                  <div className="flex flex-col justify-between rounded-lg border border-[#E2DCCE] dark:border-[#272D2A] bg-[#F8F5EE] dark:bg-[#141716] p-3.5 space-y-3">
                    <div className="space-y-1">
                      <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A85933] dark:text-[#E09B76]">
                        <Building2 className="h-3.5 w-3.5" />
                        <span>Koleksi Fisik</span>
                      </p>
                      <p className="text-xs font-mono tabular-nums text-[#22252A] dark:text-[#F2EFE8]">
                        Buku Fisik di Perpus Pusat: Tersedia {book.physicalCopiesAvailable}/{book.physicalTotalCopies} eksemplar
                      </p>
                      <p className="inline-flex items-start gap-1 text-[11px] text-[#52565E] dark:text-[#A4ABA8]">
                        <MapPin className="h-3 w-3 shrink-0 mt-0.5" />
                        <span>{book.shelfLocation}</span>
                      </p>
                    </div>

                    {isPhysicalBooked && activePhysicalLoan ? (
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-[11px] text-[#1E3F32] dark:text-[#68B894] font-medium">
                          <span className="inline-flex items-center gap-1">
                            <Check className="h-3 w-3" />
                            <span>{activePhysicalLoan.status}</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => onOpenLoanQr(activePhysicalLoan)}
                            className="underline"
                          >
                            QR Booking
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => onReturnLoan(activePhysicalLoan.id)}
                          className="w-full rounded-lg border border-[#DCD4C4] dark:border-[#2C3330] px-3 py-2 text-xs font-semibold text-[#22252A] dark:text-[#F2EFE8] hover:bg-[#EFEAE0] dark:hover:bg-[#1B201E]"
                        >
                          Batalkan / Kembalikan Fisik
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={book.physicalCopiesAvailable <= 0}
                        onClick={() => onBookPhysical(book)}
                        className={`w-full rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                          book.physicalCopiesAvailable > 0
                            ? 'border border-[#1E3F32] dark:border-[#68B894] text-[#1E3F32] dark:text-[#68B894] hover:bg-[#1E3F32] hover:text-[#F8F5EE] dark:hover:bg-[#68B894] dark:hover:text-[#141716]'
                            : 'cursor-not-allowed border border-[#DCD4C4] dark:border-[#2C3330] text-[#52565E] dark:text-[#A4ABA8] opacity-60'
                        }`}
                      >
                        {book.physicalCopiesAvailable > 0
                          ? 'Booking Buku Fisik'
                          : 'Stok Fisik Sedang Kosong'}
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-[#E2DCCE] dark:border-[#272D2A] bg-[#EFEAE0] dark:bg-[#1B201E] p-3.5">
                <p className="text-xs font-semibold text-[#22252A] dark:text-[#F2EFE8]">
                  Kenapa cocok untuk mahasiswa
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#52565E] dark:text-[#A4ABA8]">
                  {book.whyStudentsLoveIt}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Highlighted Quotes from this Book */}
        {book.quotes.length > 0 && (
          <div className="mt-8 border-t border-[#E2DCCE] dark:border-[#272D2A] pt-6 space-y-3">
            <h3 className="font-display text-base font-semibold text-[#22252A] dark:text-[#F2EFE8]">
              Kutipan Favorit Pembaca
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {book.quotes.map((q, idx) => (
                <div
                  key={idx}
                  className="flex flex-col justify-between rounded-lg border border-[#E2DCCE] dark:border-[#272D2A] bg-[#EFEAE0] dark:bg-[#1B201E] p-4"
                >
                  <p className="font-serif italic text-sm leading-relaxed text-[#22252A] dark:text-[#F2EFE8]">
                    “{q}”
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onShareQuote(q, book.title, book.author)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E3F32] dark:text-[#68B894] hover:underline"
                    >
                      <Quote className="h-3.5 w-3.5" />
                      <span>Studio Kutipan</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onShareQuoteToDm({ text: q, bookTitle: book.title, author: book.author })
                      }
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A85933] dark:text-[#E09B76] hover:underline"
                    >
                      <Share2 className="h-3.5 w-3.5" />
                      <span>Kirim ke DM</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
