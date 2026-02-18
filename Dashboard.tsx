
import React, { useState, useEffect } from 'react';
import { Achievement, User, Activity } from '../types';

interface DashboardProps {
  isAdmin: boolean;
}

const Dashboard: React.FC<DashboardProps> = ({ isAdmin }) => {
  const [showMembers, setShowMembers] = useState(false);
  const [achievements, setAchievements] = useState<Achievement[]>(() => {
    const saved = localStorage.getItem('robo_achievements');
    return saved ? JSON.parse(saved) : [];
  });

  const [members] = useState<User[]>(() => {
    const saved = localStorage.getItem('robo_hub_all_users');
    return saved ? JSON.parse(saved) : [];
  });

  const [activities] = useState<Activity[]>(() => {
    const saved = localStorage.getItem('robo_activities');
    return saved ? JSON.parse(saved) : [];
  });

  const [editModal, setEditModal] = useState<Achievement | null>(null);

  useEffect(() => {
    localStorage.setItem('robo_achievements', JSON.stringify(achievements));
  }, [achievements]);

  const handleSaveAchievement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editModal || !isAdmin) return;
    
    if (achievements.find(a => a.id === editModal.id)) {
      setAchievements(achievements.map(a => a.id === editModal.id ? editModal : a));
    } else {
      setAchievements([editModal, ...achievements]);
    }
    setEditModal(null);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0] && editModal && isAdmin) {
      const file = e.target.files[0];
      const url = URL.createObjectURL(file);
      setEditModal({ ...editModal, photoUrl: url });
    }
  };

  const deleteAchievement = (id: string) => {
    if (!isAdmin) return;
    setAchievements(achievements.filter(a => a.id !== id));
  };

  const upcomingActivities = activities
    .filter(a => new Date(a.date) >= new Date())
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(0, 3);

  return (
    <div className="space-y-8 animate-fadeIn pb-12">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-black text-slate-900 uppercase tracking-tighter">Dashboard Robo Hub</h2>
      </div>

      {/* Stats Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <button 
          onClick={() => setShowMembers(!showMembers)}
          className={`bg-white border p-8 rounded-[2.5rem] text-left transition-all shadow-sm group relative overflow-hidden ${showMembers ? 'border-blue-600 ring-2 ring-blue-500/10' : 'border-slate-200 hover:border-blue-400'}`}
        >
          <div className="relative z-10">
            <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-1">Total Anggota Terdaftar</p>
            <h3 className="text-5xl font-black text-slate-900">{members.length}</h3>
            <p className="text-blue-600 text-[10px] font-bold mt-4 group-hover:translate-x-1 transition-transform uppercase tracking-widest flex items-center gap-2">
              {showMembers ? 'Sembunyikan Daftar Profil ↑' : 'Lihat Profil Anggota →'}
            </p>
          </div>
          <div className="absolute -right-4 -bottom-4 opacity-[0.03] group-hover:opacity-[0.07] transition-opacity">
            <svg className="w-32 h-32" fill="currentColor" viewBox="0 0 20 20"><path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z"></path></svg>
          </div>
        </button>

        <div className="bg-white border border-slate-200 p-8 rounded-[2.5rem] shadow-sm">
          <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-1">Agenda Mendatang</p>
          <h3 className="text-5xl font-black text-slate-900">{activities.filter(a => a.status === 'COMING').length}</h3>
          <p className="text-slate-500 text-[10px] font-bold mt-4 uppercase tracking-widest">Sistem Aktif</p>
        </div>

        <div className="bg-white border border-slate-200 p-8 rounded-[2.5rem] shadow-sm">
          <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-1">Prestasi Klub</p>
          <h3 className="text-5xl font-black text-slate-900">{achievements.length}</h3>
          <p className="text-slate-500 text-[10px] font-bold mt-4 uppercase tracking-widest">Database Cloud</p>
        </div>
      </div>

      {/* Member Profiles Section */}
      {showMembers && (
        <div className="bg-white border border-slate-200 rounded-[3rem] p-10 shadow-xl animate-slideDown overflow-hidden">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h3 className="text-2xl font-black text-slate-900 flex items-center gap-3 uppercase tracking-tighter">
                <span className="w-1.5 h-8 bg-blue-600 rounded-full"></span>
                Profil Database Anggota
              </h3>
              <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mt-1 ml-4">Anggota Resmi Robo Hub PGSD</p>
            </div>
            <button onClick={() => setShowMembers(false)} className="bg-slate-50 p-3 rounded-2xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {members.length > 0 ? members.map(m => (
              <div key={m.id} className="bg-slate-50/50 p-6 rounded-[2rem] border border-slate-100 flex flex-col items-center text-center group hover:bg-white hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                <div className="w-20 h-20 rounded-[1.5rem] bg-white border border-slate-200 flex items-center justify-center font-black text-slate-900 uppercase text-2xl mb-5 overflow-hidden shadow-sm group-hover:scale-110 transition-transform">
                  {m.avatar ? (
                    <img src={m.avatar} className="w-full h-full object-cover" alt={m.name} />
                  ) : m.name.charAt(0)}
                </div>
                <h4 className="font-black text-slate-900 text-sm uppercase tracking-tight mb-1">{m.name}</h4>
                <div className={`text-[8px] font-black uppercase tracking-[0.2em] px-3 py-1 rounded-full mb-3 ${m.role === 'ADMIN' ? 'bg-slate-900 text-white' : 'bg-blue-100 text-blue-600'}`}>
                  {m.role}
                </div>
                <p className="text-[10px] text-slate-400 font-bold border-t border-slate-100 pt-3 w-full truncate">{m.email}</p>
              </div>
            )) : (
              <div className="col-span-full py-16 text-center">
                <p className="text-slate-400 font-black uppercase tracking-widest text-sm">Tidak ada anggota terdaftar.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main Grid: Agenda & Achievements */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Agenda Section */}
        <div className="bg-white border border-slate-200 rounded-[2.5rem] p-10 shadow-sm">
          <h3 className="text-lg font-black text-slate-900 mb-8 flex items-center gap-3 uppercase tracking-tighter">
            <span className="w-1.5 h-6 bg-blue-600 rounded-full"></span>
            Agenda Kegiatan Aktif
          </h3>
          <div className="space-y-5">
            {upcomingActivities.length > 0 ? (
              upcomingActivities.map((act) => (
                <div key={act.id} className="p-6 bg-slate-50 border border-slate-100 rounded-3xl flex items-start gap-5 hover:border-blue-200 transition-all">
                  <div className="bg-blue-600 text-white p-3 rounded-2xl shrink-0 shadow-lg shadow-blue-500/20">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                  </div>
                  <div>
                    <h4 className="font-black text-slate-900 text-sm uppercase tracking-tight leading-tight">{act.title}</h4>
                    <p className="text-slate-500 text-xs font-bold mt-1">{new Date(act.date).toLocaleDateString('id-ID', { dateStyle: 'full' })}</p>
                    <span className="text-[9px] font-black text-blue-500 uppercase tracking-widest mt-2 block">System Automated Alert</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="py-20 text-center bg-slate-50/50 rounded-3xl border border-slate-100">
                <p className="text-slate-400 text-xs font-black uppercase tracking-widest">Tidak ada agenda mendatang</p>
              </div>
            )}
          </div>
        </div>

        {/* Achievement Section */}
        <div className="bg-white border border-slate-200 rounded-[2.5rem] p-10 shadow-sm">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-lg font-black text-slate-900 flex items-center gap-3 uppercase tracking-tighter">
              <span className="w-1.5 h-6 bg-amber-500 rounded-full"></span>
              Prestasi & Penghargaan
            </h3>
            {isAdmin && (
              <button 
                onClick={() => setEditModal({ id: Math.random().toString(), title: '', year: new Date().getFullYear().toString(), description: '' })}
                className="bg-slate-900 text-white px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 transition-all shadow-lg"
              >
                + Tambah
              </button>
            )}
          </div>
          <div className="space-y-6">
            {achievements.length > 0 ? (
              achievements.map((item) => (
                <div key={item.id} className="p-6 bg-slate-50 border border-slate-100 rounded-3xl flex gap-6 items-start group relative">
                  {item.photoUrl && (
                    <img src={item.photoUrl} className="w-20 h-20 rounded-2xl object-cover border border-slate-200 shadow-sm" alt="Achievement" />
                  )}
                  <div className="flex-1">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-black text-slate-900 text-sm uppercase tracking-tight">{item.title}</h4>
                      <span className="text-[10px] bg-amber-100 text-amber-700 px-3 py-1 rounded-lg font-black uppercase">{item.year}</span>
                    </div>
                    <p className="text-[11px] text-slate-600 font-bold leading-relaxed">{item.description}</p>
                    {isAdmin && (
                      <div className="mt-4 flex gap-4 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => setEditModal(item)} className="text-[10px] font-black text-blue-600 hover:underline uppercase tracking-widest">Edit</button>
                        <button onClick={() => deleteAchievement(item.id)} className="text-[10px] font-black text-red-600 hover:underline uppercase tracking-widest">Hapus</button>
                      </div>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-20 opacity-30">
                <svg className="w-16 h-16 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" /></svg>
                <p className="text-sm font-bold uppercase tracking-widest text-slate-900">Belum ada catatan prestasi</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Achievement Modal (Admin Only) */}
      {editModal && isAdmin && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-md flex items-center justify-center p-4">
          <form onSubmit={handleSaveAchievement} className="bg-white rounded-[3rem] p-12 w-full max-w-xl shadow-2xl space-y-6">
            <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tight mb-4">Kelola Pencapaian</h3>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Nama Penghargaan / Prestasi</label>
              <input 
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 font-bold text-sm outline-none focus:border-blue-500"
                value={editModal.title} required placeholder="Mis: Juara 1 Nasional KRI"
                onChange={e => setEditModal({...editModal, title: e.target.value})}
              />
            </div>
            <div className="grid grid-cols-2 gap-5">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Tahun Perolehan</label>
                <input 
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 font-bold text-sm outline-none focus:border-blue-500"
                  value={editModal.year} required placeholder="2024"
                  onChange={e => setEditModal({...editModal, year: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Upload Foto Bukti</label>
                <input type="file" accept="image/*" className="w-full text-[10px] font-black pt-4 cursor-pointer" onChange={handlePhotoUpload} />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Deskripsi Singkat</label>
              <textarea 
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 font-bold text-sm outline-none min-h-[100px] focus:border-blue-500"
                value={editModal.description} placeholder="Jelaskan detail pencapaian..."
                onChange={e => setEditModal({...editModal, description: e.target.value})}
              />
            </div>
            <div className="flex gap-4 pt-6">
              <button type="button" onClick={() => setEditModal(null)} className="flex-1 bg-slate-100 py-5 rounded-2xl font-black text-xs uppercase text-slate-500 transition-all hover:bg-slate-200">Batal</button>
              <button type="submit" className="flex-1 bg-slate-900 py-5 rounded-2xl font-black text-xs uppercase text-white shadow-2xl transition-all hover:bg-slate-800">Simpan Data</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
