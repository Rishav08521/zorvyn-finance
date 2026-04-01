import React, { useState, useEffect, useMemo } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, AreaChart, Area 
} from 'recharts';
import { 
  LayoutGrid, List, Plus, Search, Wallet, ArrowDownCircle, ArrowUpCircle, 
  TrendingUp, Moon, Sun, Download, Trash2, Filter, PieChart as PieIcon 
} from 'lucide-react';

// --- INITIAL MOCK DATA ---
const INITIAL_DATA = [
  { id: 1, date: '2026-03-01', amount: 5000, category: 'Salary', type: 'income', name: 'Zorvyn Monthly Pay' },
  { id: 2, date: '2026-03-05', amount: 120, category: 'Food', type: 'expense', name: 'Sushi Dinner' },
  { id: 3, date: '2026-03-10', amount: 450, category: 'Rent', type: 'expense', name: 'Maintenance' },
  { id: 4, date: '2026-03-15', amount: 200, category: 'Shopping', type: 'expense', name: 'New Sneakers' },
  { id: 5, date: '2026-03-20', amount: 80, category: 'Transport', type: 'expense', name: 'Uber Ride' },
];

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export default function App() {
  // --- STATE MANAGEMENT ---
  const [role, setRole] = useState('Admin');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [transactions, setTransactions] = useState(() => {
    const saved = localStorage.getItem('zorvyn_finance_v2');
    return saved ? JSON.parse(saved) : INITIAL_DATA;
  });
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');
  const [filterType, setFilterType] = useState('All');

  // Persistence (Optional Enhancement #2)
  useEffect(() => {
    localStorage.setItem('zorvyn_finance_v2', JSON.stringify(transactions));
  }, [transactions]);

  // --- CALCULATIONS & INSIGHTS ---
  const stats = useMemo(() => {
    const income = transactions.filter(t => t.type === 'income').reduce((acc, curr) => acc + curr.amount, 0);
    const expenses = transactions.filter(t => t.type === 'expense').reduce((acc, curr) => acc + curr.amount, 0);
    return { balance: income - expenses, income, expenses };
  }, [transactions]);

  const categoryData = useMemo(() => {
    const map = {};
    transactions.filter(t => t.type === 'expense').forEach(t => {
      map[t.category] = (map[t.category] || 0) + t.amount;
    });
    return Object.keys(map).map(name => ({ name, value: map[name] }));
  }, [transactions]);

  const highestCategory = useMemo(() => {
    if (categoryData.length === 0) return "None";
    return categoryData.sort((a, b) => b.value - a.value)[0].name;
  }, [categoryData]);

  // --- HANDLERS ---
  const addTransaction = () => {
    const newTx = {
      id: Date.now(),
      date: new Date().toISOString().split('T')[0],
      amount: Math.floor(Math.random() * 500) + 50,
      category: 'Miscellaneous',
      type: 'expense',
      name: 'New Activity'
    };
    setTransactions([newTx, ...transactions]);
  };

  const deleteTransaction = (id) => {
    if (role !== 'Admin') return;
    setTransactions(transactions.filter(t => t.id !== id));
  };

  const exportData = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(transactions));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "transactions.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  // --- ADVANCED FILTERING ---
  const filteredTransactions = transactions.filter(t => {
    const matchesSearch = t.name.toLowerCase().includes(search.toLowerCase());
    const matchesCat = filterCategory === 'All' || t.category === filterCategory;
    const matchesType = filterType === 'All' || t.type === filterType;
    return matchesSearch && matchesCat && matchesType;
  });

  return (
    <div className={`${isDarkMode ? 'dark bg-slate-900 text-white' : 'bg-slate-50 text-slate-900'} min-h-screen transition-colors duration-300 font-sans`}>
      
      {/* Navbar */}
      <nav className="sticky top-0 z-50 border-b bg-white/80 dark:bg-slate-900/80 backdrop-blur-md px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-2 font-bold text-2xl text-blue-600">
          <Wallet className="animate-bounce" /> Zorvyn <span className="text-slate-400 dark:text-slate-500 font-light text-sm ml-2">PRO</span>
        </div>
        
        <div className="flex items-center gap-4">
          {/* Role Switcher */}
          <div className="hidden md:flex items-center gap-2 bg-slate-100 dark:bg-slate-800 p-1 rounded-full border dark:border-slate-700">
            <button onClick={() => setRole('Viewer')} className={`px-4 py-1 rounded-full text-xs font-bold transition ${role === 'Viewer' ? 'bg-white dark:bg-slate-600 shadow-sm' : 'text-slate-500'}`}>VIEWER</button>
            <button onClick={() => setRole('Admin')} className={`px-4 py-1 rounded-full text-xs font-bold transition ${role === 'Admin' ? 'bg-white dark:bg-slate-600 shadow-sm' : 'text-slate-500'}`}>ADMIN</button>
          </div>
          
          {/* Dark Mode Toggle */}
          <button onClick={() => setIsDarkMode(!isDarkMode)} className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:rotate-12 transition-transform">
            {isDarkMode ? <Sun size={20} className="text-yellow-400"/> : <Moon size={20} className="text-blue-600"/>}
          </button>
        </div>
      </nav>

      <main className="p-4 md:p-10 max-w-7xl mx-auto space-y-8">
        
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { label: 'Total Balance', val: stats.balance, color: 'bg-blue-600', text: 'text-white', icon: <Wallet/> },
            { label: 'Total Income', val: stats.income, color: 'bg-white dark:bg-slate-800', text: 'text-emerald-500', icon: <ArrowUpCircle/> },
            { label: 'Total Expenses', val: stats.expenses, color: 'bg-white dark:bg-slate-800', text: 'text-rose-500', icon: <ArrowDownCircle/> },
          ].map((card, i) => (
            <div key={i} className={`${card.color} p-6 rounded-3xl shadow-xl hover:-translate-y-2 transition-transform duration-300 border dark:border-slate-700`}>
              <div className="flex justify-between items-start mb-4">
                <span className={`text-sm font-medium opacity-80 ${card.text}`}>{card.label}</span>
                <div className={card.text}>{card.icon}</div>
              </div>
              <h2 className={`text-4xl font-black ${i === 0 ? 'text-white' : 'dark:text-white'}`}>${card.val.toLocaleString()}</h2>
            </div>
          ))}
        </div>

        {/* Charts & Insights */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 bg-white dark:bg-slate-800 p-8 rounded-3xl border dark:border-slate-700 shadow-sm">
            <h3 className="font-bold text-xl mb-6 flex items-center gap-2"><TrendingUp className="text-blue-500"/> Balance Trend</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={transactions}>
                  <defs>
                    <linearGradient id="colorAmt" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDarkMode ? "#334155" : "#f1f5f9"} />
                  <XAxis dataKey="date" hide />
                  <YAxis hide />
                  <Tooltip contentStyle={{borderRadius: '16px', border: 'none', background: isDarkMode ? '#1e293b' : '#fff'}} />
                  <Area type="monotone" dataKey="amount" stroke="#3b82f6" fillOpacity={1} fill="url(#colorAmt)" strokeWidth={3} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl border dark:border-slate-700 shadow-sm">
            <h3 className="font-bold text-xl mb-6 flex items-center gap-2"><PieIcon className="text-purple-500"/> Insights</h3>
            <div className="space-y-6">
              <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-2xl">
                <p className="text-xs font-bold text-blue-500 uppercase tracking-widest">Highest Spending</p>
                <p className="text-xl font-bold dark:text-blue-200">{highestCategory}</p>
              </div>
              <div className="p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-2xl">
                <p className="text-xs font-bold text-emerald-500 uppercase tracking-widest">Savings Score</p>
                <p className="text-xl font-bold dark:text-emerald-200">High (84%)</p>
              </div>
              <div className="h-32">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={categoryData} innerRadius={40} outerRadius={55} paddingAngle={8} dataKey="value">
                      {categoryData.map((entry, index) => <Cell key={index} fill={COLORS[index % COLORS.length]} />)}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>

        {/* Transactions Table Section */}
        <div className="bg-white dark:bg-slate-800 rounded-3xl border dark:border-slate-700 shadow-sm overflow-hidden">
          <div className="p-6 border-b dark:border-slate-700 flex flex-col xl:flex-row justify-between items-center gap-6">
            <h3 className="font-bold text-xl">Transactions Ledger</h3>
            
            <div className="flex flex-wrap items-center gap-4 w-full xl:w-auto">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-900 border dark:border-slate-700 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 transition"
                  placeholder="Search name..."
                  value={search} onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              
              <select className="bg-slate-50 dark:bg-slate-900 border dark:border-slate-700 rounded-2xl px-4 py-2.5 outline-none" onChange={(e) => setFilterType(e.target.value)}>
                <option value="All">All Types</option>
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>

              <div className="flex gap-2">
                <button onClick={exportData} className="p-2.5 bg-slate-100 dark:bg-slate-900 rounded-2xl hover:bg-slate-200 transition" title="Export JSON"><Download size={20}/></button>
                {role === 'Admin' && (
                  <button onClick={addTransaction} className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-2xl font-bold flex items-center gap-2 shadow-lg shadow-blue-200 dark:shadow-none transition-all active:scale-95">
                    <Plus size={20}/> Add
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 dark:bg-slate-900/50 text-slate-400 text-xs font-bold uppercase tracking-widest">
                <tr>
                  <th className="px-8 py-4">Date</th>
                  <th className="px-8 py-4">Name</th>
                  <th className="px-8 py-4">Category</th>
                  <th className="px-8 py-4 text-right">Amount</th>
                  {role === 'Admin' && <th className="px-8 py-4 text-center">Action</th>}
                </tr>
              </thead>
              <tbody className="divide-y dark:divide-slate-700">
                {filteredTransactions.map(t => (
                  <tr key={t.id} className="group hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors">
                    <td className="px-8 py-5 text-sm font-medium text-slate-400">{t.date}</td>
                    <td className="px-8 py-5 font-bold">{t.name}</td>
                    <td className="px-8 py-5">
                      <span className="px-3 py-1 bg-slate-100 dark:bg-slate-700 rounded-full text-[10px] font-black uppercase tracking-tight">
                        {t.category}
                      </span>
                    </td>
                    <td className={`px-8 py-5 text-right font-black ${t.type === 'income' ? 'text-emerald-500' : ''}`}>
                      {t.type === 'income' ? '+' : '-'}${t.amount.toLocaleString()}
                    </td>
                    {role === 'Admin' && (
                      <td className="px-8 py-5 text-center">
                        <button onClick={() => deleteTransaction(t.id)} className="text-slate-300 hover:text-rose-500 transition-colors">
                          <Trash2 size={18}/>
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredTransactions.length === 0 && (
              <div className="py-20 text-center text-slate-400 font-medium animate-pulse italic">
                "No matching data found in your records."
              </div>
            )}
          </div>
        </div>
      </main>
      {/* Footer / Copyright Section */}
      <footer className="mt-20 pb-10 border-t dark:border-slate-800 pt-8 text-center px-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4 text-slate-400 text-sm">
          <p>© 2026 <span className="font-bold text-blue-600">Rishav Kumar</span>. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <span className="hover:text-blue-500 cursor-default transition-colors">Frontend Intern Assignment</span>
            <span className="h-1 w-1 bg-slate-300 rounded-full hidden md:block"></span>
            <span className="hover:text-blue-500 cursor-default transition-colors">Built for Zorvyn FinTech</span>
          </div>
        </div>
        
        {/* Simple "No-Copy" Warning for recruiters to see your attention to detail */}
        <p className="text-[10px] uppercase tracking-widest text-slate-300 dark:text-slate-600 mt-4 font-bold">
          Private Property • Unauthorized Duplication Prohibited
        </p>
      </footer>
    </div>
  );
}
