
import React, { useState, useEffect } from 'react';
import { User, UserRole } from '../types';

interface LoginProps {
  onLogin: (user: User) => void;
}

type AuthStep = 'LOGIN' | 'REGISTER' | 'FORGOT_PASSWORD' | 'VERIFY_CODE' | 'RESET_PASSWORD';

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [step, setStep] = useState<AuthStep>('LOGIN');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [username, setUsername] = useState('');
  const [role, setRole] = useState<UserRole>('ANGGOTA');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [inputCode, setInputCode] = useState('');

  const [registeredUsers, setRegisteredUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('robo_hub_all_users');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('robo_hub_all_users', JSON.stringify(registeredUsers));
  }, [registeredUsers]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (step === 'REGISTER') {
      if (!username || !email || !password) {
        setError('Harap isi semua kolom pendaftaran.');
        return;
      }

      const emailExists = registeredUsers.some(u => u.email.toLowerCase() === email.toLowerCase());
      if (emailExists) {
        setError('Email ini sudah terdaftar. Silakan gunakan email lain atau login.');
        return;
      }

      if (role === 'ADMIN') {
        const adminCount = registeredUsers.filter(u => u.role === 'ADMIN').length;
        if (adminCount >= 3) {
          setError('Batas kuota Admin sudah penuh (Maksimal 3 Admin).');
          return;
        }
      }

      const newUser: User = {
        id: Math.random().toString(36).substr(2, 9),
        name: username,
        email,
        role,
        password 
      };

      setRegisteredUsers([...registeredUsers, newUser]);
      setMessage('Registrasi berhasil! Silakan Login.');
      setStep('LOGIN');
    } else if (step === 'LOGIN') {
      const foundUser = registeredUsers.find(
        u => u.email.toLowerCase() === email.toLowerCase() && u.password === password
      );

      if (foundUser) {
        onLogin(foundUser);
      } else {
        setError('Email atau password salah.');
      }
    }
  };

  const handleSendCode = () => {
    if (!email) {
      setError('Masukkan email Anda terlebih dahulu.');
      return;
    }
    const foundUser = registeredUsers.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!foundUser) {
      setError('Email tidak ditemukan dalam database.');
      return;
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setVerificationCode(code);
    setMessage(`KODE VERIFIKASI: [ ${code} ] telah dikirim ke email: ${email}.`);
    setStep('VERIFY_CODE');
  };

  const handleVerifyCode = () => {
    if (inputCode === verificationCode) {
      setMessage('Kode terverifikasi! Silakan masukkan password baru.');
      setStep('RESET_PASSWORD');
    } else {
      setError('Kode verifikasi salah.');
    }
  };

  const handleResetPassword = () => {
    if (!newPassword) {
      setError('Password baru tidak boleh kosong.');
      return;
    }
    const updatedUsers = registeredUsers.map(u => {
      if (u.email.toLowerCase() === email.toLowerCase()) {
        return { ...u, password: newPassword };
      }
      return u;
    });
    setRegisteredUsers(updatedUsers);
    setMessage('Password berhasil diperbarui! Silakan Login.');
    setStep('LOGIN');
    setPassword('');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full opacity-[0.05] pointer-events-none">
        <svg width="100%" height="100%"><pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M 40 0 L 0 0 0 40" fill="none" stroke="black" strokeWidth="1"/></pattern><rect width="100%" height="100%" fill="url(#grid)" /></svg>
      </div>

      <div className="max-w-md w-full relative z-10">
        <div className="bg-white border border-slate-200 rounded-[2.5rem] p-10 shadow-2xl">
          <div className="flex flex-col items-center mb-10 text-center">
            <div className="bg-slate-900 p-5 rounded-3xl shadow-xl mb-6">
              <svg className="w-12 h-12 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="11" width="18" height="10" rx="2"></rect>
                <circle cx="12" cy="5" r="2"></circle>
                <path d="M12 7v4"></path>
                <line x1="8" y1="16" x2="8" y2="16"></line>
                <line x1="16" y1="16" x2="16" y2="16"></line>
              </svg>
            </div>
            <h1 className="text-4xl font-black text-slate-900 tracking-tight">
              Robo Hub <span className="text-blue-600">PGSD</span>
            </h1>
            <p className="text-slate-500 text-xs font-black uppercase tracking-widest mt-2">Sistem Manajemen Klub</p>
          </div>

          {(step === 'LOGIN' || step === 'REGISTER') && (
            <div className="flex bg-slate-100 p-1.5 rounded-2xl mb-8 border border-slate-200">
              <button 
                onClick={() => { setStep('LOGIN'); setError(''); setMessage(''); }}
                className={`flex-1 py-3 text-xs font-black uppercase tracking-widest rounded-xl transition-all ${step === 'LOGIN' ? 'bg-white text-slate-900 shadow-sm border border-slate-200' : 'text-slate-400 hover:text-slate-600'}`}
              >
                Login
              </button>
              <button 
                onClick={() => { setStep('REGISTER'); setError(''); setMessage(''); }}
                className={`flex-1 py-3 text-xs font-black uppercase tracking-widest rounded-xl transition-all ${step === 'REGISTER' ? 'bg-white text-slate-900 shadow-sm border border-slate-200' : 'text-slate-400 hover:text-slate-600'}`}
              >
                Register
              </button>
            </div>
          )}

          {step === 'FORGOT_PASSWORD' && (
            <div className="mb-8">
              <h3 className="text-xl font-black text-slate-900 uppercase mb-2">Lupa Password</h3>
              <p className="text-slate-500 text-xs font-medium">Masukkan email Anda untuk menerima kode verifikasi.</p>
            </div>
          )}

          <form onSubmit={(e) => e.preventDefault()} className="space-y-5">
            {step === 'REGISTER' && (
              <>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Nama Lengkap</label>
                  <input
                    type="text" required value={username} onChange={(e) => setUsername(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 outline-none focus:border-blue-500 transition-all text-slate-900 font-bold"
                    placeholder="Input nama..."
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Pilih Jabatan</label>
                  <select
                    value={role} onChange={(e) => setRole(e.target.value as UserRole)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 outline-none transition-all text-slate-900 font-bold cursor-pointer"
                  >
                    <option value="ANGGOTA">Anggota</option>
                    <option value="ADMIN">Admin (Maks 3)</option>
                  </select>
                </div>
              </>
            )}

            {(step === 'LOGIN' || step === 'REGISTER' || step === 'FORGOT_PASSWORD') && (
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email</label>
                <input
                  type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 outline-none focus:border-blue-500 transition-all text-slate-900 font-bold"
                  placeholder="name@email.com"
                />
              </div>
            )}

            {(step === 'LOGIN' || step === 'REGISTER') && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between ml-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Password</label>
                  {step === 'LOGIN' && (
                    <button type="button" onClick={() => setStep('FORGOT_PASSWORD')} className="text-[10px] font-black text-blue-600 hover:underline tracking-widest uppercase">Lupa Password?</button>
                  )}
                </div>
                <input
                  type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 outline-none focus:border-blue-500 transition-all text-slate-900 font-bold"
                  placeholder="••••••••"
                />
              </div>
            )}

            {step === 'VERIFY_CODE' && (
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Input Kode Verifikasi</label>
                <input
                  type="text" required value={inputCode} onChange={(e) => setInputCode(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 outline-none focus:border-blue-500 text-center text-2xl font-black tracking-widest"
                  placeholder="000000"
                  maxLength={6}
                />
              </div>
            )}

            {step === 'RESET_PASSWORD' && (
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Password Baru</label>
                <input
                  type="password" required value={newPassword} onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 outline-none focus:border-blue-500 font-bold"
                  placeholder="••••••••"
                />
              </div>
            )}

            {error && (
              <div className="text-xs font-bold px-4 py-3 rounded-xl border bg-red-50 text-red-700 border-red-200 animate-shake">
                {error}
              </div>
            )}

            {message && (
              <div className="text-xs font-bold px-4 py-3 rounded-xl border bg-green-50 text-green-700 border-green-200 leading-relaxed">
                {message}
              </div>
            )}

            <div className="pt-4 space-y-3">
              {step === 'LOGIN' && (
                <button onClick={handleSubmit} className="w-full bg-slate-900 hover:bg-slate-800 text-white font-black py-4 rounded-2xl shadow-xl transform active:scale-95 transition-all text-xs uppercase tracking-widest">
                  Masuk Ke Portal
                </button>
              )}
              {step === 'REGISTER' && (
                <button onClick={handleSubmit} className="w-full bg-slate-900 hover:bg-slate-800 text-white font-black py-4 rounded-2xl shadow-xl transform active:scale-95 transition-all text-xs uppercase tracking-widest">
                  Daftar Sekarang
                </button>
              )}
              {step === 'FORGOT_PASSWORD' && (
                <>
                  <button onClick={handleSendCode} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-4 rounded-2xl shadow-xl transform active:scale-95 transition-all text-xs uppercase tracking-widest">
                    Kirim Kode Ke Email
                  </button>
                  <button onClick={() => setStep('LOGIN')} className="w-full text-slate-400 font-black text-[10px] uppercase tracking-widest py-2">Batal</button>
                </>
              )}
              {step === 'VERIFY_CODE' && (
                <>
                  <button onClick={handleVerifyCode} className="w-full bg-slate-900 hover:bg-slate-800 text-white font-black py-4 rounded-2xl shadow-xl transform active:scale-95 transition-all text-xs uppercase tracking-widest">
                    Verifikasi Kode
                  </button>
                  <button onClick={() => setStep('FORGOT_PASSWORD')} className="w-full text-slate-400 font-black text-[10px] uppercase tracking-widest py-2">Kembali</button>
                </>
              )}
              {step === 'RESET_PASSWORD' && (
                <button onClick={handleResetPassword} className="w-full bg-green-600 hover:bg-green-700 text-white font-black py-4 rounded-2xl shadow-xl transform active:scale-95 transition-all text-xs uppercase tracking-widest">
                  Simpan Password & Login
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }
        .animate-shake { animation: shake 0.2s ease-in-out 0s 2; }
      `}</style>
    </div>
  );
};

export default Login;
