import React, { useState, useEffect } from 'react';
import { INDIA_STATES_AND_DISTRICTS, getStateOfDistrict } from '../data/indiaStatesDistricts';
import { AUTHORITY_MAPPING, getAuthorityEmail } from '../data';
import { 
  Building2, 
  MapPin, 
  Lock, 
  ChevronRight, 
  Briefcase, 
  Eye, 
  FileCheck, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  Megaphone, 
  PlusCircle, 
  FileText, 
  Image as ImageIcon,
  Send,
  Sparkles,
  ExternalLink,
  ShieldAlert,
  Loader2,
  Trash2,
  Search,
  Calendar,
  FileSpreadsheet
} from 'lucide-react';
import { CivicIssue, CivicStatus, ResolutionUpdate } from '../types';
import { addIssueUpdateInFirestore, createNoticeInFirestore, updateNoticeInFirestore, deleteNoticeInFirestore, googleSignIn, getAccessToken } from '../lib/firebase';
import { createSheetFromIssues } from '../lib/sheets';

interface AuthorityPortalProps {
  issues: CivicIssue[];
  setIssues: React.Dispatch<React.SetStateAction<CivicIssue[]>>;
  refreshData: () => Promise<void>;
  notices?: any[];
  setNotices?: React.Dispatch<React.SetStateAction<any[]>>;
  initialComplaintId?: string;
  setPortalType: (type: 'citizen' | 'authority') => void;
}

const AUTHORITIES = [
  'Municipal Corporation (Roads Dept.)',
  'Public Water Supply & Engineering Dept',
  'Municipal Electrical Engineering Division',
  'Regional Power & Electricity Grid',
  'Municipal Waste Management & Sanitation Wing',
  'District Public Grievance Desk'
];



// Sample realistic resolution proof image presets
const RESOLUTION_PROOF_PRESETS = [
  { name: 'Road Patch Work', url: 'https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&q=80&w=400' },
  { name: 'Water Pipe Repaired', url: 'https://images.unsplash.com/photo-1581094288338-2314dddb7eed?auto=format&fit=crop&q=80&w=400' },
  { name: 'Streetlight Fixed', url: 'https://images.unsplash.com/photo-1473116763269-255ea7b0b5f6?auto=format&fit=crop&q=80&w=400' },
  { name: 'Debris Cleared', url: 'https://images.unsplash.com/photo-1530587191325-3db32d826c18?auto=format&fit=crop&q=80&w=400' }
];

export default function AuthorityPortal({ 
  issues, 
  setIssues, 
  refreshData,
  notices = [],
  setNotices,
  initialComplaintId,
  setPortalType
}: AuthorityPortalProps) {
  // Login State
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [selectedCity, setSelectedCity] = useState('Jaipur');
  const [loginState, setLoginState] = useState('Rajasthan');
  const [loginCity, setLoginCity] = useState('Jaipur');
  const [selectedDepartment, setSelectedDepartment] = useState(AUTHORITIES[0]);
  const [credentials, setCredentials] = useState({ officerId: '', password: '' });
  const [loginError, setLoginError] = useState('');

  // Dashboard state
  const [selectedIssue, setSelectedIssue] = useState<CivicIssue | null>(null);
  const [activeTab, setActiveTab] = useState<'issues' | 'notice'>('issues');
  const [isUpdating, setIsUpdating] = useState(false);
  const [isPostingNotice, setIsPostingNotice] = useState(false);

  // Sheets integration states
  const [isExporting, setIsExporting] = useState(false);
  const [exportedUrl, setExportedUrl] = useState<string | null>(null);
  const [sheetError, setSheetError] = useState<string | null>(null);

  const handleExportToSheets = async () => {
    setIsExporting(true);
    setSheetError(null);
    setExportedUrl(null);
    try {
      let token = await getAccessToken();
      
      if (!token) {
        const result = await googleSignIn();
        if (result) {
          token = result.accessToken;
        }
      }

      if (!token) {
        throw new Error('Could not acquire Google OAuth authorization token.');
      }

      const sheetTitle = `Wero - ${selectedDepartment} - Repair Dispatch [${selectedCity}]`;
      const url = await createSheetFromIssues(sheetTitle, currentCityDepartmentIssues, token);
      setExportedUrl(url);
    } catch (err: any) {
      console.error('Export complaints to Sheets failed:', err);
      setSheetError(err.message || 'Failed to export complaints. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  // Auto-fill login credentials when initialComplaintId is present in URL
  useEffect(() => {
    if (initialComplaintId && issues.length > 0) {
      const match = issues.find(issue => issue.id === initialComplaintId);
      if (match) {
        setLoginState(match.state || 'Rajasthan');
        setLoginCity(match.city || 'Jaipur');
        // Look up target department for this issue
        const mappedDept = AUTHORITY_MAPPING[match.category] || AUTHORITIES[0];
        setSelectedDepartment(mappedDept);
      }
    }
  }, [initialComplaintId, issues]);

  // Auto-select complaint after successful login
  useEffect(() => {
    if (isLoggedIn && initialComplaintId && issues.length > 0) {
      const match = issues.find(issue => issue.id === initialComplaintId);
      if (match) {
        setSelectedIssue(match);
      }
    }
  }, [isLoggedIn, initialComplaintId, issues]);

  // Form states for resolving / updating complaint
  const [updateStatus, setUpdateStatus] = useState<CivicStatus>('in-progress');
  const [updateDescription, setUpdateDescription] = useState('');
  const [delayReason, setDelayReason] = useState('');
  const [proofPhotoUrl, setProofPhotoUrl] = useState('');
  const [customPhotoUrl, setCustomPhotoUrl] = useState('');

  // Form states for public notices
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeCategory, setNoticeCategory] = useState('Traffic Diversions');
  const [noticeUrgency, setNoticeUrgency] = useState<'low' | 'medium' | 'high'>('medium');
  const [noticeContent, setNoticeContent] = useState('');
  const [editingNoticeId, setEditingNoticeId] = useState<string | null>(null);
  const [editingActiveStatus, setEditingActiveStatus] = useState<boolean>(true);
  const [noticeCity, setNoticeCity] = useState<string>(selectedCity);
  const [noticeState, setNoticeState] = useState<string>('Rajasthan');
  const [noticeAuthorDept, setNoticeAuthorDept] = useState<string>(`${selectedDepartment} (${selectedCity})`);
  const [noticeExpiryDateTime, setNoticeExpiryDateTime] = useState(() => {
    // Default to tomorrow at 6 PM
    const tom = new Date();
    tom.setDate(tom.getDate() + 1);
    tom.setHours(18, 0, 0, 0);
    const year = tom.getFullYear();
    const month = String(tom.getMonth() + 1).padStart(2, '0');
    const day = String(tom.getDate()).padStart(2, '0');
    const hours = String(tom.getHours()).padStart(2, '0');
    const minutes = String(tom.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  });

  // Advanced Officers Filters state
  const [authStatusFilter, setAuthStatusFilter] = useState<'all' | CivicStatus>('all');
  const [authSearchQuery, setAuthSearchQuery] = useState('');
  const [authSortBy, setAuthSortBy] = useState<'newest' | 'upvotes' | 'status'>('newest');

  // Filtering & Sorting issues
  const currentCityDepartmentIssues = issues.filter(issue => {
    // 1. City jurisdiction filter
    const cityMatch = issue.city.toLowerCase() === selectedCity.toLowerCase();
    if (!cityMatch) return false;
    
    // 2. Precise Department match
    const mappedDept = AUTHORITY_MAPPING[issue.category];
    const assigned = issue.assignedAuthority || '';
    
    // Check if the issue belongs strictly to this department in this city
    const isRouted = (mappedDept === selectedDepartment) || 
                     (assigned === selectedDepartment) || 
                     (assigned.includes(selectedDepartment));
    
    if (!isRouted) return false;

    // 3. Status filter
    if (authStatusFilter !== 'all' && issue.status !== authStatusFilter) {
      return false;
    }

    // 4. Search query filter
    if (authSearchQuery.trim()) {
      const q = authSearchQuery.toLowerCase();
      const idMatch = (issue.id || '').toLowerCase().includes(q);
      const titleMatch = (issue.title || '').toLowerCase().includes(q);
      const descMatch = (issue.description || '').toLowerCase().includes(q);
      const locMatch = (issue.location || '').toLowerCase().includes(q);
      const pinMatch = (issue.pincode || '').includes(q);
      if (!idMatch && !titleMatch && !descMatch && !locMatch && !pinMatch) {
        return false;
      }
    }

    return true;
  }).sort((a, b) => {
    // 5. Sorting registry
    if (authSortBy === 'upvotes') {
      return (b.confirmedCount || 0) - (a.confirmedCount || 0);
    }
    if (authSortBy === 'status') {
      const priorityWeights: Record<string, number> = {
        'reopened': 0,
        'reported': 1,
        'in-progress': 2,
        'forwarded': 3,
        'resolved': 4
      };
      return (priorityWeights[a.status] ?? 5) - (priorityWeights[b.status] ?? 5);
    }
    // Default newest (relying on IDs or comparable chronological indicators)
    return (b.id || '').localeCompare(a.id || '');
  });

  function getCategoryFromDept(dept: string): string {
    if (dept.includes('Road')) return 'Pothole/Road';
    if (dept.includes('Water')) return 'Water';
    if (dept.includes('Electric') || dept.includes('Power')) return 'Streetlight';
    if (dept.includes('Waste') || dept.includes('Sanitation')) return 'Garbage/Sanitation';
    if (dept.includes('Grid')) return 'Electricity';
    return 'Other';
  }

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginState) {
      setLoginError('Jurisdiction State is required');
      return;
    }
    if (!loginCity) {
      setLoginError('Jurisdiction City/District is required');
      return;
    }
    if (!credentials.officerId.trim()) {
      setLoginError('Officer Badge ID is required');
      return;
    }
    if (credentials.officerId !== 'WERO-23' || credentials.password !== 'admin12345') {
      setLoginError('Invalid credentials. Please use the provided test credentials.');
      return;
    }
    
    setSelectedCity(loginCity);
    // Simple mock pass check for governmental security simulation
    setIsLoggedIn(true);
    setLoginError('');
  };

  const handleUpdateIssue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedIssue) return;

    if (!updateDescription.trim()) {
      alert('Please add progress description/notes.');
      return;
    }

    setIsUpdating(true);
    try {
      const selectedProof = proofPhotoUrl || customPhotoUrl || RESOLUTION_PROOF_PRESETS[0].url;
      const newUpdate: ResolutionUpdate = {
        id: 'UPD-' + Math.random().toString(36).substring(2, 9).toUpperCase(),
        status: updateStatus,
        description: updateDescription,
        updatedAt: new Date().toISOString(),
        proofPhotoUrl: updateStatus === 'resolved' ? selectedProof : undefined,
        delayReason: (updateStatus !== 'resolved' && delayReason.trim()) ? delayReason : undefined
      };

      await addIssueUpdateInFirestore(selectedIssue.id, newUpdate, updateStatus);
      
      // Update local React state instantly
      setIssues(prev => prev.map(issue => {
        if (issue.id === selectedIssue.id) {
          return {
            ...issue,
            status: updateStatus,
            updates: [...(issue.updates || []), newUpdate]
          };
        }
        return issue;
      }));

      // Update currently active selected issue state
      setSelectedIssue(prev => prev ? {
        ...prev,
        status: updateStatus,
        updates: [...(prev.updates || []), newUpdate]
      } : null);

      // Reset update fields
      setUpdateDescription('');
      setDelayReason('');
      setProofPhotoUrl('');
      setCustomPhotoUrl('');
      alert('Issue status and dispatcher timeline updated successfully!');
    } catch (err) {
      console.error(err);
      alert('Failed to update issue in database.');
    } finally {
      setIsUpdating(false);
    }
  };

  // Synchronize notice states when selected city/department changes
  React.useEffect(() => {
    if (!editingNoticeId) {
      setNoticeCity(selectedCity);
      const st = getStateOfDistrict(selectedCity) || 'Rajasthan';
      setNoticeState(st);
      setNoticeAuthorDept(`${selectedDepartment} (${selectedCity})`);
    }
  }, [selectedCity, selectedDepartment, editingNoticeId]);

  const handleSelectNoticeForEdit = (notice: any) => {
    setEditingNoticeId(notice.id);
    setNoticeTitle(notice.title);
    setNoticeExpiryDateTime(notice.expiryDate || '');
    setNoticeUrgency(notice.urgency || 'medium');
    setEditingActiveStatus(notice.active !== false);
    const cityVal = notice.city || selectedCity;
    setNoticeCity(cityVal);
    setNoticeState(getStateOfDistrict(cityVal) || 'Rajasthan');
    
    // Parse category and content
    let parsedContent = notice.content || '';
    let parsedCategory = 'Traffic Diversions';
    if (parsedContent.startsWith('[Category: ')) {
      const closingBracketIdx = parsedContent.indexOf(']');
      if (closingBracketIdx !== -1) {
        parsedCategory = parsedContent.substring('[Category: '.length, closingBracketIdx);
        parsedContent = parsedContent.substring(closingBracketIdx + 1).trim();
      }
    }
    setNoticeCategory(parsedCategory);
    setNoticeContent(parsedContent);
    setNoticeAuthorDept(notice.authority || `${selectedDepartment} (${selectedCity})`);
  };

  const handleCancelNoticeEdit = () => {
    setEditingNoticeId(null);
    setNoticeTitle('');
    setNoticeContent('');
    setNoticeCategory('Traffic Diversions');
    setNoticeUrgency('medium');
    setEditingActiveStatus(true);
    setNoticeCity(selectedCity);
    setNoticeState(getStateOfDistrict(selectedCity) || 'Rajasthan');
    setNoticeAuthorDept(`${selectedDepartment} (${selectedCity})`);
    
    // Set default expiry to tomorrow
    const tom = new Date();
    tom.setDate(tom.getDate() + 1);
    tom.setHours(18, 0, 0, 0);
    setNoticeExpiryDateTime(`${tom.getFullYear()}-${String(tom.getMonth() + 1).padStart(2, '0')}-${String(tom.getDate()).padStart(2, '0')}T18:00`);
  };

  const handleDeleteNotice = async (noticeId: string) => {
    if (!window.confirm(`Are you absolutely sure you want to permanently delete and remove Notice Bulletin '${noticeId}'?`)) {
      return;
    }
    try {
      await deleteNoticeInFirestore(noticeId);
      if (setNotices) {
        setNotices((prev) => prev.filter((n) => n.id !== noticeId));
      }
      alert(`Notice bulletin '${noticeId}' was permanently deleted.`);
      if (editingNoticeId === noticeId) {
        handleCancelNoticeEdit();
      }
      await refreshData();
    } catch (err) {
      console.error(err);
      alert('Failed to delete notice from database.');
    }
  };

  const handlePostNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noticeTitle.trim() || !noticeContent.trim()) {
      alert('Please fill out notice title and description.');
      return;
    }

    setIsPostingNotice(true);
    try {
      const formattedContent = `[Category: ${noticeCategory}] ${noticeContent}`;
      
      if (editingNoticeId) {
        // Edit mode - update ALL perspectives of already issued notice
        const updatedNotice = {
          title: noticeTitle,
          expiryDate: noticeExpiryDateTime,
          content: formattedContent,
          urgency: noticeUrgency,
          city: noticeCity,
          authority: noticeAuthorDept,
          active: editingActiveStatus,
        };
        
        await updateNoticeInFirestore(editingNoticeId, updatedNotice);
        
        // Optimistic state update in parent
        if (setNotices) {
          setNotices((prev) => 
            prev.map((n) => n.id === editingNoticeId ? { ...n, ...updatedNotice } : n)
          );
        }
        
        alert(`Notice bulletin '${editingNoticeId}' updated successfully!`);
        handleCancelNoticeEdit();
      } else {
        // Create mode
        const newNotice = {
          id: 'N-' + Math.random().toString(36).substring(2, 6).toUpperCase(),
          title: noticeTitle,
          authority: noticeAuthorDept || `${selectedDepartment} (${selectedCity})`,
          date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
          expiryDate: noticeExpiryDateTime,
          content: formattedContent,
          urgency: noticeUrgency,
          city: noticeCity || selectedCity,
          active: true
        };

        await createNoticeInFirestore(newNotice);
        
        // Optimistic state update in parent
        if (setNotices) {
          setNotices((prev) => [newNotice, ...prev]);
        }
        
        alert('Public Advisory has been published to the Citizen Bulletins board!');
        handleCancelNoticeEdit();
      }

      // Refresh context
      await refreshData();
    } catch (e) {
      console.error(e);
      alert(editingNoticeId ? 'Failed to update bulletin.' : 'Failed to publish bulletin.');
    } finally {
      setIsPostingNotice(false);
    }
  };

  const getStatusBadge = (status: CivicStatus) => {
    switch (status) {
      case 'reported': return 'bg-slate-100 text-slate-700 border-slate-200';
      case 'forwarded': return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'in-progress': return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'resolved': return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'reopened': return 'bg-red-50 text-red-700 border-red-200';
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="max-w-md mx-auto my-12 bg-white border border-gray-200 rounded-xl overflow-hidden shadow-md relative">
        {/* Back Button */}
        <button
          onClick={() => setPortalType('citizen')}
          className="absolute top-4 right-4 text-white/70 hover:text-white transition-colors cursor-pointer text-xs font-sans font-medium flex items-center space-x-1"
        >
          <span>Return</span>
        </button>

        <div className="p-6 bg-brand-dark-slate text-white flex items-center space-x-3">
          <Building2 className="h-6 w-6 text-brand-accent" />
          <div>
            <h3 className="font-serif text-lg font-bold tracking-tight">Authority Portal</h3>
            <p className="text-[10px] font-mono tracking-wider uppercase text-white/50">SECURE MUNICIPAL ACCESS</p>
          </div>
        </div>

        <form onSubmit={handleLogin} className="p-6 space-y-5 text-left">
          {initialComplaintId && issues.find(i => i.id === initialComplaintId) && (
            <div className="p-3.5 bg-blue-50/80 border border-blue-100 rounded-lg text-xs text-blue-900 flex flex-col space-y-1.5 shadow-sm">
              <div className="flex items-center space-x-1.5 font-bold text-blue-950">
                <Sparkles className="h-4 w-4 text-brand-primary shrink-0 animate-pulse" />
                <span>Redirecting to Complaint Details</span>
              </div>
              <p className="text-gray-750 font-sans leading-relaxed">
                You are logging in specifically to inspect Complaint <strong className="text-brand-primary font-mono text-xs font-black">{initialComplaintId}</strong> in the <strong>{issues.find(i => i.id === initialComplaintId)?.city}</strong> branch of the <strong>{AUTHORITY_MAPPING[issues.find(i => i.id === initialComplaintId)?.category || ''] || 'assigned department'}</strong>.
              </p>
              <p className="text-[10px] text-brand-primary font-semibold">
                🔒 State, City, and Department have been automatically pre-selected to match the complaint's jurisdiction.
              </p>
            </div>
          )}

          {loginError && (
            <div className="p-3 bg-red-50 border border-red-150 rounded-lg text-xs text-red-600 flex items-center space-x-2">
              <ShieldAlert className="h-4 w-4 shrink-0" />
              <span>{loginError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-mono font-bold text-gray-500 uppercase">1. Jurisdiction State</label>
              <div className="relative">
                <Building2 className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                <select
                  value={loginState}
                  onChange={(e) => {
                    setLoginState(e.target.value);
                    setLoginCity('');
                  }}
                  className="w-full pl-9 pr-3 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-brand-primary cursor-pointer text-gray-800 font-medium"
                >
                  <option value="">-- Choose State --</option>
                  {INDIA_STATES_AND_DISTRICTS.map(s => (
                    <option key={s.state} value={s.state}>{s.state}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-mono font-bold text-gray-500 uppercase">2. Jurisdiction City / District</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                <select
                  value={loginCity}
                  disabled={!loginState}
                  onChange={(e) => setLoginCity(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-white disabled:bg-gray-100/70 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-brand-primary cursor-pointer disabled:cursor-not-allowed text-gray-800 font-medium"
                >
                  <option value="">{loginState ? '-- Choose City / District --' : 'Select state first'}</option>
                  {loginState && INDIA_STATES_AND_DISTRICTS.find(s => s.state === loginState)?.districts.map(city => (
                    <option key={city} value={city}>{city}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-mono font-bold text-gray-500 uppercase">3. Administrative Department</label>
            <div className="relative">
              <Briefcase className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
              <select
                value={selectedDepartment}
                onChange={(e) => setSelectedDepartment(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-brand-primary"
              >
                {AUTHORITIES.map(auth => <option key={auth} value={auth}>{auth}</option>)}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-mono font-bold text-gray-500 uppercase">Officer ID / Badge Code</label>
            <div className="relative">
              <Lock className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="e.g. IN-JAI-WERO-702"
                value={credentials.officerId}
                onChange={(e) => setCredentials(prev => ({ ...prev, officerId: e.target.value }))}
                className="w-full pl-9 pr-3 py-2 bg-white border border-gray-200 rounded-lg text-sm placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-brand-primary"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-mono font-bold text-gray-500 uppercase">Administrative Key</label>
            <input
              type="password"
              placeholder="••••••••"
              value={credentials.password}
              onChange={(e) => setCredentials(prev => ({ ...prev, password: e.target.value }))}
              className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-brand-primary"
            />
            <p className="text-[10px] text-gray-400">Credentials are audited and logged via SSL gateway logs.</p>
          </div>

          <div className="p-3 bg-amber-50/50 border border-amber-100 rounded-lg text-xs text-amber-900 space-y-1">
            <p className="font-bold">Test Credentials</p>
            <p>Officer ID: <strong className="font-mono bg-white px-1 py-0.5 rounded border border-amber-200">WERO-23</strong></p>
            <p>Password: <strong className="font-mono bg-white px-1 py-0.5 rounded border border-amber-200">admin12345</strong></p>
            <p className="text-[10px] text-amber-700 leading-tight mt-1">
              All authorities can be accessed through these credentials. Select any state, city, and department.
            </p>
          </div>

          <button
            type="submit"
            className="w-full flex items-center justify-center space-x-2 py-2.5 bg-brand-primary hover:bg-brand-primary-light text-white rounded-lg text-sm font-semibold tracking-wide transition-all cursor-pointer"
          >
            <span>Access Secured Console</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Top Welcome Control Panel */}
      <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="text-left">
          <div className="flex items-center space-x-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-600 font-extrabold">AUTHENTICATED ADMINISTRATIVE SESSION ACTIVE</span>
          </div>
          <h2 className="font-serif text-xl font-bold text-gray-900 mt-1 flex items-center gap-2">
            <Building2 className="h-5 w-5 text-brand-primary" />
            {selectedDepartment}
          </h2>
          <p className="text-xs text-gray-500 mt-0.5 font-sans">
            Region jurisdiction: <span className="font-semibold text-gray-800">{selectedCity} District</span> • Inbox: <span className="font-mono text-xs text-brand-primary font-semibold">{getAuthorityEmail(selectedDepartment, selectedCity)}</span>. Audited dispatcher mode.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => setActiveTab('issues')}
            className={`px-4 py-2 rounded-lg text-xs font-mono uppercase font-bold border transition-all cursor-pointer ${
              activeTab === 'issues'
                ? 'bg-brand-primary text-white border-brand-primary'
                : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
            }`}
          >
            Grievance Queue ({currentCityDepartmentIssues.length})
          </button>
          
          <button
            onClick={() => setActiveTab('notice')}
            className={`px-4 py-2 rounded-lg text-xs font-mono uppercase font-bold border transition-all cursor-pointer ${
              activeTab === 'notice'
                ? 'bg-brand-primary text-white border-brand-primary'
                : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
            }`}
          >
            Advisory Bulletins
          </button>

          <button
            onClick={() => {
              setIsLoggedIn(false);
              setSelectedIssue(null);
            }}
            className="px-3 py-2 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-mono font-bold border border-red-200 rounded-lg transition-colors cursor-pointer"
          >
            Logout
          </button>
          
          <button
            onClick={() => setPortalType('citizen')}
            className="px-3 py-2 bg-brand-dark-slate hover:bg-[#202e35] text-white text-xs font-mono font-bold rounded-lg transition-colors cursor-pointer"
          >
            Citizen Portal
          </button>
        </div>
      </div>

      {activeTab === 'issues' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* LEFT: ISSUES LIST FOR THIS DEPARTMENT */}
          <div className="lg:col-span-5 bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm h-[600px] lg:h-[750px] flex flex-col text-left">
            <div className="p-4 bg-gray-50 border-b border-gray-150 flex flex-col space-y-3">
              <div className="flex justify-between items-center">
                <span className="font-display text-sm font-bold text-gray-800">Department Complaint Influx</span>
                <span className="px-2.5 py-0.5 bg-brand-primary/10 text-brand-primary rounded-full text-[10px] font-mono font-extrabold uppercase">
                  {currentCityDepartmentIssues.length} Matches
                </span>
              </div>
              
              {/* ADVANCED OFFICER FILTERS */}
              <div className="space-y-2 pt-1.5 border-t border-gray-100">
                {/* Search Input */}
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                    <Search className="h-3.5 w-3.5 text-gray-400" />
                  </span>
                  <input
                    type="text"
                    value={authSearchQuery}
                    onChange={(e) => setAuthSearchQuery(e.target.value)}
                    placeholder="Search by ID, landmark, keywords..."
                    className="w-full pl-9 pr-8 py-1.5 bg-white border border-gray-200 rounded-lg text-xs placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-brand-primary font-sans"
                  />
                  {authSearchQuery && (
                    <button 
                      onClick={() => setAuthSearchQuery('')}
                      className="absolute inset-y-0 right-0 flex items-center pr-2.5 text-gray-400 hover:text-gray-650 text-[10px] font-mono font-bold"
                    >
                      CLEAR
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {/* Status Dropdown */}
                  <div>
                    <label className="text-[9px] font-mono font-bold text-gray-400 uppercase block mb-1">Status filter</label>
                    <select
                      value={authStatusFilter}
                      onChange={(e) => setAuthStatusFilter(e.target.value as any)}
                      className="w-full px-2 py-1.5 bg-white border border-gray-200 rounded-lg text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-brand-primary cursor-pointer text-gray-700"
                    >
                      <option value="all">📁 All Statuses</option>
                      <option value="reported">📁 Reported</option>
                      <option value="forwarded">📬 Forwarded</option>
                      <option value="in-progress">🔧 In Progress</option>
                      <option value="resolved">✅ Resolved</option>
                      <option value="reopened">🚨 Reopened</option>
                    </select>
                  </div>

                  {/* Sort Selection */}
                  <div>
                    <label className="text-[9px] font-mono font-bold text-gray-400 uppercase block mb-1">Sort Registry</label>
                    <select
                      value={authSortBy}
                      onChange={(e) => setAuthSortBy(e.target.value as any)}
                      className="w-full px-2 py-1.5 bg-white border border-gray-200 rounded-lg text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-brand-primary cursor-pointer text-gray-700"
                    >
                      <option value="newest">⏰ Date Recency</option>
                      <option value="upvotes">🔥 Community Upvotes</option>
                      <option value="status">⚡ Priority Status</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Google Sheets Dispatch Export for Repair Crews */}
              <div className="pt-2 border-t border-gray-150 flex flex-col space-y-2">
                <button
                  type="button"
                  onClick={handleExportToSheets}
                  disabled={isExporting || currentCityDepartmentIssues.length === 0}
                  className="w-full inline-flex items-center justify-center space-x-1.5 py-2 bg-emerald-650 hover:bg-[#047857] text-white text-[11px] font-sans font-bold rounded-lg transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shadow-xs hover:shadow-sm"
                >
                  {isExporting ? (
                    <>
                      <Loader2 className="h-3 w-3 animate-spin" />
                      <span>Syncing Google Sheet...</span>
                    </>
                  ) : (
                    <>
                      <FileSpreadsheet className="h-3.5 w-3.5" />
                      <span>Sync Dispatch Sheet for Repair Crews</span>
                    </>
                  )}
                </button>
                {exportedUrl && (
                  <a
                    href={exportedUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full text-center inline-flex items-center justify-center space-x-1 py-1.5 bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-sans font-bold rounded-lg hover:bg-emerald-100 transition-all cursor-pointer animate-in fade-in zoom-in-95"
                  >
                    <span>Google Sheet Active (Open ↗)</span>
                  </a>
                )}
                {sheetError && (
                  <span className="text-[10px] font-mono text-red-600 bg-red-50 border border-red-100 px-2 py-1 rounded-lg text-center">
                    ⚠ Error: {sheetError}
                  </span>
                )}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-gray-100">
              {currentCityDepartmentIssues.length === 0 ? (
                <div className="p-8 text-center text-gray-500">
                  <FileText className="h-8 w-8 text-gray-300 mx-auto mb-2" />
                  <p className="font-semibold text-sm">No routed complaints</p>
                  <p className="text-[11px] text-gray-400 mt-1">There are currently no community issues reported to your department in {selectedCity}.</p>
                </div>
              ) : (
                currentCityDepartmentIssues.map(issue => (
                  <div
                    key={issue.id}
                    onClick={() => {
                      setSelectedIssue(issue);
                      setUpdateStatus(issue.status);
                    }}
                    className={`p-4 cursor-pointer transition-all ${
                      selectedIssue?.id === issue.id 
                        ? 'bg-brand-primary/5 border-l-4 border-brand-primary' 
                        : 'hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] font-bold text-brand-primary uppercase">
                        {issue.id}
                      </span>
                      <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-extrabold uppercase border ${getStatusBadge(issue.status)}`}>
                        {issue.status.replace('-', ' ')}
                      </span>
                    </div>
                    <h4 className="font-sans font-bold text-gray-900 text-sm mt-1.5 line-clamp-1">
                      {issue.title}
                    </h4>
                    <p className="text-[11px] text-gray-500 mt-1 flex items-center space-x-1">
                      <MapPin className="h-3 w-3 inline text-gray-400 shrink-0" />
                      <span className="truncate">{issue.location}</span>
                    </p>
                    <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-gray-50 text-[10px] font-mono text-gray-400">
                      <span>Upvotes: {issue.confirmedCount || 0}</span>
                      <span>Reported: {issue.reportedAt}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* RIGHT: VIEW & INTERACTIVE RESOLVE PANEL */}
          <div className="lg:col-span-7 space-y-6 text-left">
            {selectedIssue ? (
              <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm space-y-6">
                
                {/* Heading details */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-gray-100 pb-4 gap-3">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-gray-400 font-bold block">
                      Category: {selectedIssue.category} • Complaint ID: {selectedIssue.id}
                    </span>
                    <h3 className="font-serif text-xl font-bold text-gray-900 mt-1">{selectedIssue.title}</h3>
                  </div>
                  
                  <div className={`self-start px-3 py-1 rounded-full border text-xs font-mono font-bold uppercase tracking-wider ${getStatusBadge(selectedIssue.status)}`}>
                    {selectedIssue.status.replace('-', ' ')}
                  </div>
                </div>

                {/* Privacy Badge */}
                <div className="p-3 bg-indigo-50/50 border border-indigo-100 rounded-lg flex items-start space-x-3 text-xs text-indigo-900">
                  <div className="p-1 bg-indigo-100 rounded text-indigo-700 shrink-0">
                    <ShieldAlert className="h-4 w-4" />
                  </div>
                  <div>
                    <span className="font-extrabold block text-indigo-950 uppercase font-mono text-[10px] tracking-wide">Privacy Shield Enforcement Active</span>
                    To protect citizen confidentiality under public code, identifying attributes (names, telephone logs, emails, address indices) are stripped. Coordinates and dispatch spot markers are preserved.
                  </div>
                </div>

                {/* Complaint specifications */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-gray-500 border-b border-gray-50 pb-1">Report Particulars</h4>
                    <div className="space-y-2 text-xs">
                      <div>
                        <span className="text-gray-400 block font-medium">Spot Address:</span>
                        <span className="font-semibold text-gray-800">{selectedIssue.location} (PIN: {selectedIssue.pincode})</span>
                      </div>
                      
                      {selectedIssue.lat && selectedIssue.lng && (
                        <div>
                          <span className="text-gray-400 block font-medium">GPS Dispatch Coordinates:</span>
                          <a 
                            href={`https://www.google.com/maps/search/?api=1&query=${selectedIssue.lat},${selectedIssue.lng}`}
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="inline-flex items-center space-x-1 text-brand-primary font-mono font-bold hover:underline"
                          >
                            <span>{selectedIssue.lat.toFixed(6)}, {selectedIssue.lng.toFixed(6)}</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </div>
                      )}
                      
                      <div>
                        <span className="text-gray-400 block font-medium">Citizen Complaint Statement:</span>
                        <p className="font-medium text-gray-700 bg-gray-50 p-2 rounded mt-1 border border-gray-100">"{selectedIssue.description}"</p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-gray-500 border-b border-gray-50 pb-1">Uploaded Problem Evidence</h4>
                    {selectedIssue.photoUrl ? (
                      <div className="mt-2">
                        <img 
                          src={selectedIssue.photoUrl} 
                          alt="Problem Evidence" 
                          className="w-full h-44 object-cover rounded-lg border border-gray-200 shadow-sm"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                    ) : (
                      <div className="mt-2 h-44 border-2 border-dashed border-gray-200 rounded-lg flex flex-col items-center justify-center text-gray-400">
                        <ImageIcon className="h-10 w-10 text-gray-300" />
                        <span className="text-xs mt-1">No photographic proof uploaded</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* INTERACTIVE FORM TO DISPATCH ACTION */}
                <form onSubmit={handleUpdateIssue} className="border-t border-gray-100 pt-6 space-y-4">
                  <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-brand-primary flex items-center gap-1.5">
                    <Sparkles className="h-4 w-4" />
                    Interactive Dispatcher Controls
                  </h4>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-sans font-bold text-gray-700">Update Status To:</label>
                      <select
                        value={updateStatus}
                        onChange={(e) => setUpdateStatus(e.target.value as CivicStatus)}
                        className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs font-bold focus:outline-none focus:ring-1 focus:ring-brand-primary"
                      >
                        <option value="in-progress">🔧 In Progress (Crew Scheduled)</option>
                        <option value="forwarded">📬 Forwarded (Route Approved)</option>
                        <option value="resolved">✅ Resolved (Issue Fixed)</option>
                        <option value="reopened">🚨 Reopened (Re-evaluating)</option>
                      </select>
                    </div>

                    {updateStatus === 'resolved' ? (
                      <div className="space-y-1.5">
                        <label className="text-xs font-sans font-bold text-gray-700">Select Resolution Proof Preset:</label>
                        <select
                          value={proofPhotoUrl}
                          onChange={(e) => setProofPhotoUrl(e.target.value)}
                          className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-brand-primary"
                        >
                          <option value="">-- Choose Preset Image --</option>
                          {RESOLUTION_PROOF_PRESETS.map(p => (
                            <option key={p.url} value={p.url}>{p.name}</option>
                          ))}
                        </select>
                      </div>
                    ) : (
                      <div className="space-y-1.5">
                        <label className="text-xs font-sans font-bold text-gray-700">Reason for Delay (Optional):</label>
                        <input
                          type="text"
                          placeholder="e.g. Awaiting spare transformers, monsoon flood..."
                          value={delayReason}
                          onChange={(e) => setDelayReason(e.target.value)}
                          className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-brand-primary"
                        />
                      </div>
                    )}
                  </div>

                  {updateStatus === 'resolved' && (
                    <div className="space-y-1.5">
                      <label className="text-xs font-sans font-bold text-gray-700">Or Paste Custom Resolution Proof URL:</label>
                      <input
                        type="url"
                        placeholder="https://example.com/resolution_proof.jpg"
                        value={customPhotoUrl}
                        onChange={(e) => setCustomPhotoUrl(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-brand-primary"
                      />
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label className="text-xs font-sans font-bold text-gray-700">Official Action Notes & Dispatcher Description:</label>
                    <textarea
                      rows={3}
                      placeholder="Describe what action the municipal engineering department took to address the problem..."
                      value={updateDescription}
                      onChange={(e) => setUpdateDescription(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-brand-primary"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isUpdating}
                    className="w-full flex items-center justify-center space-x-1.5 py-2.5 bg-brand-primary hover:bg-brand-primary-light text-white rounded-lg text-xs font-bold transition-all cursor-pointer disabled:opacity-50"
                  >
                    {isUpdating ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Updating Dispatcher Registry...</span>
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        <span>Publish Status & Dispatcher Note Update</span>
                      </>
                    )}
                  </button>
                </form>

              </div>
            ) : (
              <div className="bg-white border border-gray-200 rounded-xl p-8 text-center text-gray-500 shadow-sm h-[300px] flex flex-col justify-center items-center">
                <FileCheck className="h-12 w-12 text-gray-300 mb-2 animate-pulse" />
                <p className="font-bold">No complaint selected for audit.</p>
                <p className="text-xs mt-1">Please select an incoming civic complaint from the department log queue to inspect particulars, verify maps coordinates, and register resolutions.</p>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* POST PUBLIC ANNOUNCEMENT TAB */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-left">
          {/* LEFT: LIST OF ISSUED BULLETIN ADVISORIES */}
          <div className="lg:col-span-6 bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm h-[600px] lg:h-[750px] flex flex-col">
            <div className="p-4 bg-gray-50 border-b border-gray-150 flex justify-between items-center">
              <div className="flex items-center space-x-2">
                <FileText className="h-4 w-4 text-brand-primary" />
                <span className="font-display text-sm font-bold text-gray-800">Active Issued Bulletins</span>
              </div>
              <span className="px-2.5 py-0.5 bg-brand-primary/10 text-brand-primary rounded-full text-[10px] font-mono font-extrabold uppercase">
                {notices.length} Total
              </span>
            </div>

            {/* Notice Search / Stats */}
            <div className="p-3 bg-white border-b border-gray-100 flex items-center justify-between text-xs text-gray-500">
              <span>Click <strong className="text-gray-700">Edit</strong> on any bulletin to modify it from all perspectives.</span>
            </div>

            {/* List Container */}
            <div className="flex-1 overflow-y-auto divide-y divide-gray-100">
              {(() => {
                const filteredNotices = notices.filter((n) => {
                  const cityMatch = (n.city || '').toLowerCase() === selectedCity.toLowerCase();
                  const noticeAuth = (n.authority || '').toLowerCase();
                  // Match department words or direct string includes
                  const deptWords = selectedDepartment.toLowerCase().split(/[() /&,.-]+/);
                  const deptMatch = deptWords.some(word => word.length > 3 && noticeAuth.includes(word));
                  return cityMatch && (deptMatch || noticeAuth.includes(selectedDepartment.toLowerCase()));
                });

                if (filteredNotices.length === 0) {
                  return (
                    <div className="p-8 text-center text-gray-450 h-full flex flex-col justify-center items-center">
                      <Megaphone className="h-10 w-10 text-gray-300 mb-2" />
                      <p className="font-semibold text-xs text-gray-600">No active bulletins for your department in {selectedCity}.</p>
                      <p className="text-[10px] text-gray-400 mt-1">Submit the form on the right to publish your first advisory.</p>
                    </div>
                  );
                }

                return filteredNotices.map((noticeItem) => {
                  const isCurrentEditing = editingNoticeId === noticeItem.id;
                  const isCurrentDeptCity = noticeItem.city?.toLowerCase() === selectedCity.toLowerCase();
                  
                  return (
                    <div 
                      key={noticeItem.id} 
                      className={`p-4 transition-all hover:bg-gray-50 flex flex-col space-y-2 relative border-l-4 ${
                        isCurrentEditing 
                          ? 'bg-amber-50/50 border-amber-500' 
                          : isCurrentDeptCity 
                          ? 'border-brand-primary/60' 
                          : 'border-transparent'
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold uppercase tracking-wider bg-gray-100 text-gray-600">
                          {noticeItem.id}
                        </span>
                        
                        <div className="flex items-center space-x-1.5">
                          {/* Urgency Badge */}
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-sans font-extrabold uppercase tracking-wider border ${
                            noticeItem.urgency === 'high'
                              ? 'bg-red-50 text-red-700 border-red-100'
                              : noticeItem.urgency === 'medium'
                              ? 'bg-amber-50 text-amber-700 border-amber-100'
                              : 'bg-blue-50 text-blue-700 border-blue-100'
                          }`}>
                            {noticeItem.urgency || 'medium'}
                          </span>

                          {/* Active/Archived Badge */}
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-sans font-extrabold uppercase tracking-wider border ${
                            noticeItem.active !== false
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                              : 'bg-gray-50 text-gray-500 border-gray-150'
                          }`}>
                            {noticeItem.active !== false ? 'Active' : 'Archived'}
                          </span>
                        </div>
                      </div>

                      <h4 className="font-sans text-xs font-bold text-gray-900 tracking-tight leading-snug">
                        {noticeItem.title}
                      </h4>

                      <p className="text-[11px] text-gray-600 line-clamp-2 leading-relaxed">
                        {noticeItem.content}
                      </p>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-gray-400 font-mono mt-1 pt-1.5 border-t border-gray-50">
                        <span className="flex items-center space-x-1">
                          <MapPin className="h-3 w-3 text-gray-400" />
                          <span className="text-gray-500 font-bold">{noticeItem.city || 'Unknown City'}</span>
                        </span>
                        <span className="flex items-center space-x-1">
                          <Building2 className="h-3 w-3 text-gray-400" />
                          <span className="max-w-[150px] truncate">{noticeItem.authority || 'Unknown Dept'}</span>
                        </span>
                        {noticeItem.expiryDate && (
                          <span className="flex items-center space-x-1">
                            <Clock className="h-3 w-3 text-gray-400" />
                            <span className="text-gray-500">Exp: {new Date(noticeItem.expiryDate).toLocaleString([], {month: 'short', day: 'numeric', hour: '2-digit', minute:'2-digit'})}</span>
                          </span>
                        )}
                      </div>

                      {/* ACTIONS BAR */}
                      <div className="flex items-center justify-end space-x-2 pt-2">
                        <button
                          type="button"
                          onClick={() => handleSelectNoticeForEdit(noticeItem)}
                          className={`flex items-center space-x-1 px-2.5 py-1 rounded text-[10px] font-sans font-bold border cursor-pointer transition-colors ${
                            isCurrentEditing 
                              ? 'bg-amber-600 text-white border-amber-600 hover:bg-amber-700' 
                              : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                          }`}
                        >
                          <FileText className="h-3 w-3" />
                          <span>{isCurrentEditing ? 'Editing Now' : 'Edit'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteNotice(noticeItem.id)}
                          className="flex items-center space-x-1 px-2.5 py-1 rounded text-[10px] font-sans font-bold bg-white text-red-600 border border-red-100 hover:bg-red-50 cursor-pointer transition-colors"
                        >
                          <Trash2 className="h-3 w-3" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  );
                });
              })()}
            </div>
          </div>

          {/* RIGHT: THE FORM (DUAL-MODE CREATE/EDIT) */}
          <div className="lg:col-span-6 bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm flex flex-col">
            <div className={`p-4 border-b font-serif text-sm font-bold flex justify-between items-center text-left ${
              editingNoticeId 
                ? 'bg-amber-50 border-amber-100 text-amber-950' 
                : 'bg-gray-50 border-gray-150 text-gray-800'
            }`}>
              <div className="flex items-center space-x-2">
                <Megaphone className={`h-5 w-5 ${editingNoticeId ? 'text-amber-600' : 'text-brand-primary'}`} />
                <span>{editingNoticeId ? `Edit Advisory: ${editingNoticeId}` : 'Publish Public Bulletin Advisory'}</span>
              </div>
              
              {editingNoticeId && (
                <button
                  type="button"
                  onClick={handleCancelNoticeEdit}
                  className="px-2 py-1 rounded text-[10px] font-sans font-bold bg-white border border-amber-200 text-amber-800 hover:bg-amber-100 transition-colors cursor-pointer"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <form onSubmit={handlePostNotice} className="p-6 space-y-4 text-left flex-1 overflow-y-auto">
              {editingNoticeId ? (
                <div className="p-3 bg-amber-50/50 border border-amber-100 rounded-lg text-xs text-amber-900 space-y-1">
                  <p className="font-bold">You are currently in EDIT Mode.</p>
                  <p>All modifications will be saved back to the database. Setting the active status to "Archived" hides it from the Citizen Notice Board immediately.</p>
                </div>
              ) : (
                <p className="text-xs text-gray-500">
                  Your warning or advisory announcement will immediately update the <strong>Bulletins Notice Board</strong> in the Citizen Portal for citizens in <strong className="text-gray-900">{selectedCity}</strong>.
                </p>
              )}

              {/* Title Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-sans font-bold text-gray-700">Bulletin Advisory Title:</label>
                <input
                  type="text"
                  placeholder="e.g. Scheduled Water Pipeline Integration Works"
                  value={noticeTitle}
                  onChange={(e) => setNoticeTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-brand-primary font-bold"
                  required
                />
              </div>

              {/* Category and Urgency */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-sans font-bold text-gray-700">Advisory Category:</label>
                  <select
                    value={noticeCategory}
                    onChange={(e) => setNoticeCategory(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-brand-primary"
                  >
                    <option value="Traffic Diversions">🚧 Traffic Diversions</option>
                    <option value="Rallies">📢 Public Rallies</option>
                    <option value="Political Campaigns">🗳️ Political Campaigns</option>
                    <option value="Natural Disasters">🌪️ Natural Disasters</option>
                    <option value="Weather Predictions">🌦️ Weather Predictions</option>
                    <option value="Scheduled Maintenance">🔧 Scheduled Maintenance</option>
                    <option value="Other events">🎉 General Public Events</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-sans font-bold text-gray-700">Urgency Level:</label>
                  <div className="flex items-center space-x-2 h-9">
                    {['low', 'medium', 'high'].map(lvl => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setNoticeUrgency(lvl as any)}
                        className={`flex-1 py-1 px-3.5 border rounded-lg text-xs uppercase font-mono font-bold transition-all cursor-pointer ${
                          noticeUrgency === lvl
                            ? lvl === 'high' 
                              ? 'bg-red-500 text-white border-red-500 shadow-sm'
                              : lvl === 'medium'
                              ? 'bg-amber-500 text-white border-amber-500 shadow-sm'
                              : 'bg-blue-500 text-white border-blue-500 shadow-sm'
                            : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* PERSPECTIVES: City, Department, and Active toggles */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 p-3.5 bg-gray-50 rounded-lg border border-gray-150">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-sans font-extrabold text-gray-600 uppercase tracking-wider">Jurisdiction State:</label>
                  <select
                    value={noticeState}
                    onChange={(e) => {
                      setNoticeState(e.target.value);
                      setNoticeCity('');
                    }}
                    className="w-full px-2 py-1 bg-white border border-gray-200 rounded text-xs focus:outline-none focus:ring-1 focus:ring-brand-primary font-medium"
                    required
                  >
                    <option value="">-- State --</option>
                    {INDIA_STATES_AND_DISTRICTS.map(s => (
                      <option key={s.state} value={s.state}>{s.state}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-sans font-extrabold text-gray-600 uppercase tracking-wider">City Jurisdiction:</label>
                  <select
                    value={noticeCity}
                    disabled={!noticeState}
                    onChange={(e) => setNoticeCity(e.target.value)}
                    className="w-full px-2 py-1 bg-white border border-gray-200 rounded text-xs focus:outline-none focus:ring-1 focus:ring-brand-primary disabled:bg-gray-100 disabled:cursor-not-allowed font-medium"
                    required
                  >
                    <option value="">{noticeState ? '-- Choose District --' : 'Select state'}</option>
                    {noticeState && INDIA_STATES_AND_DISTRICTS.find(s => s.state === noticeState)?.districts.map(city => (
                      <option key={city} value={city}>{city}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-sans font-extrabold text-gray-600 uppercase tracking-wider">Issuing Authority:</label>
                  <input
                    type="text"
                    value={noticeAuthorDept}
                    onChange={(e) => setNoticeAuthorDept(e.target.value)}
                    placeholder="Department"
                    className="w-full px-2 py-1 bg-white border border-gray-200 rounded text-xs focus:outline-none focus:ring-1 focus:ring-brand-primary"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-sans font-extrabold text-gray-600 uppercase tracking-wider">Broadcast Status:</label>
                  <div className="flex items-center space-x-1 h-7 pt-1">
                    <button
                      type="button"
                      onClick={() => setEditingActiveStatus(true)}
                      className={`flex-1 py-0.5 px-2 border rounded text-[10px] font-bold cursor-pointer text-center ${
                        editingActiveStatus 
                          ? 'bg-emerald-500 text-white border-emerald-500 font-extrabold' 
                          : 'bg-white text-gray-500 border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      Active
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingActiveStatus(false)}
                      className={`flex-1 py-0.5 px-2 border rounded text-[10px] font-bold cursor-pointer text-center ${
                        !editingActiveStatus 
                          ? 'bg-gray-600 text-white border-gray-600 font-extrabold' 
                          : 'bg-white text-gray-500 border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      Archived
                    </button>
                  </div>
                </div>
              </div>

              {/* Expiry Timestamp */}
              <div className="space-y-1.5">
                <label className="text-xs font-sans font-bold text-gray-700">Advisory Expiry / Event Completion Date & Time:</label>
                <input
                  type="datetime-local"
                  value={noticeExpiryDateTime}
                  onChange={(e) => setNoticeExpiryDateTime(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-brand-primary font-mono font-bold text-gray-700"
                  required
                />
                <p className="text-[10px] text-gray-400 font-mono leading-tight">
                  Advisory is automatically pruned and hidden from the Citizen Portal when this event timestamp passes.
                </p>
              </div>

              {/* Content / Body Text */}
              <div className="space-y-1.5">
                <label className="text-xs font-sans font-bold text-gray-700">Advisory Bullet Details / Announcement Content:</label>
                <textarea
                  rows={4}
                  placeholder="Paste the official notice, instructions, scheduled times, guidelines, or traffic routes..."
                  value={noticeContent}
                  onChange={(e) => setNoticeContent(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-brand-primary leading-relaxed"
                  required
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isPostingNotice}
                className={`w-full flex items-center justify-center space-x-1.5 py-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer disabled:opacity-50 ${
                  editingNoticeId 
                    ? 'bg-amber-500 hover:bg-amber-600 text-white' 
                    : 'bg-brand-primary hover:bg-brand-primary-light text-white'
                }`}
              >
                {isPostingNotice ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>{editingNoticeId ? 'Updating Broadcast Bulletin...' : 'Publishing Broadcast Bulletin...'}</span>
                  </>
                ) : (
                  <>
                    <Megaphone className="h-4 w-4" />
                    <span>{editingNoticeId ? 'Update Issued Advisory Bulletin' : 'Broadcast Public Bulletin Advisory'}</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
