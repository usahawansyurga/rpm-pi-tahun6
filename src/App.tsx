import React, { useState, useEffect, useCallback } from 'react';
import {
  BookOpen, FileText, LayoutDashboard, List, PlusCircle,
  Save, Trash2, CheckCircle, AlertCircle, Paperclip, X,
  Loader2, RefreshCw, WifiOff
} from 'lucide-react';

// ============================================================
// ⚠️  GANTIKAN NILAI INI SELEPAS DEPLOY APPS SCRIPT
// ============================================================
const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzjaSpyGuXpbiABdwTrD6u_nsJLWFQXFCdsV56QQ2rNJpyUt3CwBAP2AZouyD5m74Og/exec';

const STUDENTS_6_BINTANG = [
  "AHMAD ZIYAD BIN MUHAMMAD AKIB",
  "AMIR HAMZAH BIN AIDIE NOOR RADZLAN",
  "AN'NUR ADRIANA NAURA BINTI SHAHZERUL HISAM",
  "ANIS SHAHEERA BINTI CHE MOHD OTHMAN",
  "ANIS SHUHADA BINTI CHE MOHD OTHMAN",
  "DAIYAN AMSYAR BIN SAIFUL AMRI",
  "DAMIA AFRINA RASYIQAH BINTI MOHD RUZAIMIE",
  "HADIRAH HAZMI BINTI HELMI",
  "IZZ ZAREERA BINTI MOHD AZALEY",
  "KAYYISAH BINTI AHMAD FAIDZUL NIZAM",
  "KU MUADZ HAKIMI BIN KU MOHD SHAHREN",
  "MUHAMAD FAIEQ ZAFRIN BIN MOHD FAEZAN",
  "MUHAMMAD AAQEYL RAYYAN BIN MOHD SYAFIQ",
  "MUHAMMAD AQIL BIN MOHAMAD SHAFIQ",
  "MUHAMMAD ASYRAF BIN MUZAKKI",
  "MUHAMMAD FIRMAN FARREL BIN MOHD FADZIROL AZLIE",
  "MUHAMMAD HUSNULHIDZAM BIN GHAZALI",
  "MUHAMMAD NUR JAMMIL BIN MOHLIS",
  "NUR FATHIAH HUMAIRAH BINTI SHAHZANI AKMAL",
  "NUR IMTINAN BINTI MOHD ZUKRI",
  "NUR INSYIRAH HUMAIRA BINTI MOHD SAIFUDDIN",
  "NUR IZZ ZAARA AMANI BINTI MOHAMAD FAIROZ",
  "NUR ZAHRA ALYA BINTI MOHAIZAL",
  "NURQISYA AZZAHRA BINTI MAHATHIR",
  "NURUL ANEESA BINTI AINI",
  "NURUL HUSNA BINTI ABD RAZZAMIR",
  "RAUDHAH EEZLAURA MARCELLA BINTI MOHAMED KHAIR",
  "RAUDHATUL JANNAH BINTI ASMAT",
  "RAZIQ AZFAR BIN MOHD ASRI",
  "SOFEA ADELIA BINTI MOHAMMAD HAFIZ",
  "SYED PUTRA ALRIK BIN SYED MUSLIM"
];

const MODULES = [
  'Al-Quran (Bacaan & Hafazan)',
  'Al-Quran (Kefahaman)',
  'Hadis',
  'Akidah',
  'Ibadah',
  'Sirah',
  'Adab',
  'Jawi'
] as const;

type ModulePI = typeof MODULES[number];
type TP = 1 | 2 | 3 | 4 | 5 | 6;

interface Evidence { name: string; type: string; data: string; }
interface StudentRecord {
  id: string; studentName: string; className: string;
  module: ModulePI; topic: string; tp: TP; date: string;
  notes: string; evidence?: Evidence;
}

async function apiGet(action: string): Promise<any> {
  const res = await fetch(`${SCRIPT_URL}?action=${action}`, { redirect: 'follow' });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

async function apiPost(data: object): Promise<any> {
  const res = await fetch(SCRIPT_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `payload=${encodeURIComponent(JSON.stringify(data))}`,
    redirect: 'follow'
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const json = await res.json();
  if (json.error) throw new Error(json.error);
  return json;
}

export default function App() {
  const [records, setRecords]         = useState<StudentRecord[]>([]);
  const [savedTopics, setSavedTopics] = useState<Record<string, string[]>>({});
  const [activeTab, setActiveTab]     = useState<'form'|'list'|'dashboard'>('form');
  const [isLoading, setIsLoading]     = useState(true);
  const [isSaving, setIsSaving]       = useState(false);
  const [loadError, setLoadError]     = useState(false);
  const [toast, setToast]             = useState<{message:string,type:'success'|'error'}|null>(null);
  const [recordToDelete, setRecordToDelete] = useState<string|null>(null);
  const [isAddingNewTopic, setIsAddingNewTopic] = useState(false);
  const [newTopicInput, setNewTopicInput] = useState('');
  const [dashboardModule, setDashboardModule] = useState<ModulePI|''>('');
  const [dashboardTopic, setDashboardTopic]   = useState('');
  const [formData, setFormData] = useState<Partial<StudentRecord>>({
    studentName:'', className:'6 Bintang', module:'Al-Quran (Bacaan & Hafazan)',
    topic:'', tp:1, date:new Date().toISOString().split('T')[0], notes:'', evidence:undefined
  });

  const showToast = (message:string, type:'success'|'error'='success') => {
    setToast({message,type});
    setTimeout(()=>setToast(null),3500);
  };

  const loadData = useCallback(async () => {
    setIsLoading(true); setLoadError(false);
    try {
      const [r,t] = await Promise.all([apiGet('getRecords'),apiGet('getTopics')]);
      setRecords(r.records||[]); setSavedTopics(t.topics||{});
    } catch { setLoadError(true); showToast('Gagal menyambung ke Google Sheets.','error'); }
    finally { setIsLoading(false); }
  }, []);

  useEffect(()=>{ loadData(); },[loadData]);

  const handleFormSubmit = async (e:React.FormEvent) => {
    e.preventDefault();
    if (!formData.topic) { showToast('Sila pilih atau masukkan tajuk','error'); return; }
    const rec:StudentRecord = {
      id:Date.now().toString(), studentName:formData.studentName||'',
      className:formData.className||'', module:formData.module as ModulePI,
      topic:formData.topic||'', tp:formData.tp as TP,
      date:formData.date||new Date().toISOString().split('T')[0],
      notes:formData.notes||'', evidence:formData.evidence
    };
    setIsSaving(true);
    try {
      const {evidence:_ev, ...forSheet} = rec;
      await apiPost({action:'addRecord',record:forSheet});
      setRecords([rec,...records]);
      setFormData({...formData,studentName:'',notes:'',evidence:undefined});
      showToast('Rekod berjaya disimpan ke Google Sheets! ✓');
    } catch { showToast('Gagal menyimpan rekod. Cuba lagi.','error'); }
    finally { setIsSaving(false); }
  };

  const handleFileUpload = (e:React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2*1024*1024) { showToast('Saiz fail melebihi 2MB','error'); return; }
    const reader = new FileReader();
    reader.onload = ev => setFormData({...formData,evidence:{name:file.name,type:file.type,data:ev.target?.result as string}});
    reader.readAsDataURL(file);
  };

  const handleAddNewTopic = async () => {
    if (!newTopicInput.trim()||!formData.module) return;
    const existing = savedTopics[formData.module]||[];
    if (existing.includes(newTopicInput.trim())) { showToast('Tajuk sudah wujud','error'); return; }
    const updated = {...savedTopics,[formData.module]:[...existing,newTopicInput.trim()]};
    setIsSaving(true);
    try {
      await apiPost({action:'saveTopics',topics:updated});
      setSavedTopics(updated);
      setFormData({...formData,topic:newTopicInput.trim()});
      setNewTopicInput(''); setIsAddingNewTopic(false);
      showToast('Tajuk baru berjaya ditambah!');
    } catch { showToast('Gagal menyimpan tajuk.','error'); }
    finally { setIsSaving(false); }
  };

  const confirmDelete = async () => {
    if (!recordToDelete) return;
    setIsSaving(true);
    try {
      await apiPost({action:'deleteRecord',id:recordToDelete});
      setRecords(records.filter(r=>r.id!==recordToDelete));
      setRecordToDelete(null); showToast('Rekod telah dipadam.');
    } catch { showToast('Gagal memadam rekod.','error'); }
    finally { setIsSaving(false); }
  };

  if (isLoading) return (
    <div className="min-h-screen bg-emerald-50 flex items-center justify-center">
      <div className="text-center bg-white p-10 rounded-2xl shadow-md border border-emerald-100">
        <Loader2 className="w-14 h-14 text-emerald-600 animate-spin mx-auto mb-4"/>
        <p className="text-emerald-800 font-semibold text-lg">Memuatkan Data...</p>
        <p className="text-emerald-500 text-sm mt-1">Menyambung ke Google Sheets</p>
      </div>
    </div>
  );

  if (loadError) return (
    <div className="min-h-screen bg-emerald-50 flex items-center justify-center px-4">
      <div className="text-center bg-white p-10 rounded-2xl shadow-md border border-red-100 max-w-md">
        <WifiOff className="w-14 h-14 text-red-400 mx-auto mb-4"/>
        <h2 className="text-red-700 font-bold text-xl mb-2">Gagal Menyambung</h2>
        <p className="text-slate-500 text-sm mb-6">Tidak dapat berhubung dengan Google Sheets. Pastikan <code className="bg-slate-100 px-1 rounded">SCRIPT_URL</code> dalam App.tsx sudah dikemaskini.</p>
        <button onClick={loadData} className="flex items-center gap-2 bg-emerald-600 text-white px-6 py-3 rounded-xl font-semibold mx-auto hover:bg-emerald-700 transition-colors">
          <RefreshCw className="w-4 h-4"/> Cuba Semula
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-emerald-50 font-sans text-slate-800 pb-12">
      {toast && (
        <div className={`fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-lg shadow-lg text-white ${toast.type==='success'?'bg-emerald-600':'bg-red-600'}`}>
          {toast.type==='success'?<CheckCircle className="w-5 h-5"/>:<AlertCircle className="w-5 h-5"/>}
          <span className="font-medium">{toast.message}</span>
        </div>
      )}
      {isSaving && (
        <div className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm flex items-center justify-center">
          <div className="bg-white px-6 py-4 rounded-xl shadow-lg flex items-center gap-3">
            <Loader2 className="w-5 h-5 text-emerald-600 animate-spin"/>
            <span className="text-sm font-medium text-slate-700">Menyimpan ke Google Sheets...</span>
          </div>
        </div>
      )}
      {recordToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-xl">
            <h3 className="text-lg font-bold text-slate-900 mb-2">Sahkan Padaman</h3>
            <p className="text-slate-600 mb-6">Adakah anda pasti untuk memadam rekod ini? Tindakan ini tidak boleh dikembalikan.</p>
            <div className="flex justify-end gap-3">
              <button onClick={()=>setRecordToDelete(null)} className="px-4 py-2 text-slate-600 font-medium hover:bg-slate-100 rounded-lg transition-colors">Batal</button>
              <button onClick={confirmDelete} className="px-4 py-2 bg-red-600 text-white font-medium hover:bg-red-700 rounded-lg transition-colors">Padam</button>
            </div>
          </div>
        </div>
      )}

      <header className="bg-emerald-700 text-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="bg-white/20 p-3 rounded-xl"><BookOpen className="w-8 h-8 text-white"/></div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">e-RPM Pendidikan Islam</h1>
              <p className="text-emerald-100 text-sm font-medium mt-1">Rekod Prestasi Murid Tahun 6 — Storan Google Sheets</p>
            </div>
          </div>
          <button onClick={loadData} className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors">
            <RefreshCw className="w-4 h-4"/><span className="hidden sm:inline">Muat Semula</span>
          </button>
        </div>
      </header>

      <div className="bg-white border-b border-emerald-200 shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-2 overflow-x-auto">
            {([
              {id:'form' as const,      Icon:PlusCircle,       label:'Borang Perekodan'},
              {id:'list' as const,      Icon:List,             label:'Senarai Rekod', badge:records.length},
              {id:'dashboard' as const, Icon:LayoutDashboard,  label:'Analisis'}
            ]).map(({id,Icon,label,badge})=>(
              <button key={id} onClick={()=>setActiveTab(id)}
                className={`flex items-center gap-2 py-4 px-4 border-b-2 font-medium text-sm transition-colors whitespace-nowrap ${activeTab===id?'border-emerald-600 text-emerald-700 bg-emerald-50/50':'border-transparent text-slate-500 hover:text-emerald-600 hover:bg-emerald-50/30'}`}>
                <Icon className="w-5 h-5"/>{label}
                {badge!==undefined&&<span className={`ml-1.5 py-0.5 px-2 rounded-full text-xs ${activeTab===id?'bg-emerald-200 text-emerald-800':'bg-slate-100 text-slate-600'}`}>{badge}</span>}
              </button>
            ))}
          </nav>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {activeTab==='form'&&(
          <div className="bg-white rounded-2xl shadow-sm border border-emerald-100 overflow-hidden">
            <div className="bg-emerald-600 px-6 py-5">
              <h2 className="text-lg font-semibold text-white flex items-center gap-2"><FileText className="w-5 h-5"/>Borang Perekodan Baru</h2>
              <p className="text-emerald-100 text-sm mt-1">Rekod disimpan terus ke Google Sheets dan boleh diakses oleh semua guru.</p>
            </div>
            <form onSubmit={handleFormSubmit} className="p-6 sm:p-8 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Nama Murid</label>
                  <select required className="w-full rounded-xl border-slate-200 border p-3 focus:ring-2 focus:ring-emerald-500 outline-none transition-all bg-slate-50 focus:bg-white appearance-none"
                    value={formData.studentName} onChange={e=>setFormData({...formData,studentName:e.target.value})}>
                    <option value="" disabled>Sila pilih murid...</option>
                    {STUDENTS_6_BINTANG.map(n=><option key={n} value={n}>{n}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Kelas</label>
                  <input type="text" required className="w-full rounded-xl border-slate-200 border p-3 focus:ring-2 focus:ring-emerald-500 outline-none transition-all bg-slate-50 focus:bg-white"
                    placeholder="Contoh: 6 Bintang" value={formData.className} onChange={e=>setFormData({...formData,className:e.target.value})}/>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Bidang / Modul</label>
                  <select required className="w-full rounded-xl border-slate-200 border p-3 focus:ring-2 focus:ring-emerald-500 outline-none transition-all bg-slate-50 focus:bg-white appearance-none"
                    value={formData.module} onChange={e=>setFormData({...formData,module:e.target.value as ModulePI,topic:''})}>
                    {MODULES.map(m=><option key={m} value={m}>{m}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Standard Kandungan / Tajuk</label>
                  {isAddingNewTopic?(
                    <div className="flex gap-2">
                      <input type="text" autoFocus className="w-full rounded-xl border-slate-200 border p-3 focus:ring-2 focus:ring-emerald-500 outline-none transition-all bg-slate-50 focus:bg-white"
                        placeholder={`Tajuk baru untuk ${formData.module}...`} value={newTopicInput} onChange={e=>setNewTopicInput(e.target.value)}/>
                      <button type="button" onClick={handleAddNewTopic} className="bg-emerald-600 text-white px-4 rounded-xl hover:bg-emerald-700 transition-colors font-medium whitespace-nowrap">Tambah</button>
                      <button type="button" onClick={()=>{setIsAddingNewTopic(false);setNewTopicInput('');}} className="bg-slate-200 text-slate-700 px-4 rounded-xl hover:bg-slate-300 transition-colors font-medium">Batal</button>
                    </div>
                  ):(
                    <div className="flex gap-2">
                      <select required className="w-full rounded-xl border-slate-200 border p-3 focus:ring-2 focus:ring-emerald-500 outline-none transition-all bg-slate-50 focus:bg-white appearance-none"
                        value={formData.topic} onChange={e=>setFormData({...formData,topic:e.target.value})}>
                        <option value="" disabled>Sila pilih tajuk...</option>
                        {(formData.module?(savedTopics[formData.module]||[]):[]).map(t=><option key={t} value={t}>{t}</option>)}
                      </select>
                      <button type="button" onClick={()=>setIsAddingNewTopic(true)} className="bg-emerald-100 text-emerald-700 px-4 rounded-xl hover:bg-emerald-200 transition-colors font-medium whitespace-nowrap flex items-center gap-1">
                        <PlusCircle className="w-4 h-4"/>Baru
                      </button>
                    </div>
                  )}
                  {(formData.module?(savedTopics[formData.module]||[]):[]).length===0&&!isAddingNewTopic&&(
                    <p className="text-xs text-amber-600 mt-2 flex items-center gap-1"><AlertCircle className="w-3 h-3"/>Sila klik "Baru" untuk menambah tajuk pertama.</p>
                  )}
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-slate-700 mb-3">Tahap Penguasaan (TP)</label>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
                    {([1,2,3,4,5,6] as TP[]).map(tp=>(
                      <button key={tp} type="button" onClick={()=>setFormData({...formData,tp})}
                        className={`py-3 rounded-xl font-bold text-lg transition-all border-2 ${formData.tp===tp?'bg-emerald-600 text-white border-emerald-600 shadow-md scale-[1.02]':'bg-white text-slate-500 border-slate-200 hover:border-emerald-300 hover:text-emerald-600'}`}>
                        TP {tp}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Tarikh Pentaksiran</label>
                  <input type="date" required className="w-full rounded-xl border-slate-200 border p-3 focus:ring-2 focus:ring-emerald-500 outline-none transition-all bg-slate-50 focus:bg-white"
                    value={formData.date} onChange={e=>setFormData({...formData,date:e.target.value})}/>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Catatan (Pilihan)</label>
                  <textarea rows={3} className="w-full rounded-xl border-slate-200 border p-3 focus:ring-2 focus:ring-emerald-500 outline-none transition-all bg-slate-50 focus:bg-white resize-none"
                    placeholder="Catatan tambahan..." value={formData.notes} onChange={e=>setFormData({...formData,notes:e.target.value})}/>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Eviden (Pilihan)
                    <span className="ml-2 text-xs font-normal text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">⚠ Tempatan sahaja</span>
                  </label>
                  <div className="flex items-center gap-4">
                    <label className="flex items-center justify-center px-4 py-3 bg-white border border-slate-200 rounded-xl cursor-pointer hover:bg-slate-50 transition-colors shadow-sm">
                      <Paperclip className="w-5 h-5 mr-2 text-slate-500"/>
                      <span className="text-sm font-medium text-slate-600">Pilih Fail...</span>
                      <input type="file" className="hidden" accept="image/*,.pdf,.doc,.docx,.txt" onChange={handleFileUpload}/>
                    </label>
                    {formData.evidence&&(
                      <div className="flex items-center gap-2 text-sm text-emerald-700 bg-emerald-50 px-3 py-2 rounded-lg border border-emerald-100">
                        <span className="truncate max-w-[150px] font-medium" title={formData.evidence.name}>{formData.evidence.name}</span>
                        <button type="button" onClick={()=>setFormData({...formData,evidence:undefined})} className="text-emerald-500 hover:text-red-600 p-1"><X className="w-4 h-4"/></button>
                      </div>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 mt-2">Eviden tidak disimpan ke Sheets. Maks 2MB.</p>
                </div>
              </div>
              <div className="pt-6 border-t border-slate-100 flex justify-end">
                <button type="submit" disabled={isSaving}
                  className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white px-8 py-3 rounded-xl font-semibold transition-all shadow-sm hover:shadow-md active:scale-95">
                  {isSaving?<><Loader2 className="w-5 h-5 animate-spin"/>Menyimpan...</>:<><Save className="w-5 h-5"/>Simpan Rekod</>}
                </button>
              </div>
            </form>
          </div>
        )}

        {activeTab==='list'&&(
          <div className="bg-white rounded-2xl shadow-sm border border-emerald-100 overflow-hidden">
            <div className="px-6 py-5 border-b border-emerald-100 flex justify-between items-center bg-emerald-50/50">
              <div>
                <h2 className="text-lg font-semibold text-emerald-900">Senarai Rekod Pentaksiran</h2>
                <p className="text-sm text-emerald-700/70 mt-0.5">Data dikongsi antara semua guru — Google Sheets</p>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-600 text-sm border-b border-slate-200">
                    {['Tarikh','Nama Murid','Kelas','Bidang','Tajuk','TP','Catatan','Tindakan'].map(h=>(
                      <th key={h} className="p-4 font-semibold whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {records.length===0?(
                    <tr><td colSpan={8} className="p-12 text-center">
                      <div className="flex flex-col items-center text-slate-400">
                        <FileText className="w-12 h-12 mb-3 text-slate-300"/>
                        <p className="text-base font-medium text-slate-600">Tiada rekod dijumpai</p>
                        <p className="text-sm mt-1">Sila tambah rekod baru di tab "Borang Perekodan".</p>
                        <button onClick={()=>setActiveTab('form')} className="mt-4 text-emerald-600 font-medium hover:text-emerald-700 bg-emerald-50 px-4 py-2 rounded-lg transition-colors">Tambah Rekod</button>
                      </div>
                    </td></tr>
                  ):records.map(record=>(
                    <tr key={record.id} className="hover:bg-emerald-50/50 transition-colors group">
                      <td className="p-4 text-slate-500 whitespace-nowrap">{new Date(record.date).toLocaleDateString('ms-MY')}</td>
                      <td className="p-4 font-medium text-slate-900">{record.studentName}</td>
                      <td className="p-4 text-slate-600 whitespace-nowrap">{record.className}</td>
                      <td className="p-4">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-emerald-100/50 text-emerald-800 border border-emerald-200/50">{record.module}</span>
                      </td>
                      <td className="p-4 text-slate-600 max-w-[200px] truncate" title={record.topic}>{record.topic}</td>
                      <td className="p-4 text-center">
                        <span className={`inline-flex items-center justify-center w-8 h-8 rounded-full font-bold text-sm shadow-sm ${record.tp>=5?'bg-blue-100 text-blue-700 border border-blue-200':record.tp>=3?'bg-emerald-100 text-emerald-700 border border-emerald-200':'bg-amber-100 text-amber-700 border border-amber-200'}`}>{record.tp}</span>
                      </td>
                      <td className="p-4 text-slate-500 max-w-[180px] truncate text-xs" title={record.notes}>{record.notes||<span className="text-slate-300">—</span>}</td>
                      <td className="p-4 text-center">
                        <button onClick={()=>setRecordToDelete(record.id)} className="text-slate-400 hover:text-red-600 hover:bg-red-50 p-2 rounded-lg transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100" title="Padam Rekod">
                          <Trash2 className="w-4 h-4"/>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab==='dashboard'&&(
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-emerald-100">
                <div className="flex items-center gap-3 mb-2"><div className="p-2 bg-emerald-100 rounded-lg text-emerald-600"><FileText className="w-5 h-5"/></div><h3 className="text-slate-600 font-medium">Jumlah Rekod</h3></div>
                <p className="text-4xl font-bold text-slate-900 mt-2">{records.length}</p>
              </div>
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-emerald-100">
                <div className="flex items-center gap-3 mb-2"><div className="p-2 bg-blue-100 rounded-lg text-blue-600"><LayoutDashboard className="w-5 h-5"/></div><h3 className="text-slate-600 font-medium">Purata TP</h3></div>
                <p className="text-4xl font-bold text-slate-900 mt-2">{records.length>0?(records.reduce((a,r)=>a+r.tp,0)/records.length).toFixed(1):'0.0'}</p>
              </div>
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-emerald-100">
                <div className="flex items-center gap-3 mb-2"><div className="p-2 bg-amber-100 rounded-lg text-amber-600"><BookOpen className="w-5 h-5"/></div><h3 className="text-slate-600 font-medium">Murid Dinilai</h3></div>
                <p className="text-4xl font-bold text-slate-900 mt-2">{new Set(records.map(r=>r.studentName.toLowerCase().trim())).size}</p>
              </div>
            </div>
            <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-emerald-100">
              <h3 className="text-lg font-bold text-slate-900 mb-6 border-b border-slate-100 pb-4">Pecahan Mengikut Bidang</h3>
              <div className="space-y-5">
                {MODULES.map(m=>{
                  const count=records.filter(r=>r.module===m).length;
                  const pct=records.length>0?Math.round((count/records.length)*100):0;
                  return(
                    <div key={m}>
                      <div className="flex justify-between text-sm mb-2">
                        <span className="font-semibold text-slate-700">{m}</span>
                        <span className="text-slate-500 font-medium">{count} rekod <span className="text-slate-400 ml-1">({pct}%)</span></span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                        <div className="bg-emerald-500 h-full rounded-full transition-all duration-1000" style={{width:`${pct}%`}}/>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-emerald-100">
              <h3 className="text-lg font-bold text-slate-900 mb-6 border-b border-slate-100 pb-4 flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-amber-500"/>Semakan Murid Belum Dinilai
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Pilih Bidang / Modul</label>
                  <select className="w-full rounded-xl border-slate-200 border p-3 focus:ring-2 focus:ring-emerald-500 outline-none bg-slate-50 appearance-none"
                    value={dashboardModule} onChange={e=>{setDashboardModule(e.target.value as ModulePI);setDashboardTopic('');}}>
                    <option value="">-- Sila Pilih Bidang --</option>
                    {MODULES.map(m=><option key={m} value={m}>{m}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Pilih Tajuk</label>
                  <select className="w-full rounded-xl border-slate-200 border p-3 focus:ring-2 focus:ring-emerald-500 outline-none bg-slate-50 appearance-none disabled:opacity-50"
                    value={dashboardTopic} onChange={e=>setDashboardTopic(e.target.value)} disabled={!dashboardModule}>
                    <option value="">-- Sila Pilih Tajuk --</option>
                    {(dashboardModule?(savedTopics[dashboardModule]||[]):[]).map(t=><option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              </div>
              {dashboardModule&&dashboardTopic?(()=>{
                const evaluated=records.filter(r=>r.module===dashboardModule&&r.topic===dashboardTopic).map(r=>r.studentName);
                const missing=STUDENTS_6_BINTANG.filter(s=>!evaluated.includes(s));
                return(
                  <div className="bg-slate-50 rounded-xl p-6 border border-slate-100">
                    <div className="flex flex-wrap gap-4 mb-6">
                      <div className="bg-white px-4 py-2 rounded-lg border border-slate-200 shadow-sm"><span className="text-sm text-slate-500 block">Jumlah Murid</span><span className="text-xl font-bold text-slate-800">{STUDENTS_6_BINTANG.length}</span></div>
                      <div className="bg-white px-4 py-2 rounded-lg border border-emerald-200 shadow-sm"><span className="text-sm text-emerald-600 block">Telah Dinilai</span><span className="text-xl font-bold text-emerald-700">{evaluated.length}</span></div>
                      <div className="bg-white px-4 py-2 rounded-lg border border-red-200 shadow-sm"><span className="text-sm text-red-600 block">Belum Dinilai</span><span className="text-xl font-bold text-red-700">{missing.length}</span></div>
                    </div>
                    {missing.length>0?(
                      <div>
                        <h4 className="font-semibold text-slate-800 mb-3">Senarai Murid Belum Dinilai:</h4>
                        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {missing.map((s,i)=>(
                            <li key={s} className="flex items-center gap-2 text-sm text-slate-600 bg-white p-2 rounded border border-slate-100 shadow-sm">
                              <span className="text-slate-400 w-5 text-right font-medium">{i+1}.</span>{s}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ):(
                      <div className="text-center py-8">
                        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 mb-3"><CheckCircle className="w-6 h-6"/></div>
                        <h4 className="font-semibold text-slate-800">Tahniah!</h4>
                        <p className="text-slate-500 text-sm mt-1">Semua murid telah dinilai untuk tajuk ini.</p>
                      </div>
                    )}
                  </div>
                );
              })():(
                <div className="text-center py-8 bg-slate-50 rounded-xl border border-slate-100 border-dashed">
                  <p className="text-slate-500 text-sm">Sila pilih bidang dan tajuk untuk melihat senarai murid yang belum dinilai.</p>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
