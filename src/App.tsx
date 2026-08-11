import React, { useState, useEffect } from 'react';
import { CaseItem } from './types';
import { INITIAL_CASES } from './data/initialCases';
import { CaseCard } from './components/CaseCard';
import { NewCaseModal } from './components/NewCaseModal';
import { FirebaseConfigModal } from './components/FirebaseConfigModal';
import { initFirebase, getDb } from './lib/firebase';
import { collection, onSnapshot, addDoc, updateDoc, doc, query, orderBy, getDocs } from 'firebase/firestore';
import { ShieldCheck, Lock, User, LogOut, Plus, Database, Wifi, WifiOff, Maximize2, ArrowLeft, Filter } from 'lucide-react';

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [adminId, setAdminId] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const [cases, setCases] = useState<CaseItem[]>(INITIAL_CASES);
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [isFirebaseModalOpen, setIsFirebaseModalOpen] = useState(false);
  const [isFirebaseConnected, setIsFirebaseConnected] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [fullscreenPriority, setFullscreenPriority] = useState<'low' | 'medium' | 'high' | null>(null);

  // Attempt real-time listener if Firebase is connected
  useEffect(() => {
    const db = getDb();
    if (!db) return;

    try {
      const q = query(collection(db, 'complaints'));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const fetched: CaseItem[] = [];
        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          fetched.push({
            id: docSnap.id,
            title: data.title || 'Untitled Report',
            description: data.description || '',
            priority: data.priority || 'medium',
            timestamp: data.timestamp || 'Just now',
            callerNumber: data.callerNumber || 'Unknown',
            location: data.location || 'Unknown',
            status: data.status || 'Pending',
          });
        });
        if (fetched.length > 0) {
          setCases(fetched);
        }
      }, (err) => {
        console.error('Firestore snapshot error:', err);
      });

      return () => unsubscribe();
    } catch (err) {
      console.error('Error setting up firestore listener:', err);
    }
  }, [isFirebaseConnected]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    // Admin login ID & Password check
    if (adminId.trim() === 'admin' && adminPassword === 'password') {
      setIsLoggedIn(true);
    } else {
      setLoginError('Invalid Admin ID or Password. (Hint: admin / password)');
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setAdminId('');
    setAdminPassword('');
    setFullscreenPriority(null);
  };

  const handleConnectFirebase = (config: { apiKey: string; projectId: string; appId: string }) => {
    const res = initFirebase(config);
    if (res.success) {
      setIsFirebaseConnected(true);
    } else {
      alert('Failed to connect Firebase: ' + res.error);
    }
  };

  const handleStatusChange = async (id: string, newStatus: CaseItem['status']) => {
    setCases((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status: newStatus } : c))
    );

    const db = getDb();
    if (db && isFirebaseConnected) {
      try {
        await updateDoc(doc(db, 'complaints', id), { status: newStatus });
      } catch (e) {
        console.error('Failed to update status in firestore:', e);
      }
    }
  };

  const handlePriorityChange = async (id: string, newPriority: CaseItem['priority']) => {
    setCases((prev) =>
      prev.map((c) => (c.id === id ? { ...c, priority: newPriority } : c))
    );

    const db = getDb();
    if (db && isFirebaseConnected) {
      try {
        await updateDoc(doc(db, 'complaints', id), { priority: newPriority });
      } catch (e) {
        console.error('Failed to update priority in firestore:', e);
      }
    }
  };

  const handleAddCase = async (newCaseData: Omit<CaseItem, 'id'>) => {
    const db = getDb();
    if (db && isFirebaseConnected) {
      try {
        const docRef = await addDoc(collection(db, 'complaints'), {
          ...newCaseData,
          createdAt: new Date(),
        });
        const newCase: CaseItem = { ...newCaseData, id: docRef.id };
        setCases((prev) => [newCase, ...prev]);
        return;
      } catch (e) {
        console.error('Failed to add to firestore:', e);
      }
    }

    // Local fallback
    const newId = `CASE-${Math.floor(100 + Math.random() * 900)}`;
    const newCase: CaseItem = { ...newCaseData, id: newId };
    setCases((prev) => [newCase, ...prev]);
  };

  // Filter cases based on search term
  const filteredCases = cases.filter(
    (c) =>
      c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.callerNumber.includes(searchTerm) ||
      c.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const lowCases = filteredCases.filter((c) => c.priority === 'low');
  const mediumCases = filteredCases.filter((c) => c.priority === 'medium');
  const highCases = filteredCases.filter((c) => c.priority === 'high');

  // If not logged in, show Admin Login Screen
  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 bg-indigo-600/20 border border-indigo-500/30 rounded-full flex items-center justify-center mx-auto text-indigo-400">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold text-white tracking-tight">Childline Bot Admin Login</h1>
            <p className="text-xs text-slate-400">Enter your Admin ID & Password to access the live dashboard</p>
          </div>

          {loginError && (
            <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs text-center">
              {loginError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Admin ID</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <User className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  required
                  value={adminId}
                  onChange={(e) => setAdminId(e.target.value)}
                  placeholder="admin"
                  className="w-full pl-9 pr-3 py-2 text-sm bg-slate-950 border border-slate-800 rounded-lg text-slate-100 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Password</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  type="password"
                  required
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="password"
                  className="w-full pl-9 pr-3 py-2 text-sm bg-slate-950 border border-slate-800 rounded-lg text-slate-100 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div className="text-[11px] text-slate-500 bg-slate-950/50 p-2 rounded border border-slate-800">
              Demo Credentials: <span className="text-indigo-400 font-mono">admin</span> / <span className="text-indigo-400 font-mono">password</span>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg text-sm transition-colors shadow-lg shadow-indigo-600/20"
            >
              Sign In to Dashboard
            </button>
          </form>
        </div>
      </div>
    );
  }

  // If a priority column is clicked to be full screen
  if (fullscreenPriority) {
    const currentList =
      fullscreenPriority === 'low'
        ? lowCases
        : fullscreenPriority === 'medium'
        ? mediumCases
        : highCases;

    const priorityTitles = {
      low: 'Low Priority Reports',
      medium: 'Medium Priority Reports',
      high: 'High Priority Reports (Urgent)',
    };

    const priorityColors = {
      low: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
      medium: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
      high: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
    };

    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
        <header className="bg-slate-900 border-b border-slate-800 px-6 py-4 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setFullscreenPriority(null)}
              className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-medium transition-colors border border-slate-700/50"
            >
              <ArrowLeft className="w-4 h-4" /> Back to All Columns
            </button>
            <div className={`px-3 py-1 rounded-lg border text-xs font-semibold ${priorityColors[fullscreenPriority]}`}>
              {priorityTitles[fullscreenPriority]} ({currentList.length})
            </div>
          </div>

          <div className="flex items-center gap-3">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search reports..."
              className="text-xs px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 w-56"
            />
            <button
              onClick={() => setIsNewModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-medium transition-colors shadow-sm"
            >
              <Plus className="w-4 h-4" /> New Alert
            </button>
          </div>
        </header>

        <main className="flex-1 p-6 max-w-7xl mx-auto w-full">
          {currentList.length === 0 ? (
            <div className="text-center py-24 text-slate-500 text-sm">
              No reports found in {fullscreenPriority} priority category.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {currentList.map((item) => (
                <CaseCard
                  key={item.id}
                  item={item}
                  onStatusChange={handleStatusChange}
                  onPriorityChange={handlePriorityChange}
                />
              ))}
            </div>
          )}
        </main>

        <NewCaseModal
          isOpen={isNewModalOpen}
          onClose={() => setIsNewModalOpen(false)}
          onAddCase={handleAddCase}
        />
      </div>
    );
  }

  // Once logged in, show the 3 columns dashboard right away
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Top Header */}
      <header className="bg-slate-900 border-b border-slate-800 px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600/20 border border-indigo-500/30 rounded-xl flex items-center justify-center text-indigo-400">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-base tracking-tight text-white flex items-center gap-2">
              Childline Bot Admin Dashboard
              {isFirebaseConnected ? (
                <span className="text-[10px] font-normal px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                  <Wifi className="w-3 h-3" /> Firebase Connected
                </span>
              ) : (
                <span className="text-[10px] font-normal px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center gap-1">
                  <WifiOff className="w-3 h-3" /> Demo Mode
                </span>
              )}
            </h1>
            <p className="text-xs text-slate-400">Click any priority column header to open portal in full screen</p>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search reports..."
            className="text-xs px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 w-44 sm:w-56"
          />

          <button
            onClick={() => setIsFirebaseModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-medium transition-colors border border-slate-700/50 shrink-0"
          >
            <Database className="w-4 h-4 text-indigo-400" /> Firebase
          </button>

          <button
            onClick={() => setIsNewModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-medium transition-colors shadow-sm shrink-0"
          >
            <Plus className="w-4 h-4" /> New Alert
          </button>

          <button
            onClick={handleLogout}
            title="Logout"
            className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-medium transition-colors border border-slate-700/50 shrink-0"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </header>

      {/* Main Content: 3 Columns (Low, Medium, High) */}
      <main className="flex-1 p-4 sm:p-6 max-w-7xl mx-auto w-full">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-full">
          {/* Column 1: Low Priority - Click header or button to open portal in full screen */}
          <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-4 flex flex-col h-[calc(100vh-13rem)] group">
            <div 
              onClick={() => setFullscreenPriority('low')}
              className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800 cursor-pointer hover:bg-slate-800/40 p-2 rounded-lg transition-colors"
              title="Click to open Low Priority Portal in Full Screen"
            >
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                <h2 className="font-semibold text-sm text-slate-200 group-hover:text-emerald-400 transition-colors">Low Priority</h2>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-medium px-2 py-0.5 rounded-full bg-slate-800 text-slate-400">
                  {lowCases.length}
                </span>
                <Maximize2 className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-400 transition-colors" />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 pr-1">
              {lowCases.length === 0 ? (
                <div className="text-center py-12 text-slate-500 text-xs">
                  No low priority reports
                </div>
              ) : (
                lowCases.map((item) => (
                  <CaseCard
                    key={item.id}
                    item={item}
                    onStatusChange={handleStatusChange}
                    onPriorityChange={handlePriorityChange}
                  />
                ))
              )}
            </div>
          </div>

          {/* Column 2: Medium Priority */}
          <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-4 flex flex-col h-[calc(100vh-13rem)] group">
            <div 
              onClick={() => setFullscreenPriority('medium')}
              className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800 cursor-pointer hover:bg-slate-800/40 p-2 rounded-lg transition-colors"
              title="Click to open Medium Priority Portal in Full Screen"
            >
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                <h2 className="font-semibold text-sm text-slate-200 group-hover:text-amber-400 transition-colors">Medium Priority</h2>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-medium px-2 py-0.5 rounded-full bg-slate-800 text-slate-400">
                  {mediumCases.length}
                </span>
                <Maximize2 className="w-3.5 h-3.5 text-slate-400 group-hover:text-amber-400 transition-colors" />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 pr-1">
              {mediumCases.length === 0 ? (
                <div className="text-center py-12 text-slate-500 text-xs">
                  No medium priority reports
                </div>
              ) : (
                mediumCases.map((item) => (
                  <CaseCard
                    key={item.id}
                    item={item}
                    onStatusChange={handleStatusChange}
                    onPriorityChange={handlePriorityChange}
                  />
                ))
              )}
            </div>
          </div>

          {/* Column 3: High Priority */}
          <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-4 flex flex-col h-[calc(100vh-13rem)] group">
            <div 
              onClick={() => setFullscreenPriority('high')}
              className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800 cursor-pointer hover:bg-slate-800/40 p-2 rounded-lg transition-colors"
              title="Click to open High Priority Portal in Full Screen"
            >
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse"></span>
                <h2 className="font-semibold text-sm text-slate-200 group-hover:text-rose-400 transition-colors">High Priority</h2>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-medium px-2 py-0.5 rounded-full bg-slate-800 text-rose-400">
                  {highCases.length}
                </span>
                <Maximize2 className="w-3.5 h-3.5 text-slate-400 group-hover:text-rose-400 transition-colors" />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 pr-1">
              {highCases.length === 0 ? (
                <div className="text-center py-12 text-slate-500 text-xs">
                  No high priority reports
                </div>
              ) : (
                highCases.map((item) => (
                  <CaseCard
                    key={item.id}
                    item={item}
                    onStatusChange={handleStatusChange}
                    onPriorityChange={handlePriorityChange}
                  />
                ))
              )}
            </div>
          </div>
        </div>
      </main>

      {/* New Case Modal */}
      <NewCaseModal
        isOpen={isNewModalOpen}
        onClose={() => setIsNewModalOpen(false)}
        onAddCase={handleAddCase}
      />

      {/* Firebase Config Modal */}
      <FirebaseConfigModal
        isOpen={isFirebaseModalOpen}
        onClose={() => setIsFirebaseModalOpen(false)}
        onConnect={handleConnectFirebase}
        isConnected={isFirebaseConnected}
      />
    </div>
  );
}

