import { useState, useEffect } from 'react';
import { X, Check, ArrowRight, ArrowLeft, LogIn, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { DEMO_USER_ACCOUNT, type UserAccount } from '../data/libraryData';
import { QrCodeSvg } from './QrCodeSvg';

interface OnboardingModalProps {
  isOpen: boolean;
  initialMode?: 'register' | 'login';
  onClose: () => void;
  savedAccount: UserAccount | null;
  onLoginSuccess: (account: UserAccount) => void;
  onRegisterComplete: (account: UserAccount) => void;
}

const GENRE_OPTIONS = [
  'Fiksi & Sastra',
  'Psikologi',
  'Riset & Skripsi',
  'Teknologi & Desain',
  'Sci-Fi',
  'Filosofi & Esai',
];

const DAILY_GOALS = [
  { minutes: 10, label: '10 menit / hari', note: 'Santai saat jeda antar kelas' },
  { minutes: 15, label: '15 menit / hari', note: 'Rekomendasi terbaik untuk menjaga streak' },
  { minutes: 25, label: '25 menit / hari', note: 'Fokus mendalam untuk riset & tugas akhir' },
];

export function OnboardingModal({
  isOpen,
  initialMode = 'register',
  onClose,
  savedAccount,
  onLoginSuccess,
  onRegisterComplete,
}: OnboardingModalProps) {
  const [mode, setMode] = useState<'register' | 'login'>(initialMode);
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Registration form fields
  const [name, setName] = useState('Rani Kusuma');
  const [email, setEmail] = useState('rani.kusuma@ui.ac.id');
  const [phone, setPhone] = useState('0812-8840-2190');
  const [nim, setNim] = useState('2306194821');
  const [campus, setCampus] = useState('Universitas Indonesia');
  const [major, setMajor] = useState('Ilmu Komunikasi · Semester 6');
  const [city, setCity] = useState('Depok, Jawa Barat');
  const [bio, setBio] = useState(
    'Suka baca fiksi urban sepulang kuliah dan lagi menyusun kerangka riset komunikasi digital.'
  );
  const [password, setPassword] = useState('lokapustaka');
  const [showRegPass, setShowRegPass] = useState(false);
  const [genres, setGenres] = useState<string[]>(['Fiksi & Sastra', 'Psikologi']);
  const [dailyGoal, setDailyGoal] = useState(15);
  const [regError, setRegError] = useState<string | null>(null);

  // Login form fields
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPass, setShowLoginPass] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const generatedMemberId = savedAccount?.memberId || 'LP-2026-8419';

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setStep(1);
      setRegError(null);
      setLoginError(null);
      if (savedAccount) {
        setName(savedAccount.name);
        setEmail(savedAccount.email);
        setPhone(savedAccount.phone);
        setNim(savedAccount.nim);
        setCampus(savedAccount.campus);
        setMajor(savedAccount.major);
        setCity(savedAccount.city);
        setBio(savedAccount.bio);
        setGenres(savedAccount.genres);
        setDailyGoal(savedAccount.dailyGoal);
        setLoginIdentifier(savedAccount.email);
        setLoginPassword('');
      } else {
        setLoginIdentifier(DEMO_USER_ACCOUNT.email);
        setLoginPassword('');
      }
    }
  }, [isOpen, initialMode, savedAccount]);

  if (!isOpen) return null;

  const toggleGenre = (genre: string) => {
    setGenres((prev) =>
      prev.includes(genre) ? prev.filter((g) => g !== genre) : [...prev, genre]
    );
  };

  const handleNextStep = () => {
    setRegError(null);
    if (step === 1) {
      if (!name.trim() || !email.trim() || !phone.trim() || !nim.trim() || !campus.trim()) {
        setRegError('Lengkapi nama, email, nomor HP, NIM, dan asal kampus terlebih dahulu.');
        return;
      }
      if (!email.includes('@')) {
        setRegError('Format email belum valid. Gunakan alamat email aktif atau email kampus.');
        return;
      }
      if (password.trim().length < 6) {
        setRegError('Kata sandi minimal 6 karakter.');
        return;
      }
      setStep(2);
      return;
    }
    if (step === 2) {
      if (genres.length === 0) {
        setRegError('Pilih minimal 1 topik bacaan favorit.');
        return;
      }
      setStep(3);
    }
  };

  const handleFinishRegister = () => {
    const nowLabel = new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    }).format(new Date());

    const newAccount: UserAccount = {
      memberId: savedAccount?.memberId || `LP-2026-${Math.floor(1000 + Math.random() * 8999)}`,
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      nim: nim.trim(),
      campus: campus.trim(),
      major: major.trim() || 'Mahasiswa Lintas Jurusan',
      city: city.trim() || 'Indonesia',
      bio: bio.trim() || 'Anggota aktif ruang baca Loka Pustaka.',
      password: password.trim() || 'lokapustaka',
      genres: genres.length > 0 ? genres : ['Fiksi & Sastra'],
      dailyGoal,
      joinedAt: savedAccount?.joinedAt || nowLabel,
      membershipTier: 'Anggota Kampus Terverifikasi',
    };

    onRegisterComplete(newAccount);
    onClose();
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);

    const idTrim = loginIdentifier.trim().toLowerCase();
    const passTrim = loginPassword.trim();

    if (!idTrim || !passTrim) {
      setLoginError('Masukkan email/ID anggota dan kata sandi.');
      return;
    }

    const candidates = savedAccount ? [savedAccount, DEMO_USER_ACCOUNT] : [DEMO_USER_ACCOUNT];
    const matched = candidates.find(
      (acc) =>
        (acc.email.toLowerCase() === idTrim || acc.memberId.toLowerCase() === idTrim) &&
        acc.password === passTrim
    );

    if (!matched) {
      setLoginError(
        'Email/ID anggota atau kata sandi tidak cocok. Coba akun demo atau daftar baru.'
      );
      return;
    }

    onLoginSuccess(matched);
    onClose();
  };

  const handleQuickDemoLogin = () => {
    const target = savedAccount || DEMO_USER_ACCOUNT;
    onLoginSuccess(target);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#22252A]/60 p-4 backdrop-blur-xs"
    >
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-[#E5DFD2] dark:border-[#272D2A] bg-[#F8F5EE] dark:bg-[#141716] p-6 sm:p-8 shadow-xl">
        <div className="flex items-start justify-between gap-4 border-b border-[#E5DFD2] dark:border-[#272D2A] pb-4">
          <div>
            <p className="font-mono text-xs tabular-nums text-[#1E3F32] dark:text-[#68B894]">
              {mode === 'login'
                ? 'Masuk Akun Anggota Loka Pustaka'
                : `Pendaftaran Anggota Baru · Langkah ${step} dari 3`}
            </p>
            <h2
              id="onboarding-title"
              className="mt-1 font-display text-2xl font-bold text-[#22252A] dark:text-[#F2EFE8]"
            >
              {mode === 'login'
                ? 'Masuk ke ruang baca pribadimu'
                : step === 1
                ? 'Lengkapi biodata & kontak anggota'
                : step === 2
                ? 'Bio pembaca & topik favorit'
                : 'Target harian & aktivasi kartu anggota'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal keanggotaan"
            className="rounded-lg p-2 text-[#52565E] dark:text-[#A4ABA8] hover:bg-[#EFEAE0] dark:hover:bg-[#1B201E] transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Mode Switch */}
        <div className="mt-4 flex gap-2 border-b border-[#E5DFD2] dark:border-[#272D2A] pb-3">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setLoginError(null);
            }}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              mode === 'login'
                ? 'bg-[#1E3F32] dark:bg-[#68B894] text-[#F8F5EE] dark:text-[#141716]'
                : 'text-[#52565E] dark:text-[#A4ABA8] hover:bg-[#EFEAE0] dark:hover:bg-[#1B201E]'
            }`}
          >
            Masuk (Login)
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setRegError(null);
            }}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              mode === 'register'
                ? 'bg-[#1E3F32] dark:bg-[#68B894] text-[#F8F5EE] dark:text-[#141716]'
                : 'text-[#52565E] dark:text-[#A4ABA8] hover:bg-[#EFEAE0] dark:hover:bg-[#1B201E]'
            }`}
          >
            Daftar Anggota Baru (3 Langkah)
          </button>
        </div>

        {mode === 'login' ? (
          <form onSubmit={handleLoginSubmit} className="py-5 space-y-4">
            <p className="text-sm text-[#52565E] dark:text-[#A4ABA8]">
              Masuk dengan email kampus atau ID anggota untuk mengakses Rak Saya, Kartu QR Anggota, riwayat peminjaman, dan pesan teman.
            </p>

            {loginError && (
              <div className="flex items-start gap-2 rounded-lg border border-[#A85933]/40 bg-[#C87D55]/15 px-3.5 py-2.5 text-xs text-[#A85933] dark:text-[#E09B76]">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{loginError}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label
                htmlFor="login-identifier"
                className="block text-xs font-medium text-[#22252A] dark:text-[#F2EFE8]"
              >
                Email Kampus / Email Aktif atau ID Anggota
              </label>
              <input
                id="login-identifier"
                type="text"
                value={loginIdentifier}
                onChange={(e) => setLoginIdentifier(e.target.value)}
                placeholder="Misal: rani.kusuma@ui.ac.id atau LP-2026-8419"
                className="w-full rounded-lg border border-[#DCD4C4] dark:border-[#2C3330] bg-[#EFEAE0] dark:bg-[#1B201E] px-3.5 py-2.5 text-sm text-[#22252A] dark:text-[#F2EFE8] focus:border-[#1E3F32] dark:focus:border-[#68B894] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="login-password"
                className="block text-xs font-medium text-[#22252A] dark:text-[#F2EFE8]"
              >
                Kata Sandi
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showLoginPass ? 'text' : 'password'}
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Masukkan kata sandi..."
                  className="w-full rounded-lg border border-[#DCD4C4] dark:border-[#2C3330] bg-[#EFEAE0] dark:bg-[#1B201E] px-3.5 py-2.5 pr-10 text-sm text-[#22252A] dark:text-[#F2EFE8] focus:border-[#1E3F32] dark:focus:border-[#68B894] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowLoginPass((v) => !v)}
                  aria-label={showLoginPass ? 'Sembunyikan sandi' : 'Lihat sandi'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#52565E] hover:text-[#22252A] dark:hover:text-[#F2EFE8]"
                >
                  {showLoginPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <p className="text-[11px] text-[#52565E] dark:text-[#A4ABA8]">
                Akun simulasi: <span className="font-mono">rani.kusuma@ui.ac.id</span> · Sandi:{' '}
                <span className="font-mono">lokapustaka</span>
              </p>
            </div>

            {/* Saved/Demo quick account card */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2DCCE] dark:border-[#272D2A] bg-[#EFEAE0] dark:bg-[#1B201E] p-4 text-xs">
              <div className="min-w-0">
                <p className="font-semibold text-[#22252A] dark:text-[#F2EFE8]">
                  {savedAccount ? `Akun tersimpan: ${savedAccount.name}` : `Akun Demo: ${DEMO_USER_ACCOUNT.name}`}
                </p>
                <p className="mt-0.5 text-[#52565E] dark:text-[#A4ABA8] truncate">
                  {(savedAccount || DEMO_USER_ACCOUNT).email} · NIM {(savedAccount || DEMO_USER_ACCOUNT).nim}
                </p>
              </div>
              <button
                type="button"
                onClick={handleQuickDemoLogin}
                className="rounded-lg border border-[#1E3F32]/40 dark:border-[#68B894]/40 px-3 py-1.5 font-semibold text-[#1E3F32] dark:text-[#68B894] hover:bg-[#1E3F32]/10 transition-colors shrink-0"
              >
                Masuk Cepat
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => setMode('register')}
                className="text-xs font-semibold text-[#1E3F32] dark:text-[#68B894] hover:underline"
              >
                Belum punya kartu anggota? Daftar sekarang →
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-lg bg-[#C87D55] hover:bg-[#B86D45] px-5 py-2.5 text-sm font-semibold text-[#1E2024] transition-colors"
              >
                <LogIn className="h-4 w-4" />
                <span>Masuk Akun</span>
              </button>
            </div>
          </form>
        ) : (
          <>
            <div className="py-5">
              {regError && (
                <div className="mb-4 flex items-start gap-2 rounded-lg border border-[#A85933]/40 bg-[#C87D55]/15 px-3.5 py-2.5 text-xs text-[#A85933] dark:text-[#E09B76]">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{regError}</span>
                </div>
              )}

              {step === 1 && (
                <div className="space-y-4">
                  <p className="text-sm text-[#52565E] dark:text-[#A4ABA8]">
                    Isi biodata mahasiswa secara lengkap untuk verifikasi keanggotaan, bukti peminjaman fisik di Perpus Pusat, dan kartu anggota digitalmu.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="space-y-1.5">
                      <label htmlFor="ob-name" className="block text-xs font-medium text-[#22252A] dark:text-[#F2EFE8]">
                        Nama Lengkap
                      </label>
                      <input
                        id="ob-name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full rounded-lg border border-[#DCD4C4] dark:border-[#2C3330] bg-[#EFEAE0] dark:bg-[#1B201E] px-3.5 py-2 text-sm text-[#22252A] dark:text-[#F2EFE8] focus:border-[#1E3F32] focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="ob-nim" className="block text-xs font-medium text-[#22252A] dark:text-[#F2EFE8]">
                        NIM / Nomor Induk Mahasiswa
                      </label>
                      <input
                        id="ob-nim"
                        type="text"
                        value={nim}
                        onChange={(e) => setNim(e.target.value)}
                        className="w-full rounded-lg border border-[#DCD4C4] dark:border-[#2C3330] bg-[#EFEAE0] dark:bg-[#1B201E] px-3.5 py-2 font-mono text-sm text-[#22252A] dark:text-[#F2EFE8] focus:border-[#1E3F32] focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="ob-email" className="block text-xs font-medium text-[#22252A] dark:text-[#F2EFE8]">
                        Email Kampus / Aktif
                      </label>
                      <input
                        id="ob-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full rounded-lg border border-[#DCD4C4] dark:border-[#2C3330] bg-[#EFEAE0] dark:bg-[#1B201E] px-3.5 py-2 text-sm text-[#22252A] dark:text-[#F2EFE8] focus:border-[#1E3F32] focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="ob-phone" className="block text-xs font-medium text-[#22252A] dark:text-[#F2EFE8]">
                        Nomor HP / WhatsApp
                      </label>
                      <input
                        id="ob-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="0812-xxxx-xxxx"
                        className="w-full rounded-lg border border-[#DCD4C4] dark:border-[#2C3330] bg-[#EFEAE0] dark:bg-[#1B201E] px-3.5 py-2 font-mono text-sm text-[#22252A] dark:text-[#F2EFE8] focus:border-[#1E3F32] focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="ob-campus" className="block text-xs font-medium text-[#22252A] dark:text-[#F2EFE8]">
                        Asal Kampus / Perguruan Tinggi
                      </label>
                      <input
                        id="ob-campus"
                        type="text"
                        value={campus}
                        onChange={(e) => setCampus(e.target.value)}
                        className="w-full rounded-lg border border-[#DCD4C4] dark:border-[#2C3330] bg-[#EFEAE0] dark:bg-[#1B201E] px-3.5 py-2 text-sm text-[#22252A] dark:text-[#F2EFE8] focus:border-[#1E3F32] focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="ob-major" className="block text-xs font-medium text-[#22252A] dark:text-[#F2EFE8]">
                        Fakultas / Jurusan & Semester
                      </label>
                      <input
                        id="ob-major"
                        type="text"
                        value={major}
                        onChange={(e) => setMajor(e.target.value)}
                        className="w-full rounded-lg border border-[#DCD4C4] dark:border-[#2C3330] bg-[#EFEAE0] dark:bg-[#1B201E] px-3.5 py-2 text-sm text-[#22252A] dark:text-[#F2EFE8] focus:border-[#1E3F32] focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="ob-city" className="block text-xs font-medium text-[#22252A] dark:text-[#F2EFE8]">
                        Kota / Domisili
                      </label>
                      <input
                        id="ob-city"
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="w-full rounded-lg border border-[#DCD4C4] dark:border-[#2C3330] bg-[#EFEAE0] dark:bg-[#1B201E] px-3.5 py-2 text-sm text-[#22252A] dark:text-[#F2EFE8] focus:border-[#1E3F32] focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="ob-pass" className="block text-xs font-medium text-[#22252A] dark:text-[#F2EFE8]">
                        Kata Sandi Akun
                      </label>
                      <div className="relative">
                        <input
                          id="ob-pass"
                          type={showRegPass ? 'text' : 'password'}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="w-full rounded-lg border border-[#DCD4C4] dark:border-[#2C3330] bg-[#EFEAE0] dark:bg-[#1B201E] px-3.5 py-2 pr-10 text-sm text-[#22252A] dark:text-[#F2EFE8] focus:border-[#1E3F32] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setShowRegPass((v) => !v)}
                          aria-label={showRegPass ? 'Sembunyikan sandi' : 'Lihat sandi'}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#52565E] hover:text-[#22252A] dark:hover:text-[#F2EFE8]"
                        >
                          {showRegPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-5">
                  <div className="space-y-1.5">
                    <label htmlFor="ob-bio" className="block text-xs font-medium text-[#22252A] dark:text-[#F2EFE8]">
                      Bio Singkat Pembaca (tampil di profilmu)
                    </label>
                    <textarea
                      id="ob-bio"
                      rows={2}
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      placeholder="Ceritakan sedikit genre kesukaan atau topik skripsimu..."
                      className="w-full rounded-lg border border-[#DCD4C4] dark:border-[#2C3330] bg-[#EFEAE0] dark:bg-[#1B201E] p-3 text-sm text-[#22252A] dark:text-[#F2EFE8] focus:border-[#1E3F32] focus:outline-none"
                    />
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-medium text-[#22252A] dark:text-[#F2EFE8]">
                      Pilih minimal dua topik favorit agar beranda langsung terkurasi:
                    </p>
                    <div className="grid grid-cols-2 gap-2.5">
                      {GENRE_OPTIONS.map((genre) => {
                        const active = genres.includes(genre);
                        return (
                          <button
                            key={genre}
                            type="button"
                            onClick={() => toggleGenre(genre)}
                            className={`flex items-center justify-between rounded-lg border px-4 py-3 text-left text-sm font-medium transition-colors ${
                              active
                                ? 'border-[#1E3F32] dark:border-[#68B894] bg-[#1E3F32]/10 dark:bg-[#68B894]/15 text-[#1E3F32] dark:text-[#68B894]'
                                : 'border-[#DCD4C4] dark:border-[#2C3330] bg-[#EFEAE0] dark:bg-[#1B201E] text-[#22252A] dark:text-[#F2EFE8]'
                            }`}
                          >
                            <span>{genre}</span>
                            {active && <Check className="h-4 w-4 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-5">
                  <div className="space-y-2">
                    {DAILY_GOALS.map((g) => (
                      <button
                        key={g.minutes}
                        type="button"
                        onClick={() => setDailyGoal(g.minutes)}
                        className={`flex w-full items-center justify-between rounded-lg border px-4 py-3 text-left transition-colors ${
                          dailyGoal === g.minutes
                            ? 'border-[#1E3F32] dark:border-[#68B894] bg-[#1E3F32]/10 dark:bg-[#68B894]/15'
                            : 'border-[#DCD4C4] dark:border-[#2C3330] bg-[#EFEAE0] dark:bg-[#1B201E]'
                        }`}
                      >
                        <div>
                          <p className="text-sm font-semibold text-[#22252A] dark:text-[#F2EFE8]">
                            {g.label}
                          </p>
                          <p className="text-xs text-[#52565E] dark:text-[#A4ABA8]">{g.note}</p>
                        </div>
                        {dailyGoal === g.minutes && (
                          <Check className="h-4 w-4 text-[#1E3F32] dark:text-[#68B894]" />
                        )}
                      </button>
                    ))}
                  </div>

                  {/* Digital Library Card Preview in Deep Forest Green */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-[#1E3F32] bg-[#1E3F32] p-5 text-[#F8F5EE]">
                    <div className="min-w-0 space-y-1">
                      <p className="font-display text-xs font-semibold opacity-80">
                        Kartu Anggota Loka Pustaka · {generatedMemberId}
                      </p>
                      <p className="font-display text-xl font-bold truncate">
                        {name || 'Mahasiswa'}
                      </p>
                      <p className="text-xs opacity-90 truncate">
                        NIM {nim} · {campus}
                      </p>
                      <p className="text-xs opacity-80 truncate">
                        {email} · {phone}
                      </p>
                      <p className="mt-2 border-t border-white/15 pt-2 text-[11px] opacity-90">
                        {city} · Target {dailyGoal} mnt/hari
                      </p>
                    </div>
                    <QrCodeSvg value={`${generatedMemberId}:${nim}:${name}`} size={86} className="shrink-0 self-start sm:self-center" />
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-[#E5DFD2] dark:border-[#272D2A] pt-4">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={() => {
                    setRegError(null);
                    setStep((s) => (s === 3 ? 2 : 1));
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium text-[#22252A] dark:text-[#F2EFE8] hover:bg-[#EFEAE0] dark:hover:bg-[#1B201E] transition-colors"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Kembali</span>
                </button>
              ) : (
                <span className="text-xs text-[#52565E] dark:text-[#A4ABA8]">
                  Gratis untuk mahasiswa & umum
                </span>
              )}

              {step < 3 ? (
                <button
                  type="button"
                  onClick={handleNextStep}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#C87D55] hover:bg-[#B86D45] px-5 py-2.5 text-sm font-semibold text-[#1E2024] transition-colors"
                >
                  <span>Lanjut</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleFinishRegister}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#C87D55] hover:bg-[#B86D45] px-5 py-2.5 text-sm font-semibold text-[#1E2024] transition-colors"
                >
                  <span>Aktifkan Kartu Anggota</span>
                  <Check className="h-4 w-4" />
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
