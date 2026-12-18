import { useState, useMemo } from 'react';
import {
  Flame,
  Award,
  Target,
  CheckCircle2,
  Plus,
  Share2,
  Users,
  MessageSquare,
} from 'lucide-react';
import type { BadgeItem, BookClub, MemberProfile } from '../data/libraryData';

interface GamificationViewProps {
  streakDays: number;
  streakPoints: number;
  minutesReadThisMonth: number;
  booksCompletedThisMonth: number;
  monthlyBookGoal: number;
  todayLogged: boolean;
  onLogReadingSession: () => void;
  badges: BadgeItem[];
  members: MemberProfile[];
  clubs: BookClub[];
  userName: string | null;
  userCampus: string;
  onOpenPublicProfile: (member: MemberProfile) => void;
  onShareStreakToClub: (clubId: string) => void;
  onShareStreakToDm: () => void;
}

const WEEK_DAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function GamificationView({
  streakDays,
  streakPoints,
  minutesReadThisMonth,
  booksCompletedThisMonth,
  monthlyBookGoal,
  todayLogged,
  onLogReadingSession,
  badges,
  members,
  clubs,
  userName,
  userCampus,
  onOpenPublicProfile,
  onShareStreakToClub,
  onShareStreakToDm,
}: GamificationViewProps) {
  const [shareMenuOpen, setShareMenuOpen] = useState(false);
  const [selectedClubId, setSelectedClubId] = useState(clubs[0]?.id || '');

  const challengePercent = Math.min(
    100,
    Math.round((booksCompletedThisMonth / monthlyBookGoal) * 100)
  );
  const minutesGoal = 600;
  const minutesPercent = Math.min(100, Math.round((minutesReadThisMonth / minutesGoal) * 100));

  const displayName = userName || 'Kamu (Mahasiswa)';

  const leaderboardRows = useMemo(() => {
    const entries: {
      id: string;
      name: string;
      campus: string;
      streak: number;
      minutes: number;
      books: number;
      isMe: boolean;
      member?: MemberProfile;
    }[] = members.map((m) => ({
      id: m.id,
      name: m.name,
      campus: m.campus,
      streak: m.streakDays,
      minutes: m.minutesRead,
      books: m.booksCompleted,
      isMe: false,
      member: m,
    }));

    entries.push({
      id: 'me',
      name: displayName,
      campus: userCampus,
      streak: streakDays,
      minutes: minutesReadThisMonth,
      books: booksCompletedThisMonth,
      isMe: true,
    });

    return entries.sort((a, b) => b.minutes - a.minutes || b.streak - a.streak);
  }, [members, displayName, userCampus, streakDays, minutesReadThisMonth, booksCompletedThisMonth]);

  return (
    <div className="space-y-12 pb-16">
      {/* Header & Primary Interactive Actions */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#E2DCCE] dark:border-[#272D2A] pb-6">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-semibold tracking-wide text-[#1E3F32] dark:text-[#68B894]">
            Jejak Kebiasaan Membaca · {streakPoints} Poin Streak
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#22252A] dark:text-[#F2EFE8]">
            Streak harian, tantangan bulanan, dan lencana
          </h1>
          <p className="text-sm sm:text-base text-[#52565E] dark:text-[#A4ABA8]">
            Bangun ritme membaca 15 menit setiap hari bersama teman-teman kampus, tukar poin streak untuk perpanjangan pinjam, dan bagikan pencapaianmu.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setShareMenuOpen((v) => !v)}
            className="inline-flex items-center gap-2 rounded-lg border border-[#1E3F32] dark:border-[#68B894] px-4 py-3 text-xs sm:text-sm font-semibold text-[#1E3F32] dark:text-[#68B894] hover:bg-[#1E3F32]/10 transition-colors whitespace-nowrap"
          >
            <Share2 className="h-4 w-4" />
            <span>Bagikan Pencapaian Streak</span>
          </button>

          <button
            type="button"
            onClick={onLogReadingSession}
            className={`inline-flex items-center gap-2 rounded-lg px-5 py-3 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
              todayLogged
                ? 'border border-[#1E3F32]/35 dark:border-[#68B894]/35 bg-[#1E3F32]/10 dark:bg-[#68B894]/15 text-[#1E3F32] dark:text-[#68B894] hover:bg-[#1E3F32]/15'
                : 'bg-[#C87D55] hover:bg-[#B86D45] text-[#1E2024]'
            }`}
          >
            <Plus className="h-4 w-4" />
            <span>
              {todayLogged ? 'Tambah Sesi +15 Menit Lagi' : 'Catat Sesi Baca Hari Ini (+15 mnt)'}
            </span>
          </button>
        </div>
      </section>

      {/* Expandable Share Streak Panel */}
      {shareMenuOpen && (
        <section
          aria-label="Bagikan pencapaian streak"
          className="rounded-xl border border-[#1E3F32]/35 dark:border-[#68B894]/35 bg-[#EFEAE0] dark:bg-[#1B201E] p-5 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold text-[#22252A] dark:text-[#F2EFE8]">
                Bagikan Kartu Progres Streak ({streakDays} Hari)
              </h2>
              <p className="text-xs text-[#52565E] dark:text-[#A4ABA8]">
                Pilih tujuan pengiriman kartu progres streak harianmu: ruang diskusi Klub Baca atau DM teman mutual.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-lg border border-[#E2DCCE] dark:border-[#272D2A] bg-[#F8F5EE] dark:bg-[#141716] p-4 space-y-3">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E3F32] dark:text-[#68B894]">
                <Users className="h-4 w-4" />
                <span>Kirim ke Ruang Diskusi Klub Baca</span>
              </p>
              <select
                value={selectedClubId}
                onChange={(e) => setSelectedClubId(e.target.value)}
                aria-label="Pilih klub baca tujuan"
                className="w-full rounded-lg border border-[#DCD4C4] dark:border-[#2C3330] bg-[#EFEAE0] dark:bg-[#1B201E] px-3 py-2 text-xs text-[#22252A] dark:text-[#F2EFE8]"
              >
                {clubs.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => {
                  onShareStreakToClub(selectedClubId);
                  setShareMenuOpen(false);
                }}
                className="w-full rounded-lg bg-[#1E3F32] dark:bg-[#68B894] px-4 py-2 text-xs font-semibold text-[#F8F5EE] dark:text-[#141716] hover:bg-[#163026]"
              >
                Kirim ke Diskusi Klub
              </button>
            </div>

            <div className="flex flex-col justify-between rounded-lg border border-[#E2DCCE] dark:border-[#272D2A] bg-[#F8F5EE] dark:bg-[#141716] p-4 space-y-3">
              <div className="space-y-1">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A85933] dark:text-[#E09B76]">
                  <MessageSquare className="h-4 w-4" />
                  <span>Kirim via Direct Message (DM)</span>
                </p>
                <p className="text-xs text-[#52565E] dark:text-[#A4ABA8]">
                  Ajak teman kampusmu saling menjaga ritme baca mingguan melalui obrolan pribadi.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShareMenuOpen(false);
                  onShareStreakToDm();
                }}
                className="w-full rounded-lg bg-[#C87D55] hover:bg-[#B86D45] px-4 py-2 text-xs font-semibold text-[#1E2024]"
              >
                Pilih Teman & Kirim ke DM
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Top Metrics: Streak & Monthly Challenge */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Reading Streak Card */}
        <div className="lg:col-span-5 rounded-xl border border-[#E2DCCE] dark:border-[#272D2A] bg-[#EFEAE0] dark:bg-[#1B201E] p-6 space-y-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-[#52565E] dark:text-[#A4ABA8]">
                Reading Streak Aktif
              </p>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="font-display text-4xl font-bold tabular-nums text-[#22252A] dark:text-[#F2EFE8]">
                  {streakDays}
                </span>
                <span className="text-sm font-medium text-[#52565E] dark:text-[#A4ABA8]">
                  hari beruntun ·{' '}
                  <strong className="font-mono text-[#1E3F32] dark:text-[#68B894]">
                    {streakPoints} poin
                  </strong>
                </span>
              </div>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#C87D55]/20 text-[#A85933] dark:text-[#E09B76]">
              <Flame className="h-6 w-6" />
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs text-[#52565E] dark:text-[#A4ABA8]">
              <span>Aktivitas pekan ini (target 15 mnt/hari)</span>
              <span className="font-mono tabular-nums">
                {todayLogged ? '7/7 hari' : '6/7 hari'}
              </span>
            </div>

            <div className="grid grid-cols-7 gap-2">
              {WEEK_DAYS.map((day, idx) => {
                const completed = idx < 6 || todayLogged;
                return (
                  <div
                    key={day}
                    className={`flex flex-col items-center justify-center rounded-lg border py-2.5 text-xs transition-colors ${
                      completed
                        ? 'border-[#1E3F32]/35 dark:border-[#68B894]/35 bg-[#1E3F32]/10 dark:bg-[#68B894]/15 text-[#1E3F32] dark:text-[#68B894]'
                        : 'border-[#DCD4C4] dark:border-[#2C3330] bg-transparent text-[#52565E] dark:text-[#A4ABA8]'
                    }`}
                  >
                    <span className="font-medium">{day}</span>
                    <CheckCircle2
                      className={`mt-1 h-4 w-4 ${completed ? 'opacity-100' : 'opacity-25'}`}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          <p className="border-t border-[#DFD8C8] dark:border-[#272D2A] pt-4 text-xs leading-relaxed text-[#52565E] dark:text-[#A4ABA8]">
            Setiap sesi baca memberimu <strong className="font-semibold text-[#22252A] dark:text-[#F2EFE8]">+30 Poin Streak</strong> yang bisa ditukarkan di menu Rak Saya untuk memperpanjang durasi pinjam buku (+7 hari).
          </p>
        </div>

        {/* Monthly Challenge Card */}
        <div className="lg:col-span-7 rounded-xl border border-[#E2DCCE] dark:border-[#272D2A] bg-[#EFEAE0] dark:bg-[#1B201E] p-6 space-y-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#52565E] dark:text-[#A4ABA8]">
                Tantangan Baca Bulanan · Desember
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold text-[#22252A] dark:text-[#F2EFE8]">
                Misi 5 Buku & 600 Menit Tenang
              </h2>
            </div>
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#1E3F32]/15 dark:bg-[#68B894]/15 text-[#1E3F32] dark:text-[#68B894]">
              <Target className="h-6 w-6" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-2 rounded-lg border border-[#E2DCCE] dark:border-[#272D2A] bg-[#F8F5EE] dark:bg-[#141716] p-4">
              <div className="flex items-baseline justify-between text-xs">
                <span className="text-[#52565E] dark:text-[#A4ABA8]">Buku diselesaikan</span>
                <span className="font-mono font-semibold tabular-nums text-[#22252A] dark:text-[#F2EFE8]">
                  {booksCompletedThisMonth} / {monthlyBookGoal} buku
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[#DFD8C8] dark:bg-[#2A312E]">
                <div
                  className="h-full rounded-full bg-[#1E3F32] dark:bg-[#68B894] transition-all duration-300"
                  style={{ width: `${challengePercent}%` }}
                />
              </div>
              <p className="text-[11px] text-[#52565E] dark:text-[#A4ABA8]">
                Selesaikan {Math.max(0, monthlyBookGoal - booksCompletedThisMonth)} buku lagi untuk membuka kuota pinjam ekstra (+2 slot).
              </p>
            </div>

            <div className="space-y-2 rounded-lg border border-[#E2DCCE] dark:border-[#272D2A] bg-[#F8F5EE] dark:bg-[#141716] p-4">
              <div className="flex items-baseline justify-between text-xs">
                <span className="text-[#52565E] dark:text-[#A4ABA8]">Total menit membaca</span>
                <span className="font-mono font-semibold tabular-nums text-[#22252A] dark:text-[#F2EFE8]">
                  {minutesReadThisMonth} / {minutesGoal} mnt
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[#DFD8C8] dark:bg-[#2A312E]">
                <div
                  className="h-full rounded-full bg-[#C87D55] transition-all duration-300"
                  style={{ width: `${minutesPercent}%` }}
                />
              </div>
              <p className="text-[11px] text-[#52565E] dark:text-[#A4ABA8]">
                Setiap sesi baca 15 menit atau ringkasan audio terhitung ke total bulanan.
              </p>
            </div>
          </div>

          <div className="border-t border-[#DFD8C8] dark:border-[#272D2A] pt-4 text-xs text-[#52565E] dark:text-[#A4ABA8]">
            Hadiah tantangan bulan ini: Akses prioritas antrean buku baru selama 30 hari & bonus +100 Poin Streak untuk perpanjangan pinjam.
          </div>
        </div>
      </section>

      {/* Badges Grid */}
      <section aria-label="Lencana pencapaian" className="space-y-5">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#22252A] dark:text-[#F2EFE8]">
            Koleksi Lencana (Badges)
          </h2>
          <p className="text-sm text-[#52565E] dark:text-[#A4ABA8]">
            Lencana terhubung ke kebiasaan nyata—mulai dari konsistensi, riset skripsi, hingga berbagi kutipan
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {badges.map((badge) => {
            const pct = Math.min(100, Math.round((badge.progress / badge.goal) * 100));
            return (
              <div
                key={badge.id}
                className={`rounded-xl border p-5 transition-colors ${
                  badge.unlocked
                    ? 'border-[#1E3F32]/35 dark:border-[#68B894]/35 bg-[#EFEAE0] dark:bg-[#1B201E]'
                    : 'border-[#E2DCCE] dark:border-[#272D2A] bg-transparent opacity-85'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-[#52565E] dark:text-[#A4ABA8]">
                      {badge.tier} · {badge.unlocked ? 'Terbuka' : 'Dalam proses'}
                    </p>
                    <h3 className="mt-1 font-display text-base font-semibold text-[#22252A] dark:text-[#F2EFE8]">
                      {badge.title}
                    </h3>
                  </div>
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                      badge.unlocked
                        ? 'bg-[#1E3F32] dark:bg-[#68B894] text-[#F8F5EE] dark:text-[#141716]'
                        : 'bg-[#E5DFD2] dark:bg-[#272D2A] text-[#52565E] dark:text-[#A4ABA8]'
                    }`}
                  >
                    <Award className="h-4 w-4" />
                  </div>
                </div>

                <p className="mt-2 text-xs leading-relaxed text-[#52565E] dark:text-[#A4ABA8]">
                  {badge.description}
                </p>

                <div className="mt-4 space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-[#52565E] dark:text-[#A4ABA8]">
                    <span>{badge.requirement}</span>
                    <span>
                      {badge.progress}/{badge.goal}
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#DFD8C8] dark:bg-[#2A312E]">
                    <div
                      className={`h-full rounded-full ${
                        badge.unlocked
                          ? 'bg-[#1E3F32] dark:bg-[#68B894]'
                          : 'bg-[#8C877C] dark:bg-[#636B67]'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Campus Friendly Leaderboard with Clickable Public Profiles */}
      <section aria-label="Papan peringkat ramah antar kampus" className="space-y-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#22252A] dark:text-[#F2EFE8]">
            Lingkar Pembaca Kampus Pekan Ini
          </h2>
          <p className="text-sm text-[#52565E] dark:text-[#A4ABA8]">
            Klik nama pembaca untuk melihat profil publik, mengirim permintaan teman, atau mulai obrolan buku
          </p>
        </div>

        <div className="overflow-x-auto rounded-xl border border-[#E2DCCE] dark:border-[#272D2A] bg-[#EFEAE0] dark:bg-[#1B201E]">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#DFD8C8] dark:border-[#272D2A] text-xs text-[#52565E] dark:text-[#A4ABA8]">
                <th className="px-5 py-3.5 font-medium">Peringkat</th>
                <th className="px-5 py-3.5 font-medium">Pembaca</th>
                <th className="px-5 py-3.5 font-medium">Kampus</th>
                <th className="px-5 py-3.5 font-medium text-right">Streak</th>
                <th className="px-5 py-3.5 font-medium text-right">Menit Bulan Ini</th>
                <th className="px-5 py-3.5 font-medium text-right">Buku Selesai</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2DCCE] dark:divide-[#272D2A]">
              {leaderboardRows.map((row, index) => {
                const rankLabel = String(index + 1).padStart(2, '0');
                return (
                  <tr
                    key={row.id}
                    className={
                      row.isMe
                        ? 'bg-[#1E3F32]/10 dark:bg-[#68B894]/15 font-medium'
                        : 'hover:bg-[#E5DFD2]/60 dark:hover:bg-[#232927]/60'
                    }
                  >
                    <td
                      className={`px-5 py-3.5 font-mono tabular-nums ${
                        row.isMe
                          ? 'text-[#1E3F32] dark:text-[#68B894]'
                          : 'text-[#52565E] dark:text-[#A4ABA8]'
                      }`}
                    >
                      {rankLabel}
                    </td>
                    <td className="px-5 py-3.5">
                      {row.member ? (
                        <button
                          type="button"
                          onClick={() => onOpenPublicProfile(row.member!)}
                          className="inline-flex items-center gap-2.5 text-left font-medium text-[#22252A] dark:text-[#F2EFE8] hover:text-[#1E3F32] dark:hover:text-[#68B894] group"
                        >
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#1E3F32] text-[#F8F5EE] font-display text-[11px] font-bold">
                            {getInitials(row.name)}
                          </span>
                          <span className="group-hover:underline">{row.name}</span>
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-2.5 font-semibold text-[#1E3F32] dark:text-[#68B894]">
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#C87D55] text-[#1E2024] font-display text-[11px] font-bold">
                            {getInitials(row.name)}
                          </span>
                          <span>{row.name}</span>
                        </span>
                      )}
                    </td>
                    <td
                      className={`px-5 py-3.5 ${
                        row.isMe
                          ? 'text-[#1E3F32]/85 dark:text-[#68B894]/85'
                          : 'text-[#52565E] dark:text-[#A4ABA8]'
                      }`}
                    >
                      {row.campus}
                    </td>
                    <td
                      className={`px-5 py-3.5 text-right font-mono tabular-nums ${
                        row.isMe
                          ? 'text-[#1E3F32] dark:text-[#68B894]'
                          : 'text-[#22252A] dark:text-[#F2EFE8]'
                      }`}
                    >
                      {row.streak} hr
                    </td>
                    <td
                      className={`px-5 py-3.5 text-right font-mono tabular-nums ${
                        row.isMe
                          ? 'text-[#1E3F32] dark:text-[#68B894]'
                          : 'text-[#22252A] dark:text-[#F2EFE8]'
                      }`}
                    >
                      {row.minutes} mnt
                    </td>
                    <td
                      className={`px-5 py-3.5 text-right font-mono tabular-nums ${
                        row.isMe
                          ? 'text-[#1E3F32] dark:text-[#68B894]'
                          : 'text-[#22252A] dark:text-[#F2EFE8]'
                      }`}
                    >
                      {row.books}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
