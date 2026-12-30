import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Compass, Eye, EyeOff, Lock, Mail, MapPin, Phone, ShieldCheck, UserRound } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { TopBar } from '../components/layout/TopBar';
import { SegmentedControl } from '../components/ui/SegmentedControl';
import { Button } from '../components/ui/Button';
import { Checkbox, Textbox } from '../components/ui/Inputs';
import { isValidEmail, normalizePhone } from '../utils/format';

export function AuthPage() {
  const { loginDemo, registerUser, switchRole } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const returnTo = location.state?.from || '/';

  const [mode, setMode] = useState('login');
  const [showPass, setShowPass] = useState(false);

  // Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginErrors, setLoginErrors] = useState({});

  // Register state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [campus, setCampus] = useState('');
  const [password, setPassword] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [regErrors, setRegErrors] = useState({});

  const handleLogin = (e) => {
    e.preventDefault();
    const errs = {};
    if (!loginEmail.trim()) errs.email = 'Email wajib diisi.';
    else if (!isValidEmail(loginEmail)) errs.email = 'Format email belum valid (contoh: nama@kampus.ac.id).';
    if (!loginPassword) errs.password = 'Kata sandi wajib diisi.';
    else if (loginPassword.length < 6) errs.password = 'Kata sandi minimal 6 karakter.';
    setLoginErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const user = loginDemo(loginEmail);
    navigate(user.role === 'admin' ? '/admin' : returnTo, { replace: true });
  };

  const handleRegister = (e) => {
    e.preventDefault();
    const errs = {};
    if (name.trim().length < 3) errs.name = 'Nama lengkap minimal 3 karakter.';
    if (!email.trim()) errs.email = 'Email wajib diisi.';
    else if (!isValidEmail(email)) errs.email = 'Format email belum valid.';
    const cleanPhone = normalizePhone(phone);
    if (cleanPhone.length < 10) errs.phone = 'Masukkan nomor HP aktif yang valid (minimal 10 digit).';
    if (password.length < 6) errs.password = 'Kata sandi minimal 6 karakter.';
    if (!agreeTerms) errs.agree = 'Harap setujui ketentuan privasi Balik.in.';
    setRegErrors(errs);
    if (Object.keys(errs).length > 0) return;

    registerUser({ name, email, phone, campus });
    navigate(returnTo, { replace: true });
  };

  return (
    <div className="flex-1 flex flex-col bg-surface overflow-hidden">
      <TopBar title={mode === 'login' ? 'Masuk ke Balik.in' : 'Daftar Akun Baru'} showBack showMenu={false} />

      <div className="flex-1 overflow-y-auto px-5 py-5 mobile-scroll">
        {/* Identitas Brand */}
        <div className="flex flex-col items-center text-center mb-5">
          <div className="w-14 h-14 rounded-2xl bg-brand-700 text-white flex items-center justify-center shadow-sm mb-3">
            <Compass className="w-7 h-7" aria-hidden="true" />
          </div>
          <h2 className="text-lg font-extrabold text-slate-900">Yang hilang, bisa balik.</h2>
          <p className="text-xs text-slate-500 mt-1">
            Masuk untuk melapor, mengklaim barang, dan chat secara aman.
          </p>
        </div>

        <SegmentedControl
          value={mode}
          onChange={setMode}
          className="mb-5"
          options={[
            { value: 'login', label: 'Masuk' },
            { value: 'register', label: 'Daftar' },
          ]}
        />

        {mode === 'login' ? (
          <form onSubmit={handleLogin} noValidate className="space-y-3.5">
            <Textbox
              id="login-email"
              label="Email Kampus atau Pribadi"
              type="email"
              required
              placeholder="nadia.r@student.ulm.ac.id"
              leftIcon={Mail}
              value={loginEmail}
              onChange={(e) => {
                setLoginEmail(e.target.value);
                if (loginErrors.email) setLoginErrors((p) => ({ ...p, email: '' }));
              }}
              error={loginErrors.email}
            />
            <Textbox
              id="login-password"
              label="Kata Sandi"
              type={showPass ? 'text' : 'password'}
              required
              placeholder="Minimal 6 karakter"
              leftIcon={Lock}
              value={loginPassword}
              onChange={(e) => {
                setLoginPassword(e.target.value);
                if (loginErrors.password) setLoginErrors((p) => ({ ...p, password: '' }));
              }}
              error={loginErrors.password}
              rightSlot={
                <button
                  type="button"
                  onClick={() => setShowPass((s) => !s)}
                  aria-label={showPass ? 'Sembunyikan sandi' : 'Tampilkan sandi'}
                  className="p-2 text-slate-500 hover:text-slate-800"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              }
            />

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setLoginEmail('nadia.r@student.ulm.ac.id')}
                className="text-xs font-semibold text-brand-700 hover:underline py-1"
              >
                Lupa kata sandi? Isi email demo
              </button>
            </div>

            <Button type="submit" fullWidth size="lg">
              Masuk Sekarang
            </Button>

            {/* Akses cepat demo */}
            <div className="pt-4 mt-4 border-t border-slate-200">
              <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider text-center mb-2.5">
                Akses Cepat untuk Demo UAS
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    switchRole('member');
                    navigate(returnTo, { replace: true });
                  }}
                >
                  <UserRound className="w-4 h-4 text-brand-700" />
                  <span>Demo Member</span>
                </Button>
                <Button
                  variant="accent"
                  size="sm"
                  onClick={() => {
                    switchRole('admin');
                    navigate('/admin', { replace: true });
                  }}
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Demo Admin</span>
                </Button>
              </div>
            </div>
          </form>
        ) : (
          <form onSubmit={handleRegister} noValidate className="space-y-3.5">
            <Textbox
              id="reg-name"
              label="Nama Lengkap"
              required
              placeholder="Contoh: Aulia Rahma"
              leftIcon={UserRound}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (regErrors.name) setRegErrors((p) => ({ ...p, name: '' }));
              }}
              error={regErrors.name}
            />
            <Textbox
              id="reg-email"
              label="Email Aktif"
              type="email"
              required
              placeholder="aulia@student.ulm.ac.id"
              leftIcon={Mail}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (regErrors.email) setRegErrors((p) => ({ ...p, email: '' }));
              }}
              error={regErrors.email}
            />
            <Textbox
              id="reg-phone"
              label="Nomor HP (WhatsApp)"
              type="tel"
              required
              placeholder="0812 3456 7890 atau +62..."
              hint="Nomor HP disembunyikan dari publik sampai klaim disetujui."
              leftIcon={Phone}
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                if (regErrors.phone) setRegErrors((p) => ({ ...p, phone: '' }));
              }}
              error={regErrors.phone}
            />
            <Textbox
              id="reg-campus"
              label="Kampus / Domisili (Opsional)"
              placeholder="Contoh: ULM Banjarbaru"
              leftIcon={MapPin}
              value={campus}
              onChange={(e) => setCampus(e.target.value)}
            />
            <Textbox
              id="reg-password"
              label="Kata Sandi"
              type={showPass ? 'text' : 'password'}
              required
              placeholder="Minimal 6 karakter"
              leftIcon={Lock}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (regErrors.password) setRegErrors((p) => ({ ...p, password: '' }));
              }}
              error={regErrors.password}
              rightSlot={
                <button
                  type="button"
                  onClick={() => setShowPass((s) => !s)}
                  aria-label={showPass ? 'Sembunyikan sandi' : 'Tampilkan sandi'}
                  className="p-2 text-slate-500 hover:text-slate-800"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              }
            />
            <Checkbox
              id="reg-agree"
              checked={agreeTerms}
              onChange={(val) => {
                setAgreeTerms(val);
                if (regErrors.agree) setRegErrors((p) => ({ ...p, agree: '' }));
              }}
              label="Saya menyetujui aturan privasi & etika Balik.in"
              description="Saya akan memberikan data jujur dan tidak menyalahgunakan kontak penemu atau pemilik."
              error={regErrors.agree}
            />
            <Button type="submit" fullWidth size="lg">
              Buat Akun Member
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
