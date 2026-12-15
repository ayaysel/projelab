import { useState } from 'react';
import { CheckCircle2, KeyRound, ShieldCheck, X } from 'lucide-react';
import { STUDENT_AVATARS } from '../data/programs.ts';
import { apiFetch, setSessionToken } from '../lib/api.ts';
import { signInWithGoogle } from '../lib/firebase.ts';
import { isStandaloneMode } from '../lib/standalone-api.ts';
import type { UserProfile } from '../types/app.ts';

interface AuthModalProps {
  initialTab: 'student' | 'teacher' | 'admin';
  adminSetupRequired: boolean;
  onClose: () => void;
  onSuccess: (user: UserProfile) => void;
}

const INTEREST_OPTIONS = [
  'Robotik ve Kodlama',
  'Yapay Zekâ',
  'Çevre ve İklim',
  'Uzay ve Havacılık',
  'Biyoloji ve Sağlık',
  'Matematik ve Fizik',
  'Tarih ve Kültür',
  'Sosyal İnovasyon',
];

const PROGRAM_OPTIONS = [
  'TÜBİTAK 2204-A',
  'TÜBİTAK 2204-B',
  'TEKNOFEST',
  'Erasmus+ KA122-SCH',
  'Erasmus+ KA210-SCH',
  'eTwinning',
];

export function AuthModal({ initialTab, adminSetupRequired, onClose, onSuccess }: AuthModalProps) {
  const [roleTab, setRoleTab] = useState<'student' | 'teacher' | 'admin'>(initialTab);
  const [mode, setMode] = useState<'login' | 'register' | 'recover'>('login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [issuedRecoveryCode, setIssuedRecoveryCode] = useState<string | null>(null);
  const [pendingUser, setPendingUser] = useState<UserProfile | null>(null);

  // Login / Recover fields
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [passwordRepeat, setPasswordRepeat] = useState('');
  const [recoveryCode, setRecoveryCode] = useState('');

  // Student register fields (KVKK safe: NO real name, NO TC, NO phone, NO address)
  const [ageGroup, setAgeGroup] = useState<'7-10' | '11-13' | '14-16' | '17-19'>('11-13');
  const [educationLevel, setEducationLevel] = useState('Ortaokul');
  const [avatar, setAvatar] = useState('owl');
  const [interests, setInterests] = useState<string[]>(['Robotik ve Kodlama']);
  const [parentConsent, setParentConsent] = useState(false);

  // Teacher register fields
  const [teacherName, setTeacherName] = useState('');
  const [teacherEmail, setTeacherEmail] = useState('');
  const [branch, setBranch] = useState('');
  const [institutionName, setInstitutionName] = useState('');
  const [country, setCountry] = useState('Türkiye');
  const [projectExperience, setProjectExperience] = useState('Başlangıç');
  const [preferredPrograms, setPreferredPrograms] = useState<string[]>(['TÜBİTAK 2204-B', 'eTwinning']);
  const [isInstitutionAdmin, setIsInstitutionAdmin] = useState(false);

  // Admin fields
  const [adminPasscode, setAdminPasscode] = useState('');

  const toggleItem = (list: string[], value: string, setter: (v: string[]) => void) => {
    setter(list.includes(value) ? list.filter((i) => i !== value) : [...list, value]);
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    if (isStandaloneMode()) {
      setError('GitHub Pages statik sürümünde Google ile giriş yerine doğrudan takma ad, e-posta veya yönetici sekmesinden giriş yapabilirsiniz.');
      return;
    }
    setLoading(true);
    try {
      const cred = await signInWithGoogle();
      const idToken = await cred.user.getIdToken();
      setSessionToken(null); // Use live Firebase ID token
      const data = await apiFetch<{ user: UserProfile }>('/api/auth/me', {
        headers: { Authorization: `Bearer ${idToken}` },
      });
      onSuccess(data.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google ile giriş tamamlanamadı.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const data = await apiFetch<{ token: string; user: UserProfile }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ identifier, password }),
      });
      setSessionToken(data.token);
      onSuccess(data.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Giriş yapılamadı.');
    } finally {
      setLoading(false);
    }
  };

  const handleStudentRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password !== passwordRepeat) {
      setError('Şifreler birbiriyle eşleşmiyor.');
      return;
    }
    setLoading(true);
    try {
      const data = await apiFetch<{ token: string; user: UserProfile; recoveryCode: string }>(
        '/api/auth/register-student',
        {
          method: 'POST',
          body: JSON.stringify({
            username: identifier,
            password,
            ageGroup,
            educationLevel,
            avatar,
            interests,
            parentConsent,
          }),
        },
      );
      setSessionToken(data.token);
      setIssuedRecoveryCode(data.recoveryCode);
      setPendingUser(data.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Kayıt oluşturulamadı.');
    } finally {
      setLoading(false);
    }
  };

  const handleTeacherRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password !== passwordRepeat) {
      setError('Şifreler birbiriyle eşleşmiyor.');
      return;
    }
    setLoading(true);
    try {
      const data = await apiFetch<{ token: string; user: UserProfile; recoveryCode: string }>(
        '/api/auth/register-teacher',
        {
          method: 'POST',
          body: JSON.stringify({
            displayName: teacherName,
            email: teacherEmail,
            password,
            branch,
            educationLevel,
            institutionName,
            country,
            projectExperience,
            interests,
            preferredPrograms,
            isInstitutionAdmin,
          }),
        },
      );
      setSessionToken(data.token);
      setIssuedRecoveryCode(data.recoveryCode);
      setPendingUser(data.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Öğretmen kaydı tamamlanamadı.');
    } finally {
      setLoading(false);
    }
  };

  const handleRecover = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);
    try {
      const data = await apiFetch<{ message: string }>('/api/auth/recover-password', {
        method: 'POST',
        body: JSON.stringify({ identifier, recoveryCode, newPassword: password }),
      });
      setInfo(data.message);
      setMode('login');
      setPassword('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Kurtarma işlemi başarısız.');
    } finally {
      setLoading(false);
    }
  };

  const handleAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const endpoint = adminSetupRequired ? '/api/auth/admin-bootstrap' : '/api/auth/admin-login';
      const body = adminSetupRequired ? { password: adminPasscode } : { passcode: adminPasscode };
      const data = await apiFetch<{ token: string; user: UserProfile }>(endpoint, {
        method: 'POST',
        body: JSON.stringify(body),
      });
      setSessionToken(data.token);
      onSuccess(data.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Yönetici doğrulaması başarısız.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden my-8">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              ProjeLab Hesap Erişimi
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Öğrenci, öğretmen ve yönetici rolleri ayrı güvenli alanlarda korunur.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Recovery Code Confirmation Screen after Registration */}
        {issuedRecoveryCode && pendingUser ? (
          <div className="p-6 space-y-5">
            <div className="flex items-start gap-3 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800">
              <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h3 className="font-semibold text-emerald-950 dark:text-emerald-100">
                  Hesabınız başarıyla oluşturuldu!
                </h3>
                <p className="text-sm text-emerald-900 dark:text-emerald-200">
                  Kişisel telefon veya kimlik bilgisi almadığımız için şifrenizi unutursanız aşağıdaki{' '}
                  <strong>tek seferlik kurtarma kodunu</strong> güvenli bir yere not edin:
                </p>
              </div>
            </div>
            <div className="p-4 rounded-xl bg-slate-100 dark:bg-slate-800 text-center">
              <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">Güvenli Kurtarma Kodunuz</div>
              <div className="font-mono-tabular text-2xl font-bold tracking-wider text-slate-900 dark:text-white">
                {issuedRecoveryCode}
              </div>
            </div>
            <button
              type="button"
              onClick={() => onSuccess(pendingUser)}
              className="w-full py-3 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-semibold cursor-pointer"
            >
              Kodumu Kaydettim, Çalışma Panelime Git
            </button>
          </div>
        ) : (
          <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
            {/* Role Selector Tabs */}
            <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl text-sm font-medium">
              {(
                [
                  ['student', 'Öğrenci Girişi'],
                  ['teacher', 'Öğretmen Girişi'],
                  ['admin', 'Yönetici Girişi'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setRoleTab(id);
                    setError(null);
                    setInfo(null);
                  }}
                  className={`py-2 px-3 rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    roleTab === id
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-sm text-rose-800 dark:text-rose-200">
                {error}
              </div>
            )}
            {info && (
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-sm text-emerald-800 dark:text-emerald-200">
                {info}
              </div>
            )}

            {/* ADMIN TAB */}
            {roleTab === 'admin' && (
              <div className="space-y-4">
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 space-y-1">
                  <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-blue-600" />
                    Doğrulanmış Yönetici Erişimi
                  </div>
                  <p>
                    {adminSetupRequired
                      ? 'İlk kurulum: Platform yöneticisi parolanızı belirleyerek yönetici panelini etkinleştirin (veya yetkili Google hesabınızla giriş yapın).'
                      : 'Yönetici parolanızla veya doğrulanmış yetkili Google hesabınızla giriş yapabilirsiniz.'}
                  </p>
                </div>

                <form onSubmit={handleAdminSubmit} className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      {adminSetupRequired ? 'Yeni Yönetici Parolası Belirle (en az 8 karakter)' : 'Yönetici Parolası'}
                    </label>
                    <input
                      type="password"
                      required
                      minLength={adminSetupRequired ? 8 : 1}
                      value={adminPasscode}
                      onChange={(e) => setAdminPasscode(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                      placeholder="••••••••"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-2.5 rounded-xl bg-slate-900 dark:bg-blue-700 hover:opacity-95 text-white font-semibold text-sm cursor-pointer disabled:opacity-50"
                  >
                    {loading
                      ? 'Doğrulanıyor...'
                      : adminSetupRequired
                        ? 'Yönetici Parolasını Tanımla ve Giriş Yap'
                        : 'Yönetici Girişi Yap'}
                  </button>
                </form>

                <div className="relative text-center text-xs text-slate-400">
                  <span className="bg-white dark:bg-slate-900 px-2">veya yetkili hesap ile</span>
                </div>

                <button
                  type="button"
                  disabled={loading}
                  onClick={handleGoogleSignIn}
                  className="w-full py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-medium text-slate-800 dark:text-slate-100 cursor-pointer"
                >
                  Google ile Doğrulanmış Yönetici Girişi
                </button>
              </div>
            )}

            {/* STUDENT & TEACHER TABS */}
            {roleTab !== 'admin' && (
              <>
                <div className="flex items-center gap-4 text-sm border-b border-slate-200 dark:border-slate-800 pb-2">
                  <button
                    type="button"
                    onClick={() => setMode('login')}
                    className={`font-semibold pb-1 cursor-pointer ${
                      mode === 'login'
                        ? 'text-blue-700 dark:text-blue-400 border-b-2 border-blue-700'
                        : 'text-slate-500'
                    }`}
                  >
                    Giriş Yap
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('register')}
                    className={`font-semibold pb-1 cursor-pointer ${
                      mode === 'register'
                        ? 'text-blue-700 dark:text-blue-400 border-b-2 border-blue-700'
                        : 'text-slate-500'
                    }`}
                  >
                    Yeni Hesap Oluştur
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('recover')}
                    className={`font-semibold pb-1 ml-auto text-xs cursor-pointer ${
                      mode === 'recover' ? 'text-blue-700 dark:text-blue-400' : 'text-slate-500'
                    }`}
                  >
                    Şifremi Unuttum
                  </button>
                </div>

                {roleTab === 'teacher' && mode === 'login' && (
                  <button
                    type="button"
                    disabled={loading}
                    onClick={handleGoogleSignIn}
                    className="w-full py-2.5 rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50/60 dark:bg-blue-950/30 hover:bg-blue-50 text-sm font-semibold text-blue-900 dark:text-blue-200 cursor-pointer"
                  >
                    Google Hesabı ile Doğrulanmış Öğretmen Girişi
                  </button>
                )}

                {mode === 'login' && (
                  <form onSubmit={handleLogin} className="space-y-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        {roleTab === 'student' ? 'Takma Ad / Kullanıcı Adı' : 'E-posta Adresi'}
                      </label>
                      <input
                        type={roleTab === 'teacher' ? 'email' : 'text'}
                        required
                        value={identifier}
                        onChange={(e) => setIdentifier(e.target.value)}
                        placeholder={roleTab === 'student' ? 'ornek: yildiz_kasifi' : 'ornek@okul.edu.tr'}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Şifre</label>
                      <input
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-semibold text-sm cursor-pointer disabled:opacity-50"
                    >
                      {loading ? 'Giriş yapılıyor...' : 'Oturum Aç'}
                    </button>
                  </form>
                )}

                {mode === 'recover' && (
                  <form onSubmit={handleRecover} className="space-y-3">
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs text-slate-600 dark:text-slate-300 flex items-start gap-2">
                      <KeyRound className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                      <span>Kayıt sırasında aldığınız güvenli kurtarma koduyla şifrenizi yenileyebilirsiniz.</span>
                    </div>
                    <input
                      type="text"
                      required
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="Takma ad veya e-posta"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                    />
                    <input
                      type="text"
                      required
                      value={recoveryCode}
                      onChange={(e) => setRecoveryCode(e.target.value)}
                      placeholder="Kurtarma Kodu (örn. KURTAR-A1B2C3)"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-mono-tabular"
                    />
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Yeni şifre (en az 6 karakter)"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                    />
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-semibold text-sm cursor-pointer"
                    >
                      Şifremi Güncelle
                    </button>
                  </form>
                )}

                {mode === 'register' && roleTab === 'student' && (
                  <form onSubmit={handleStudentRegister} className="space-y-4">
                    <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-xs text-blue-900 dark:text-blue-200">
                      <strong>KVKK Çocuk Güvenliği:</strong> Gerçek ad-soyad, T.C. kimlik, telefon, adres veya yüz fotoğrafı istenmez. Yalnızca takma ad kullanın.
                    </div>
                    <div className="grid sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium mb-1">Takma Ad (Kullanıcı Adı)</label>
                        <input
                          type="text"
                          required
                          value={identifier}
                          onChange={(e) => setIdentifier(e.target.value)}
                          placeholder="bilim_kasifi03"
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium mb-1">Yaş Aralığı</label>
                        <select
                          value={ageGroup}
                          onChange={(e) => {
                            const val = e.target.value as '7-10' | '11-13' | '14-16' | '17-19';
                            setAgeGroup(val);
                            setEducationLevel(
                              val === '7-10' ? 'İlkokul' : val === '11-13' ? 'Ortaokul' : val === '14-16' ? 'Lise' : 'Lise / İleri Düzey',
                            );
                          }}
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                        >
                          <option value="7-10">7–10 Yaş (İlkokul)</option>
                          <option value="11-13">11–13 Yaş (Ortaokul)</option>
                          <option value="14-16">14–16 Yaş (Lise)</option>
                          <option value="17-19">17–19 Yaş (İleri Düzey)</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium mb-1">Şifre</label>
                        <input
                          type="password"
                          required
                          minLength={6}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium mb-1">Şifre Tekrar</label>
                        <input
                          type="password"
                          required
                          minLength={6}
                          value={passwordRepeat}
                          onChange={(e) => setPasswordRepeat(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium mb-1.5">Avatar Seçimi</label>
                      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                        {STUDENT_AVATARS.map((av) => (
                          <button
                            key={av.id}
                            type="button"
                            onClick={() => setAvatar(av.id)}
                            className={`p-2 rounded-xl border text-center transition-colors cursor-pointer ${
                              avatar === av.id
                                ? 'border-blue-600 ring-2 ring-blue-600/20 bg-blue-50/50 dark:bg-blue-950/30'
                                : 'border-slate-200 dark:border-slate-700'
                            }`}
                          >
                            <div className={`w-8 h-8 mx-auto rounded-full flex items-center justify-center font-bold text-sm ${av.color}`}>
                              {av.symbol}
                            </div>
                            <div className="text-[11px] mt-1 truncate">{av.label.split(' ')[0]}</div>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium mb-1.5">İlgi Alanların</label>
                      <div className="flex flex-wrap gap-1.5">
                        {INTEREST_OPTIONS.map((item) => (
                          <button
                            key={item}
                            type="button"
                            onClick={() => toggleItem(interests, item, setInterests)}
                            className={`px-2.5 py-1.5 rounded-lg text-xs border transition-colors cursor-pointer ${
                              interests.includes(item)
                                ? 'bg-blue-700 text-white border-blue-700'
                                : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            {item}
                          </button>
                        ))}
                      </div>
                    </div>

                    <label className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={parentConsent}
                        onChange={(e) => setParentConsent(e.target.checked)}
                        className="mt-0.5"
                      />
                      <span>
                        Velimin / yasal vasimin bilgisi ve onayı ile ProjeLab aydınlatma metnini kabul ediyorum
                        {(ageGroup === '7-10' || ageGroup === '11-13') && ' (14 yaş altı zorunludur).'}
                      </span>
                    </label>

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-semibold text-sm cursor-pointer disabled:opacity-50"
                    >
                      {loading ? 'Hesap oluşturuluyor...' : 'Öğrenci Hesabımı Oluştur'}
                    </button>
                  </form>
                )}

                {mode === 'register' && roleTab === 'teacher' && (
                  <form onSubmit={handleTeacherRegister} className="space-y-3">
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300">
                      Kişisel ve kurumsal bilgileriniz varsayılan olarak diğer kullanıcılara gizli tutulur.
                    </div>
                    <div className="grid sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium mb-1">Ad Soyad / Görünen Ad</label>
                        <input
                          type="text"
                          required
                          value={teacherName}
                          onChange={(e) => setTeacherName(e.target.value)}
                          placeholder="Ayşe Yılmaz"
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium mb-1">E-posta Adresi</label>
                        <input
                          type="email"
                          required
                          value={teacherEmail}
                          onChange={(e) => setTeacherEmail(e.target.value)}
                          placeholder="ogretmen@meb.k12.tr"
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                        />
                      </div>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium mb-1">Şifre</label>
                        <input
                          type="password"
                          required
                          minLength={6}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium mb-1">Şifre Tekrar</label>
                        <input
                          type="password"
                          required
                          minLength={6}
                          value={passwordRepeat}
                          onChange={(e) => setPasswordRepeat(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                        />
                      </div>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium mb-1">Branş</label>
                        <input
                          type="text"
                          required
                          value={branch}
                          onChange={(e) => setBranch(e.target.value)}
                          placeholder="Fen Bilimleri / Bilişim / İngilizce"
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium mb-1">Görev Yapılan Kurum</label>
                        <input
                          type="text"
                          required
                          value={institutionName}
                          onChange={(e) => setInstitutionName(e.target.value)}
                          placeholder="Atatürk Ortaokulu / Fen Lisesi"
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                        />
                      </div>
                    </div>
                    <div className="grid sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs font-medium mb-1">Kademe</label>
                        <select
                          value={educationLevel}
                          onChange={(e) => setEducationLevel(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                        >
                          <option>İlkokul</option>
                          <option>Ortaokul</option>
                          <option>Lise</option>
                          <option>BİLSEM / Çoklu</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium mb-1">Ülke</label>
                        <input
                          type="text"
                          value={country}
                          onChange={(e) => setCountry(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium mb-1">Proje Deneyimi</label>
                        <select
                          value={projectExperience}
                          onChange={(e) => setProjectExperience(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                        >
                          <option>İlk Kez Başlıyorum</option>
                          <option>1–3 Proje Deneyimi</option>
                          <option>Deneyimli Koordinatör</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">İlgilenilen Proje Programları</label>
                      <div className="flex flex-wrap gap-1.5">
                        {PROGRAM_OPTIONS.map((p) => (
                          <button
                            key={p}
                            type="button"
                            onClick={() => toggleItem(preferredPrograms, p, setPreferredPrograms)}
                            className={`px-2.5 py-1 rounded-lg text-xs border cursor-pointer ${
                              preferredPrograms.includes(p)
                                ? 'bg-slate-900 dark:bg-blue-700 text-white border-slate-900 dark:border-blue-700'
                                : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            {p}
                          </button>
                        ))}
                      </div>
                    </div>
                    <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isInstitutionAdmin}
                        onChange={(e) => setIsInstitutionAdmin(e.target.checked)}
                      />
                      <span>Okul yöneticisi / kurum proje koordinatörü görünümünü de aç</span>
                    </label>
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full py-2.5 rounded-xl bg-slate-900 dark:bg-blue-700 hover:opacity-95 text-white font-semibold text-sm cursor-pointer disabled:opacity-50"
                    >
                      {loading ? 'Kaydediliyor...' : 'Öğretmen Hesabımı Oluştur'}
                    </button>
                  </form>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
