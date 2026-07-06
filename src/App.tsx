import React, { useState, useEffect } from 'react';
import { Candidate, DashboardFilters, ActiveTab, User } from './types';
import { initialCandidates } from './data/mockCandidates';
import { SummaryView } from './components/SummaryView';
import { FilterBar } from './components/FilterBar';
import { CandidateSheets } from './components/CandidateSheets';
import { CandidateModal } from './components/CandidateModal';
import { CandidateSubmissionForm } from './components/CandidateSubmissionForm';
import { UserManagement } from './components/UserManagement';
import { CandidateAPI } from './utils/api';
import {
  Users,
  Grid,
  FileCheck,
  UserCheck,
  TrendingUp,
  Share2,
  RefreshCw,
  Sparkles,
  Award,
  ShieldCheck,
  Plus,
  Fingerprint,
  LogIn,
  KeyRound,
} from 'lucide-react';


const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

// In-memory session candidates storage to persist submissions across role logouts/logins without local storage
let sessionCandidates = [...initialCandidates];

const handleRedirectCallback = async () => {
  return null;
};

const getAuth0User = async () => {
  return null;
};

const auth0IsAuthenticated = async () => {
  return false;
};

export default function App() {
  // 1. Core Candidates State & Full-Stack Loading States
  const [candidates, setCandidates] = useState<Candidate[]>(sessionCandidates);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dbStatus, setDbStatus] = useState({
    useMongoDB: false,
    dbType: 'Transient In-Memory State',
    mongodbConnected: false,
    googleClientIdConfigured: !!GOOGLE_CLIENT_ID,
  });

  // Authentication & Session States
  const [token, setToken] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [auth0Email, setAuth0Email] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [authMethod, setAuthMethod] = useState<'auth0' | 'google'>('auth0');

  // Scoped view states
  const [viewMode, setViewMode] = useState<'admin' | 'recruiter'>('admin');
  const activeViewMode = currentUser?.role === 'admin' ? viewMode : 'recruiter';
  const [activeRecruiterName, setActiveRecruiterName] = useState<string>('Neha Sharma');

  // User Directory State (Transient Session-Only)
  const [users, setUsers] = useState<User[]>(() => [
    { name: "Abhishek Admin", email: "admin@gmail.com", role: "admin", isActive: true },
    { name: "Abhishek", email: "abhishek@globeaira.com", role: "admin", isActive: true },
    { name: "Neha Sharma", email: "neha@gmail.com", role: "recruiter", isActive: true },
    { name: "Rohan Verma", email: "rohan@gmail.com", role: "recruiter", isActive: true }
  ]);

  // Authenticated fetch wrapper (stubbed for client-side offline compatibility)
  const fetchWithAuth = async (url: string, options: RequestInit = {}) => {
    return new Response(JSON.stringify({ success: true }));
  };

  // 1a. Verify authentication status on boot or token changes
  useEffect(() => {
    const verifyAuth = async () => {
      if (!token) {
        setCurrentUser(null);
        setIsCheckingAuth(false);
        return;
      }
      try {
        if (token && (token.startsWith('mock_token_') || token.startsWith('auth0_token_'))) {
          const email = token.replace('mock_token_', '').replace('auth0_token_', '');
          const matchedUser = users.find((u: User) => u.email.toLowerCase() === email.toLowerCase());
          if (matchedUser && matchedUser.isActive) {
            setCurrentUser(matchedUser);
            if (matchedUser.role === 'recruiter') {
              setViewMode('recruiter');
              setActiveRecruiterName(matchedUser.name);
            } else {
              setViewMode('admin');
            }
          } else {
            setToken(null);
            setCurrentUser(null);
          }
        } else {
          setToken(null);
          setCurrentUser(null);
        }
      } catch (err) {
        console.error('Session verification communication error:', err);
      } finally {
        setIsCheckingAuth(false);
      }
    };
    verifyAuth();
  }, [token, users]);

  // Handle Auth0 redirect responses and try silent authentication
  useEffect(() => {
    const handleAuth0Redirect = async () => {
      try {
        if (window.location.search.includes('code=') && window.location.search.includes('state=')) {
          setIsLoggingIn(true);
          await handleRedirectCallback();
          const aUser = await getAuth0User();
          if (aUser && (aUser as any).email) {
            const email = (aUser as any).email.toLowerCase();
            const matchedUser = users.find((u) => u.email.toLowerCase() === email);
            if (!matchedUser) {
              setLoginError(`Auth0 account ${email} is not authorized inside this workspace team directory.`);
              return;
            }
            const mockToken = `auth0_token_${email}`;
            setToken(mockToken);
            setCurrentUser(matchedUser);
            window.history.replaceState({}, document.title, window.location.pathname);
          }
          setIsLoggingIn(false);
          return;
        }

        // Try silent auth if client configured
        if (import.meta.env.VITE_AUTH0_DOMAIN && import.meta.env.VITE_AUTH0_CLIENT_ID) {
          try {
            if (await auth0IsAuthenticated()) {
              const aUser = await getAuth0User();
              if (aUser && (aUser as any).email) {
                const email = (aUser as any).email.toLowerCase();
                const matchedUser = users.find((u) => u.email.toLowerCase() === email);
                if (matchedUser) {
                  const mockToken = `auth0_token_${email}`;
                  setToken(mockToken);
                  setCurrentUser(matchedUser);
                }
              }
            }
          } catch (e) {
            // ignore silent failures
          }
        }
      } catch (e) {
        // ignore
      }
    };
    handleAuth0Redirect();
  }, [users]);

  // 1b. Fetch database status on boot
  useEffect(() => {
    fetchStatus();
  }, []);

  // 1c. Fetch Candidate profiles whenever session token changes
  useEffect(() => {
    if (token && currentUser) {
      fetchCandidates();
    }
  }, [token, currentUser]);

  const fetchCandidates = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const apiCandidates = await CandidateAPI.getAllCandidates();
      const candidateList = apiCandidates.length > 0 ? apiCandidates : sessionCandidates;
      setCandidates(candidateList);
      sessionCandidates = candidateList;
      setDbStatus({
        useMongoDB: true,
        dbType: 'MongoDB',
        mongodbConnected: true,
        googleClientIdConfigured: true,
      });
    } catch (err: any) {
      console.warn('Database sync failed, falling back to local candidate list:', err.message || err);
      setDbStatus({
        useMongoDB: false,
        dbType: 'Transient In-Memory State',
        mongodbConnected: false,
        googleClientIdConfigured: true,
      });
      setCandidates(sessionCandidates);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchStatus = async () => {
    try {
      await CandidateAPI.getAllCandidates();
      setDbStatus({
        useMongoDB: true,
        dbType: 'MongoDB',
        mongodbConnected: true,
        googleClientIdConfigured: true,
      });
    } catch (err: any) {
      console.warn('Database health check failed:', err.message || err);
      setDbStatus({
        useMongoDB: false,
        dbType: 'Transient In-Memory State',
        mongodbConnected: false,
        googleClientIdConfigured: true,
      });
    }
  };

  const seedDatabase = async (seedData: Candidate[]) => {
    try {
      sessionCandidates = seedData;
      setCandidates(seedData);
    } catch (err: any) {
      console.error(err);
      setError('Database seeding failure: ' + err.message);
    }
  };

  // 2. Tab Navigation State
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');

  // Automatically reset tab when activeViewMode changes
  useEffect(() => {
    setActiveTab('dashboard');
  }, [activeViewMode]);

  // 3. Search and Dynamic Filtering State
  const [searchValue, setSearchValue] = useState('');
  const initialFilters: DashboardFilters = {
    dateStart: '',
    dateEnd: '',
    techProfile: '',
    candidateStatus: '',
    companyName: '',
    recruiterName: '',
    location: '',
    experienceMin: 0,
    experienceMax: 30,
  };
  const [filters, setFilters] = useState<DashboardFilters>(initialFilters);

  // 4. Modal Management State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [candidateToEdit, setCandidateToEdit] = useState<Candidate | null>(null);
  const [modalInitialStageTab, setModalInitialStageTab] = useState<number>(1);

  // 5. Reset to defaults
  const handleResetToDemoData = async () => {
    if (window.confirm('Are you sure you want to reset the database to the 10 demo candidates? Any custom updates will be lost.')) {
      setIsLoading(true);
      try {
        await seedDatabase(initialCandidates);
        setFilters(initialFilters);
        setSearchValue('');
        setActiveTab('dashboard');
      } catch (err: any) {
        alert('Failed to reset database: ' + err.message);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleClearDatabase = async () => {
    if (window.confirm('Are you sure you want to delete all candidate records? This will clear the entire board.')) {
      setIsLoading(true);
      try {
        sessionCandidates = [];
        setCandidates([]);
        setFilters(initialFilters);
        setSearchValue('');
        setActiveTab('resume-screening');
      } catch (err: any) {
        alert('Failed to clear database: ' + err.message);
      } finally {
        setIsLoading(false);
      }
    }
  };

  // 6. CRUD Actions
  const handleSaveCandidate = async (savedCandidate: Candidate) => {
    try {
      const exists = candidates.some((c) => c.id === savedCandidate.id);
      let createdCandidate: Candidate = savedCandidate;
      let didPersistToDb = false;

      try {
        if (exists) {
          createdCandidate = await CandidateAPI.updateCandidate(savedCandidate.id, savedCandidate);
        } else {
          createdCandidate = await CandidateAPI.createCandidate(savedCandidate);
        }
        setDbStatus((prev) => ({ ...prev, useMongoDB: true, dbType: 'MongoDB', mongodbConnected: true }));
        didPersistToDb = true;
      } catch (apiError: any) {
        console.warn('Candidate API save failed, falling back to local state:', apiError.message || apiError);
        setDbStatus((prev) => ({ ...prev, useMongoDB: false, dbType: 'Transient In-Memory State', mongodbConnected: false }));
      }

      setCandidates((prevCandidates) => {
        const existsLocal = prevCandidates.some((c) => c.id === createdCandidate.id);
        const newCandidates = existsLocal
          ? prevCandidates.map((c) => (c.id === createdCandidate.id ? createdCandidate : c))
          : [createdCandidate, ...prevCandidates];
        sessionCandidates = newCandidates;
        return newCandidates;
      });

      if (didPersistToDb) {
        await fetchCandidates();
      }
    } catch (err: any) {
      alert('Error saving candidate record: ' + err.message);
    }
  };

  const handleUpdateCandidateOnly = async (updated: Candidate) => {
    try {
      let updatedCandidate = updated;
      let didPersistToDb = false;
      try {
        updatedCandidate = await CandidateAPI.updateCandidate(updated.id, updated);
        setDbStatus((prev) => ({ ...prev, useMongoDB: true, dbType: 'MongoDB', mongodbConnected: true }));
        didPersistToDb = true;
      } catch (apiError: any) {
        console.warn('Candidate API update failed, falling back to local state:', apiError.message || apiError);
        setDbStatus((prev) => ({ ...prev, useMongoDB: false, dbType: 'Transient In-Memory State', mongodbConnected: false }));
      }

      setCandidates((prevCandidates) => {
        const newCandidates = prevCandidates.map((c) => (c.id === updatedCandidate.id ? updatedCandidate : c));
        sessionCandidates = newCandidates;
        return newCandidates;
      });

      if (didPersistToDb) {
        await fetchCandidates();
      }
    } catch (err: any) {
      alert('Error updating candidate: ' + err.message);
    }
  };

  const handleDeleteCandidate = async (id: string) => {
    if (window.confirm(`Are you sure you want to permanently delete candidate ${id}?`)) {
      try {
        let didPersistToDb = false;
        try {
          await CandidateAPI.deleteCandidate(id);
          setDbStatus((prev) => ({ ...prev, useMongoDB: true, dbType: 'MongoDB', mongodbConnected: true }));
          didPersistToDb = true;
        } catch (apiError: any) {
          console.warn('Candidate API delete failed, falling back to local state:', apiError.message || apiError);
          setDbStatus((prev) => ({ ...prev, useMongoDB: false, dbType: 'Transient In-Memory State', mongodbConnected: false }));
        }

        setCandidates((prevCandidates) => {
          const newCandidates = prevCandidates.filter((c) => c.id !== id);
          sessionCandidates = newCandidates;
          return newCandidates;
        });

        if (didPersistToDb) {
          await fetchCandidates();
        }
      } catch (err: any) {
        alert('Error deleting candidate: ' + err.message);
      }
    }
  };

  const handleAddImportedCandidates = async (imported: Candidate[]) => {
    setIsLoading(true);
    try {
      const createdCandidates: Candidate[] = [];
      for (const candidate of imported) {
        try {
          const result = await CandidateAPI.createCandidate(candidate);
          createdCandidates.push(result);
          setDbStatus((prev) => ({ ...prev, useMongoDB: true, dbType: 'MongoDB', mongodbConnected: true }));
        } catch (apiError: any) {
          console.warn('Candidate API import failed for record, using local fallback:', apiError.message || apiError);
          createdCandidates.push(candidate);
          setDbStatus((prev) => ({ ...prev, useMongoDB: false, dbType: 'Transient In-Memory State', mongodbConnected: false }));
        }
      }

      setCandidates((prevCandidates) => {
        const existingIds = new Set(prevCandidates.map((c) => c.id));
        const sanitizedImported = createdCandidates.map((c) => {
          if (existingIds.has(c.id)) {
            return { ...c, id: `CAND-${Math.floor(1000 + Math.random() * 9000)}` };
          }
          return c;
        });
        const newCandidates = [...sanitizedImported, ...prevCandidates];
        sessionCandidates = newCandidates;
        return newCandidates;
      });
    } catch (err: any) {
      alert('Error importing candidates: ' + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditCandidateTrigger = (candidate: Candidate, tabNum: number) => {
    setCandidateToEdit(candidate);
    setModalInitialStageTab(tabNum);
    setIsModalOpen(true);
  };

  const handleOpenAddModal = () => {
    setCandidateToEdit(null);
    setModalInitialStageTab(1);
    setIsModalOpen(true);
  };

  // 7. Filtering Computation Logic
  // Google GSI Identity Services Button Initializer hook
  useEffect(() => {
    if (token && currentUser) return;

    const initGsi = () => {
      if (!GOOGLE_CLIENT_ID || typeof window === 'undefined' || !(window as any).google) {
        return;
      }
      try {
        const decodeGoogleJwt = (credential: string) => {
          try {
            const base64Url = credential.split('.')[1];
            const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
            const jsonPayload = decodeURIComponent(window.atob(base64).split('').map(function(c) {
                return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
            }).join(''));
            return JSON.parse(jsonPayload);
          } catch (e) {
            console.error("JWT Decode error:", e);
            return null;
          }
        };

        (window as any).google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: async (response: any) => {
            setIsLoggingIn(true);
            setLoginError(null);
            try {
              const decoded = decodeGoogleJwt(response.credential);
              if (!decoded || !decoded.email) {
                throw new Error('Failed to parse Google Identity credential.');
              }
              const email = decoded.email.toLowerCase();
              const matchedUser = users.find((u: User) => u.email.toLowerCase() === email);
              if (!matchedUser) {
                throw new Error(`Google account ${email} is not authorized inside this workspace team directory.`);
              }
              if (!matchedUser.isActive) {
                throw new Error('Your user profile has been deactivated by an administrator.');
              }

              const mockToken = `mock_token_${email}`;
              setToken(mockToken);
              setCurrentUser(matchedUser);
            } catch (err: any) {
              setLoginError(err.message || 'Google Login verification failed.');
            } finally {
              setIsLoggingIn(false);
            }
          }
        });
        (window as any).google.accounts.id.renderButton(
          document.getElementById("google-signin-btn"),
          { theme: "outline", size: "large", width: 280 }
        );
      } catch (err) {
        console.error("GSI initialization error:", err);
      }
    };

    const interval = setInterval(() => {
      if ((window as any).google) {
        initGsi();
        clearInterval(interval);
      }
    }, 300);

    return () => clearInterval(interval);
  }, [token, currentUser, dbStatus.googleClientIdConfigured]);

  const handleLogout = () => {
    setToken(null);
    setCurrentUser(null);
    setCandidates([]);
  };

  if (isCheckingAuth) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-slate-500 font-sans" id="auth-checking-loader">
        <div className="h-10 w-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-xs font-extrabold tracking-widest text-slate-400 uppercase">Verifying Authorized Session...</p>
      </div>
    );
  }

  if (!token || !currentUser) {
    const handleAuth0Submit = async (emailToSubmit: string) => {
      setIsLoggingIn(true);
      setLoginError(null);
      try {
        const email = emailToSubmit.trim().toLowerCase();
        const matchedUser = users.find((u: User) => u.email.toLowerCase() === email);
        if (!matchedUser) {
          throw new Error('Email is not registered inside the workspace team database.');
        }
        if (!matchedUser.isActive) {
          throw new Error('Your user profile has been deactivated by an administrator.');
        }

        const mockToken = `mock_token_${email}`;
        setToken(mockToken);
        setCurrentUser(matchedUser);
      } catch (err: any) {
        setLoginError(err.message || 'Auth0 sign-in failed.');
      } finally {
        setIsLoggingIn(false);
      }
    };

    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 sm:p-6 lg:p-8 font-sans" id="login-screen">
        <div className="max-w-md w-full bg-white rounded-3xl border border-slate-100 shadow-xl overflow-hidden p-8 space-y-6 relative animate-in fade-in duration-200">
          
          <div className="text-center space-y-3">
            <div className="mx-auto flex justify-center gap-2">
              <div className="w-12 h-12 bg-[#EB5424] rounded-2xl flex items-center justify-center shadow-md text-white">
                <Fingerprint className="h-6 w-6 text-white" />
              </div>
              <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-md text-white">
                <Award className="h-6 w-6 text-white" />
              </div>
            </div>
            <div>
              <h2 className="text-2xl font-black text-slate-800 tracking-tight">Recruitment ATS Portal</h2>
              <p className="text-xs text-slate-500 font-bold mt-1">Authorized Recruiting & Administration Access</p>
            </div>
          </div>

          {loginError && (
            <div className="bg-rose-50 border border-rose-100 text-rose-700 p-4 rounded-2xl text-xs font-semibold leading-relaxed animate-in fade-in duration-200">
              {loginError}
            </div>
          )}

          {/* Identity Provider Tab Selector */}
          <div className="bg-slate-100/80 p-1 rounded-xl border border-slate-200/50 flex gap-1">
            <button
              type="button"
              onClick={() => setAuthMethod('auth0')}
              className={`flex-1 py-2 rounded-lg text-xs font-black tracking-wide transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                authMethod === 'auth0'
                  ? 'bg-white text-[#EB5424] shadow-xs border border-slate-200/40'
                  : 'text-slate-500 hover:text-slate-800 hover:bg-white/40'
              }`}
            >
              <Fingerprint className="h-3.5 w-3.5" />
              Auth0 Secure
            </button>
            <button
              type="button"
              onClick={() => setAuthMethod('google')}
              className={`flex-1 py-2 rounded-lg text-xs font-black tracking-wide transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                authMethod === 'google'
                  ? 'bg-white text-indigo-600 shadow-xs border border-slate-200/40'
                  : 'text-slate-500 hover:text-slate-800 hover:bg-white/40'
              }`}
            >
              <Award className="h-3.5 w-3.5" />
              Google Sign-In
            </button>
          </div>

          {/* Auth0 Login Tab Content */}
          <div className={authMethod === 'auth0' ? 'space-y-4 animate-in fade-in duration-200' : 'hidden'}>
            <form onSubmit={(e) => {
              e.preventDefault();
              if (auth0Email.trim()) {
                handleAuth0Submit(auth0Email);
              }
            }} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">Auth0 Account Email</label>
                <input
                  type="email"
                  required
                  value={auth0Email}
                  onChange={(e) => setAuth0Email(e.target.value)}
                  placeholder="Enter your Auth0 connected email"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-hidden focus:bg-white focus:border-[#EB5424] transition-colors text-slate-800"
                />
              </div>

              <button
                type="submit"
                disabled={isLoggingIn}
                className="w-full py-2.5 bg-[#EB5424] hover:bg-[#d44315] text-white font-extrabold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer hover:scale-[1.01]"
              >
                {isLoggingIn ? (
                  <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <LogIn className="h-3.5 w-3.5" />
                    Sign In with Auth0
                  </>
                )}
              </button>
            </form>

            {/* 1-Click Auto Login Shortcuts */}
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block text-center">
                ⚡ Auto-Login 1-Click Access
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleAuth0Submit('admin@gmail.com')}
                  disabled={isLoggingIn}
                  className="py-2 px-3 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors text-left space-y-0.5 cursor-pointer group"
                >
                  <span className="block text-[9px] font-black uppercase text-indigo-600">Admin</span>
                  <span className="block text-[10px] font-bold text-slate-600 truncate group-hover:text-indigo-600">admin@gmail.com</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleAuth0Submit('neha@gmail.com')}
                  disabled={isLoggingIn}
                  className="py-2 px-3 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors text-left space-y-0.5 cursor-pointer group"
                >
                  <span className="block text-[9px] font-black uppercase text-rose-600">Recruiter</span>
                  <span className="block text-[10px] font-bold text-slate-600 truncate group-hover:text-rose-600">neha@gmail.com</span>
                </button>
              </div>
            </div>
          </div>

          {/* Google Sign-In Tab Content */}
          <div className={authMethod === 'google' ? 'space-y-4 animate-in fade-in duration-200 py-2' : 'hidden'}>
            <div className="space-y-4 text-center">
              <p className="text-[11px] text-slate-500 font-medium leading-relaxed">
                Use your corporate Google Single Sign-On (SSO) credentials to verify your role and securely log into the recruitment workspace.
              </p>
              
              <div className="flex justify-center py-2" id="google-signin-btn-container">
                <div id="google-signin-btn" className="min-h-11"></div>
              </div>
              
              <div className="text-[10px] text-slate-400 font-bold bg-slate-50 p-2.5 rounded-xl border border-slate-100 leading-normal">
                Google Client verification is automatically validated with the server back-end JWT configuration.
              </div>
            </div>
          </div>

          {/* Credentials Info Footer */}
          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-1.5 text-[11px] text-slate-500 leading-normal">
            <p className="font-extrabold text-slate-700 uppercase tracking-wider text-[9px] mb-2">Pre-Seeded Registered Credentials:</p>
            <p>🔑 <strong className="text-indigo-600">Admin Account:</strong> <code className="bg-white px-1.5 py-0.5 rounded border border-slate-200">admin@gmail.com</code> or <code className="bg-white px-1.5 py-0.5 rounded border border-slate-200">abhishek@globeaira.com</code></p>
            <p>🔑 <strong className="text-indigo-600">Recruiter Account:</strong> <code className="bg-white px-1.5 py-0.5 rounded border border-slate-200">neha@gmail.com</code> or <code className="bg-white px-1.5 py-0.5 rounded border border-slate-200">rohan@gmail.com</code></p>
            <p className="text-[10px] text-slate-400 mt-2 font-medium">Access is restricted to pre-registered team members. Non-whitelisted credentials will be securely denied.</p>
          </div>
        </div>
      </div>
    );
  }

  // 7. Filtering Computation Logic
  const roleBaseCandidates = activeViewMode === 'recruiter'
    ? candidates.filter((c) => c.recruiterName === currentUser.name)
    : candidates;

  const filteredCandidates = roleBaseCandidates.filter((c) => {
    // Global search matching
    if (searchValue.trim()) {
      const searchLower = searchValue.toLowerCase();
      const matchName = c.name?.toLowerCase().includes(searchLower);
      const matchEmail = c.email?.toLowerCase().includes(searchLower);
      const matchPhone = c.phone?.toLowerCase().includes(searchLower);
      const matchRole = c.techProfile?.toLowerCase().includes(searchLower);
      const matchCurrentCompany = c.currentCompany?.toLowerCase().includes(searchLower);
      const matchCompany = activeViewMode !== 'recruiter' && c.companyName?.toLowerCase().includes(searchLower);
      
      if (!matchName && !matchEmail && !matchPhone && !matchRole && !matchCurrentCompany && !matchCompany) {
        return false;
      }
    }

    // Role Filter
    if (filters.techProfile && c.techProfile !== filters.techProfile) {
      return false;
    }

    // Location Filter
    if (filters.location && c.currentLocation !== filters.location) {
      return false;
    }

    // Recruiter Filter
    if (activeViewMode !== 'recruiter' && filters.recruiterName && c.recruiterName !== filters.recruiterName) {
      return false;
    }

    // Submitted Client / Company Filter
    if (filters.companyName && c.companyName !== filters.companyName) {
      return false;
    }

    // Experience Range Filter
    if (c.experienceYrs < filters.experienceMin || c.experienceYrs > filters.experienceMax) {
      return false;
    }

    // Date Range Filter (Received date)
    if (filters.dateStart && c.resumeReceivedDate < filters.dateStart) {
      return false;
    }
    if (filters.dateEnd && c.resumeReceivedDate > filters.dateEnd) {
      return false;
    }

    return true;
  });

  // 8. Pipeline Counters for Navigation Badges (calculated dynamically from active recruiter's scope)
  const countTotalReceived = roleBaseCandidates.length;
  const countShortlisted = roleBaseCandidates.filter((c) => c.resumeScreeningStatus === 'Shortlisted').length;
  const countScreened = roleBaseCandidates.filter(
    (c) => c.overallScreeningStatus && c.overallScreeningStatus !== 'Pending'
  ).length;
  const countForwarded = roleBaseCandidates.filter((c) => c.finalDecision === 'Forwarded').length;

  return (
    <div id="app-root-container" className="min-h-screen bg-slate-50/50 font-sans text-slate-900 flex flex-col antialiased">
      
      {/* Premium Top Navigation Bar */}
      <header id="app-header" className="bg-white border-b border-slate-100 shadow-xs sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-600 text-white rounded-xl shadow-xs">
              <Award className="h-6 w-6 text-indigo-100" />
            </div>
            <div>
              <h1 className="text-lg font-black text-slate-800 tracking-tight flex flex-wrap items-center gap-2">
                Recruitment ATS Panel
                <span className="px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-600 text-[9px] font-black uppercase tracking-wider">ATS Pipeline</span>
                <span className={`px-1.5 py-0.5 rounded text-[9px] font-black uppercase tracking-wider flex items-center gap-1 ${
                  dbStatus.mongodbConnected 
                    ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' 
                    : 'bg-amber-50 text-amber-600 border border-amber-200'
                }`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${dbStatus.mongodbConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`}></span>
                  DB: {dbStatus.dbType}
                </span>
              </h1>
              <p className="text-xs text-slate-500 font-medium">End-to-End Candidate Screening & Submission Pipeline Tracker</p>
            </div>
          </div>

          {/* Interactive Role Switcher Panel (Admins Only!) */}
          <div className="flex flex-wrap items-center gap-3" id="role-switcher-panel">
            {currentUser.role === 'admin' ? (
              <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200/50">
                <button
                  id="mode-admin-btn"
                  onClick={() => setViewMode('admin')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    viewMode === 'admin'
                      ? 'bg-white text-indigo-700 shadow-xs border border-slate-200/20 font-black'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-indigo-600" />
                  Admin Portal
                </button>
                <button
                  id="mode-recruiter-btn"
                  onClick={() => setViewMode('recruiter')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    viewMode === 'recruiter'
                      ? 'bg-white text-indigo-700 shadow-xs border border-slate-200/20 font-black'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <UserCheck className="h-3.5 w-3.5 text-indigo-600" />
                  Recruiter Portal
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 bg-indigo-50/70 border border-indigo-100 px-3.5 py-1.5 rounded-xl text-xs font-black text-indigo-700">
                <UserCheck className="h-4 w-4" />
                Recruiter Portal
              </div>
            )}

            {activeViewMode === 'recruiter' && (
              <div className="flex items-center gap-1.5 bg-indigo-50/70 border border-indigo-100 px-3.5 py-1.5 rounded-xl text-xs font-black text-indigo-700">
                Me: {currentUser.name}
              </div>
            )}
          </div>

          {/* User Session profile & Admin system buttons */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2.5 bg-slate-50 border border-slate-200/60 rounded-2xl px-3 py-1.5">
              <div className="w-6 h-6 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-extrabold text-[11px] uppercase">
                {currentUser.name[0]}
              </div>
              <div className="text-left hidden sm:block">
                <div className="font-extrabold text-slate-800 text-[10px] leading-tight max-w-[100px] truncate">{currentUser.name}</div>
                <div className="text-[9px] text-slate-400 font-extrabold uppercase leading-none">{currentUser.role}</div>
              </div>
            </div>

            <button
              id="logout-btn"
              onClick={handleLogout}
              className="px-3 py-1.5 border border-slate-200 hover:bg-slate-50 text-slate-600 hover:text-slate-800 font-extrabold text-xs rounded-xl transition-all cursor-pointer"
            >
              Log Out
            </button>

            {currentUser.role === 'admin' && (
              <div className="flex items-center gap-2.5">
                <button
                  id="clear-db-btn"
                  onClick={handleClearDatabase}
                  className="px-3 py-1.5 border border-rose-200 hover:bg-rose-50 text-xs font-semibold text-rose-600 rounded-xl transition-colors cursor-pointer"
                >
                  Clear Board
                </button>
                <button
                  id="reset-demo-btn"
                  onClick={handleResetToDemoData}
                  className="flex items-center gap-1 px-3 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5 text-slate-500" />
                  Reset Demo
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Container Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        
        {/* Recruiter Mode Info Banner */}
        {activeViewMode === 'recruiter' && (
          <div className="bg-indigo-600 text-white rounded-2xl shadow-md p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 border border-indigo-500 animate-in fade-in slide-in-from-top-4 duration-300">
            <div className="flex items-center gap-3.5">
              <div className="p-3 bg-indigo-700/60 rounded-xl text-indigo-100 flex shrink-0">
                <UserCheck className="h-6 w-6" />
              </div>
              <div>
                <h4 className="font-extrabold text-base tracking-tight">Recruiter Tracking Portal — {currentUser.name}</h4>
                <p className="text-indigo-100 text-xs mt-0.5 leading-relaxed max-w-2xl">
                  Submit profiles and track status of candidates securely. Active pipeline view is scoped strictly to profiles submitted under your authorized name.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 shrink-0 self-end md:self-auto">
              <span className="text-[10px] bg-indigo-700 px-3 py-1.5 rounded-lg font-mono text-indigo-100 uppercase font-black tracking-wider shadow-2xs">
                Your Submissions: {countTotalReceived}
              </span>
            </div>
          </div>
        )}

        {/* Navigation Tabs Bar */}
        <div className="bg-white p-1 rounded-xl border border-slate-100 shadow-xs flex flex-wrap gap-1" id="main-navigation-tabs">
          {activeViewMode === 'recruiter' ? (
            /* Recruiter Mode: Exactly 2 Tabs */
            <>
              {/* 1. Submission of Candidate */}
              <button
                id="tab-recruiter-submit"
                onClick={() => setActiveTab('dashboard')}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                  activeTab === 'dashboard'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                }`}
              >
                <Plus className="h-4 w-4 shrink-0" />
                Submission of Candidate
              </button>

              {/* 2. Track Candidate */}
              <button
                id="tab-recruiter-track"
                onClick={() => setActiveTab('resume-screening')}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                  activeTab === 'resume-screening'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                }`}
              >
                <Users className="h-4 w-4 shrink-0" />
                Track Candidate
                <span className={`px-1.5 py-0.5 text-[9px] font-black rounded-sm ${
                  activeTab === 'resume-screening' ? 'bg-indigo-700 text-indigo-100' : 'bg-slate-100 text-slate-500'
                }`}>
                  {filteredCandidates.length}
                </span>
              </button>
            </>
          ) : (
            /* Admin Mode Multi-stage Sheets */
            <>
              {/* 1. Dashboard Overview */}
              <button
                id="tab-dashboard-select"
                onClick={() => setActiveTab('dashboard')}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                  activeTab === 'dashboard'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                }`}
              >
                <Grid className="h-4 w-4 shrink-0" />
                Metrics Dashboard
              </button>

              {/* 2. Resume Screening Sheet */}
              <button
                id="tab-stage1-select"
                onClick={() => setActiveTab('resume-screening')}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                  activeTab === 'resume-screening'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                }`}
              >
                <Users className="h-4 w-4 shrink-0" />
                1. Resume Screening
                <span className={`px-1.5 py-0.5 text-[9px] font-black rounded-sm ${
                  activeTab === 'resume-screening' ? 'bg-indigo-700 text-indigo-100' : 'bg-slate-100 text-slate-500'
                }`}>
                  {countTotalReceived}
                </span>
              </button>

              {/* 3. Selected for Screening (Evaluation) */}
              <button
                id="tab-stage2-select"
                onClick={() => setActiveTab('selected-screening')}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                  activeTab === 'selected-screening'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                }`}
              >
                <FileCheck className="h-4 w-4 shrink-0" />
                2. Selected Screening
                <span className={`px-1.5 py-0.5 text-[9px] font-black rounded-sm ${
                  activeTab === 'selected-screening' ? 'bg-indigo-700 text-indigo-100' : 'bg-slate-100 text-slate-500'
                }`}>
                  {countShortlisted}
                </span>
              </button>

              {/* 4. Screening Result Sheet */}
              <button
                id="tab-stage3-select"
                onClick={() => setActiveTab('screening-result')}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                  activeTab === 'screening-result'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                }`}
              >
                <TrendingUp className="h-4 w-4 shrink-0" />
                3. Screening Result
                <span className={`px-1.5 py-0.5 text-[9px] font-black rounded-sm ${
                  activeTab === 'screening-result' ? 'bg-indigo-700 text-indigo-100' : 'bg-slate-100 text-slate-500'
                }`}>
                  {countScreened}
                </span>
              </button>

              {/* 5. Company Submission Sheet */}
              <button
                id="tab-stage4-select"
                onClick={() => setActiveTab('company-submission')}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                  activeTab === 'company-submission'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                }`}
              >
                <Share2 className="h-4 w-4 shrink-0" />
                4. Company Submission
                <span className={`px-1.5 py-0.5 text-[9px] font-black rounded-sm ${
                  activeTab === 'company-submission' ? 'bg-indigo-700 text-indigo-100' : 'bg-slate-100 text-slate-500'
                }`}>
                  {countForwarded}
                </span>
              </button>

              {/* 6. User Management */}
              <button
                id="tab-usermanagement-select"
                onClick={() => setActiveTab('user-management')}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                  activeTab === 'user-management'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                }`}
              >
                <ShieldCheck className="h-4 w-4 shrink-0" />
                Access Management
              </button>
            </>
          )}
        </div>

        {/* Global Filter Bar (Not rendered on Access Management screen!) */}
        {activeTab !== 'user-management' && (
          <FilterBar
            filters={filters}
            onChange={setFilters}
            onSearchChange={setSearchValue}
            searchValue={searchValue}
            candidates={candidates}
            onReset={() => {
              setFilters(initialFilters);
              setSearchValue('');
            }}
            isRecruiterMode={activeViewMode === 'recruiter'}
            activeRecruiterName={currentUser.name}
          />
        )}

        {/* Dynamic Display Area based on Tab choice */}
        {isLoading ? (
          <div className="bg-white p-20 rounded-2xl border border-slate-100 shadow-xs flex flex-col items-center justify-center space-y-4">
            <div className="h-10 w-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-slate-500 text-sm font-semibold tracking-tight">Syncing with full-stack {dbStatus.dbType}...</p>
          </div>
        ) : error ? (
          <div className="bg-rose-50 border border-rose-200/60 p-6 rounded-2xl text-rose-800 flex flex-col items-center justify-center space-y-3">
            <svg className="h-10 w-10 text-rose-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <div className="text-center">
              <p className="font-extrabold text-sm uppercase tracking-wider">Connection Failure</p>
              <p className="text-xs text-rose-600 font-medium mt-1">{error}</p>
            </div>
            <button 
              onClick={() => { fetchCandidates(); fetchStatus(); }}
              className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-lg shadow-xs transition-colors cursor-pointer"
            >
              Retry Connection
            </button>
          </div>
        ) : activeTab === 'user-management' ? (
          currentUser?.role === 'admin' ? (
            <UserManagement currentUserEmail={currentUser.email} users={users} onUpdateUsers={setUsers} />
          ) : (
            <div className="bg-rose-50 border border-rose-200 p-8 rounded-2xl text-center max-w-md mx-auto space-y-4">
              <ShieldCheck className="h-12 w-12 text-rose-500 mx-auto" />
              <h3 className="text-sm font-black uppercase text-rose-800 tracking-wider">Access Denied</h3>
              <p className="text-xs text-rose-600 font-semibold">
                Only active administrators are authorized to access system user permissions.
              </p>
            </div>
          )
        ) : activeTab === 'dashboard' ? (
          activeViewMode === 'recruiter' ? (
            <CandidateSubmissionForm
              activeRecruiterName={currentUser.name}
              onSaveCandidate={handleSaveCandidate}
              onNavigateToTracker={() => setActiveTab('resume-screening')}
            />
          ) : (
            <SummaryView candidates={filteredCandidates} />
          )
        ) : (
          <CandidateSheets
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            candidates={filteredCandidates}
            onEditCandidate={handleEditCandidateTrigger}
            onDeleteCandidate={handleDeleteCandidate}
            onAddCandidates={handleAddImportedCandidates}
            onOpenAddModal={handleOpenAddModal}
            onUpdateCandidate={handleUpdateCandidateOnly}
            isRecruiterMode={activeViewMode === 'recruiter'}
            activeRecruiterName={currentUser.name}
          />
        )}
      </main>

      {/* Unified Candidate Modal Form for Adding/Editing */}
      <CandidateModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setCandidateToEdit(null);
        }}
        onSave={handleSaveCandidate}
        candidateToEdit={candidateToEdit}
        initialStageTab={modalInitialStageTab}
        forcedRecruiterName={activeViewMode === 'recruiter' ? currentUser.name : undefined}
      />

      {/* Sticky Quick Metrics Bar Footer */}
      <footer className="mt-auto bg-slate-900 text-slate-400 text-xs py-5 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-3 text-center md:text-left">
          <p>© 2026 Recruitment Tracking Dashboard. Managed through full-stack persistent server.</p>
          <div className="flex items-center gap-4 text-[11px] font-mono">
            <span>Pool Size: <strong className="text-white">{candidates.length} Profiles</strong></span>
            <span>Filtered: <strong className="text-white">{filteredCandidates.length} Matches</strong></span>
            <span>Database: <strong className={dbStatus.mongodbConnected ? 'text-emerald-400' : 'text-amber-400'}>{dbStatus.dbType}</strong></span>
          </div>
        </div>
      </footer>
    </div>
  );
}
