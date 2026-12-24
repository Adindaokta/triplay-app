import React, { useState } from 'react';
import { X, Lock, Mail, User, Phone, AlertCircle, Loader2 } from 'lucide-react';
import { api, ApiError } from '../utils/api';

interface RegisterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRegisterSuccess: (newUser: { id: number; name: string; username: string; email: string; phone?: string }) => void;
  onOpenLogin: () => void;
}

export const RegisterModal: React.FC<RegisterModalProps> = ({
  isOpen,
  onClose,
  onRegisterSuccess,
  onOpenLogin,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (password.length < 6) {
      setErrorMsg('Kata sandi minimal 6 karakter.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg('Konfirmasi kata sandi tidak cocok.');
      return;
    }

    setIsLoading(true);
    try {
      const { user } = await api.register(name.trim(), email.trim().toLowerCase(), password);
      onRegisterSuccess({
        id: user.id,
        name: user.name,
        username: user.username,
        email: user.email,
        phone: phone.trim(),
      });
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMsg(err.message);
      } else {
        setErrorMsg('Tidak dapat terhubung ke server backend Triplay. Pastikan Laravel berjalan.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-md bg-neutral-950 border border-white/15 rounded-3xl overflow-hidden shadow-2xl my-8 animate-in fade-in zoom-in-95 duration-200">
        {/* HEADER */}
        <div className="p-6 border-b border-white/10 flex items-center justify-between bg-neutral-900/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-600 flex items-center justify-center text-white font-black text-lg shadow-lg">
              T
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Daftar Akun Baru</h2>
              <p className="text-xs text-neutral-400">Bergabung dan mulai petualangan alam</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/15 text-neutral-300 hover:text-white flex items-center justify-center transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* FORM */}
        <form onSubmit={handleRegister} className="p-6 sm:p-7 space-y-4">
          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 flex items-center gap-2.5 text-red-300 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-neutral-300 mb-1 flex items-center gap-1.5">
              <User className="w-4 h-4 text-emerald-400" />
              <span>Nama Lengkap</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nama lengkap Anda"
              required
              disabled={isLoading}
              className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white text-sm focus:outline-none focus:border-emerald-500 transition disabled:opacity-60"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-neutral-300 mb-1 flex items-center gap-1.5">
              <Mail className="w-4 h-4 text-emerald-400" />
              <span>Email Pengguna</span>
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
              required
              disabled={isLoading}
              className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white text-sm focus:outline-none focus:border-emerald-500 transition disabled:opacity-60"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-neutral-300 mb-1 flex items-center gap-1.5">
              <Phone className="w-4 h-4 text-emerald-400" />
              <span>Nomor WhatsApp (Opsional)</span>
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="08xxxxxxxxxx"
              disabled={isLoading}
              className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white text-sm focus:outline-none focus:border-emerald-500 transition disabled:opacity-60"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-neutral-300 mb-1 flex items-center gap-1.5">
              <Lock className="w-4 h-4 text-emerald-400" />
              <span>Kata Sandi (Password)</span>
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 6 karakter"
              required
              disabled={isLoading}
              className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white text-sm focus:outline-none focus:border-emerald-500 transition disabled:opacity-60"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-neutral-300 mb-1 flex items-center gap-1.5">
              <Lock className="w-4 h-4 text-emerald-400" />
              <span>Ulangi Kata Sandi</span>
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Ketik ulang kata sandi"
              required
              disabled={isLoading}
              className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white text-sm focus:outline-none focus:border-emerald-500 transition disabled:opacity-60"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white font-bold text-sm transition shadow-lg shadow-emerald-950 flex items-center justify-center gap-2 mt-2"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Mendaftarkan...</span>
              </>
            ) : (
              <span>Daftar Akun</span>
            )}
          </button>

          <div className="pt-2 text-center text-xs text-neutral-400">
            Sudah memiliki akun?{' '}
            <button
              type="button"
              onClick={onOpenLogin}
              className="text-emerald-400 hover:text-emerald-300 font-bold hover:underline transition"
            >
              Masuk di sini
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
