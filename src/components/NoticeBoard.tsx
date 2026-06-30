import React, { useState, useEffect } from 'react';
import { Bell, Calendar, Megaphone, ShieldAlert, ChevronRight, MapPin, Compass, Loader2, Search, SlidersHorizontal, Clock, HelpCircle, Navigation, FileSpreadsheet } from 'lucide-react';
import { UserLocation } from '../types';
import { googleSignIn, getAccessToken } from '../lib/firebase';
import { createSheetFromNotices } from '../lib/sheets';
import { INDIA_STATES_AND_DISTRICTS, getStateOfDistrict } from '../data/indiaStatesDistricts';

interface NoticeBoardProps {
  userLocation: UserLocation | null;
  onRequestLocation: (manualCity?: string) => void;
  gpsLoading: boolean;
  locationError: string | null;
  notices: any[];
  onSetManualLocation?: (city: string, state: string) => void;
}

export default function NoticeBoard({
  userLocation,
  onRequestLocation,
  gpsLoading,
  locationError,
  notices,
  onSetManualLocation
}: NoticeBoardProps) {
  // Initialize filter city with user location's city or default to Jaipur
  const [filterCity, setFilterCity] = useState<string>('Jaipur');
  const [severityFilter, setSeverityFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // States for State -> City selection
  const [manualState, setManualState] = useState<string>('');
  const [manualCity, setManualCity] = useState<string>('');
  
  const [headerState, setHeaderState] = useState<string>('');

  // Sheets integration states
  const [isExporting, setIsExporting] = useState(false);
  const [exportedUrl, setExportedUrl] = useState<string | null>(null);
  const [sheetError, setSheetError] = useState<string | null>(null);
  const [currentGoogleUser, setCurrentGoogleUser] = useState<any>(null);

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
          setCurrentGoogleUser(result.user);
        }
      }

      if (!token) {
        throw new Error('Could not acquire Google OAuth authorization token.');
      }

      const sheetTitle = `Wero - Public Advisories & Notices - ${filterCity} (${new Date().toLocaleDateString()})`;
      const url = await createSheetFromNotices(sheetTitle, sortedNotices, token);
      setExportedUrl(url);
    } catch (err: any) {
      console.error('Export notices to Sheets failed:', err);
      setSheetError(err.message || 'Failed to export notices. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  useEffect(() => {
    if (userLocation?.city) {
      setFilterCity(userLocation.city);
    }
    if (userLocation?.state) {
      setHeaderState(userLocation.state);
    }
  }, [userLocation]);

  const handleCityChange = (city: string, stateName?: string) => {
    const state = stateName || getStateOfDistrict(city) || 'Rajasthan';
    if (onSetManualLocation) {
      onSetManualLocation(city, state);
    } else {
      setFilterCity(city);
    }
  };

  const getUrgencyStyles = (urgency: string) => {
    switch (urgency?.toLowerCase()) {
      case 'high':
        return 'border-l-4 border-l-brand-accent-coral bg-red-50/20';
      case 'medium':
        return 'border-l-4 border-l-brand-accent bg-amber-50/20';
      default:
        return 'border-l-4 border-l-brand-primary bg-blue-50/20';
    }
  };

  const getUrgencyBadge = (urgency: string) => {
    switch (urgency?.toLowerCase()) {
      case 'high':
        return 'bg-red-100 text-red-700 border-red-200';
      case 'medium':
        return 'bg-amber-100 text-amber-700 border-amber-200';
      default:
        return 'bg-blue-100 text-blue-700 border-blue-200';
    }
  };

  // If user location is not set, we ask them to authorize GPS or select manually
  if (!userLocation) {
    return (
      <div className="max-w-xl mx-auto my-12 bg-white border border-gray-200 rounded-2xl p-6 shadow-xs text-left">
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-2.5 rounded-xl bg-brand-primary/10 text-brand-primary">
            <Compass className="h-5 w-5 animate-spin-slow" />
          </div>
          <div>
            <h3 className="font-display text-base font-bold text-gray-900">Hyperlocal Bulletins & Advisories</h3>
            <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">
              Please allow location permission or select a city manually to see critical municipal announcements, scheduled water outages, and power grid maintenance in your sector.
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-gray-400 block mb-2">
              Option A: Enable Automatic GPS
            </span>
            <button
              type="button"
              onClick={() => onRequestLocation()}
              disabled={gpsLoading}
              className="w-full flex items-center justify-center space-x-2 py-2.5 bg-brand-primary hover:bg-[#202e35] text-white font-sans font-bold rounded-xl shadow-xs transition-all cursor-pointer text-xs"
            >
              {gpsLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Accessing GPS...</span>
                </>
              ) : (
                <>
                  <Navigation className="h-4 w-4 rotate-45" />
                  <span>Allow GPS Location Access</span>
                </>
              )}
            </button>
          </div>

          {locationError && (
            <p className="text-xs text-red-600 bg-red-50 py-2 px-3 rounded-lg border border-red-100 font-mono text-left">
              ⚠ Advice: {locationError}. Please turn on your device GPS.
            </p>
          )}

          {/* Divider */}
          <div className="relative flex py-2 items-center">
            <div className="flex-grow border-t border-gray-100"></div>
            <span className="flex-shrink mx-3 text-[10px] font-mono uppercase text-gray-400 font-bold">Or</span>
            <div className="flex-grow border-t border-gray-100"></div>
          </div>

          {/* Option B: Select City Manually */}
          <div className="space-y-3">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-gray-400 block">
              Option B: Select City Manually
            </span>
            
            {/* Step 1: Select State */}
            <div className="space-y-1">
              <label className="block text-[10px] font-mono text-gray-500 uppercase">1. Select State</label>
              <div className="relative flex items-center bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 focus-within:ring-1 focus-within:ring-brand-primary transition-all">
                <select
                  value={manualState}
                  onChange={(e) => {
                    setManualState(e.target.value);
                    setManualCity('');
                  }}
                  className="w-full bg-transparent border-none text-xs font-sans font-semibold text-gray-750 focus:outline-none cursor-pointer"
                >
                  <option value="" className="bg-white text-gray-400">-- Choose State --</option>
                  {INDIA_STATES_AND_DISTRICTS.map((s) => (
                    <option key={s.state} value={s.state} className="bg-white text-gray-800 font-medium">
                      {s.state}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Step 2: Select City / District */}
            <div className="space-y-1">
              <label className="block text-[10px] font-mono text-gray-500 uppercase">2. Select City / District</label>
              <div className={`relative flex items-center border rounded-xl px-3 py-2.5 transition-all ${
                manualState 
                  ? 'bg-gray-50 border-gray-200 focus-within:ring-1 focus-within:ring-brand-primary' 
                  : 'bg-gray-100 border-gray-150 text-gray-400 cursor-not-allowed'
              }`}>
                <MapPin className={`h-4 w-4 mr-2 flex-shrink-0 ${manualState ? 'text-brand-accent-coral' : 'text-gray-300'}`} />
                <select
                  value={manualCity}
                  disabled={!manualState}
                  onChange={(e) => {
                    const cityVal = e.target.value;
                    if (cityVal) {
                      setManualCity(cityVal);
                      handleCityChange(cityVal, manualState);
                    }
                  }}
                  className="w-full bg-transparent border-none text-xs font-sans font-semibold text-gray-750 focus:outline-none cursor-pointer disabled:cursor-not-allowed"
                >
                  <option value="" className="bg-white text-gray-400">
                    {manualState ? '-- Choose City / District --' : 'Select state first'}
                  </option>
                  {manualState && INDIA_STATES_AND_DISTRICTS.find(s => s.state === manualState)?.districts.map((city) => (
                    <option key={city} value={city} className="bg-white text-gray-800 font-medium">
                      {city}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const now = new Date();
  const hasLocalNotices = notices.some(notice => notice.city && notice.city.toLowerCase() === filterCity.toLowerCase());

  // 1. Filter notices by city, active status, search queries, severity, and event expiry.
  const processedNotices = notices.filter((notice) => {
    // Explicitly hide archived / inactive notices
    if (notice.active === false) {
      return false;
    }

    // City filter: ONLY show the notices for the city selected
    if (notice.city && notice.city.toLowerCase() !== filterCity.toLowerCase()) {
      return false;
    }

    // Automated Event Expiry Removal Logic:
    // If notice has an event expiration date/time, verify if it has passed.
    if (notice.expiryDate) {
      const expiry = new Date(notice.expiryDate);
      if (expiry.getTime() < now.getTime()) {
        return false; // Removed because event date & time has passed
      }
    } else if (notice.date) {
      // Fallback: If notice has only a text date (e.g. "June 24, 2026"), check if it is more than 5 days old
      const noticeDate = new Date(notice.date);
      if (!isNaN(noticeDate.getTime())) {
        const diffTime = now.getTime() - noticeDate.getTime();
        const diffDays = diffTime / (1000 * 60 * 60 * 24);
        if (diffDays > 5) {
          return false; // Auto-archived after 5 days if no precise expiry timestamp exists
        }
      }
    }

    // Severity Level Filter (low, medium, high)
    if (severityFilter !== 'all' && notice.urgency?.toLowerCase() !== severityFilter.toLowerCase()) {
      return false;
    }

    // Free Text Search Filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const titleMatch = (notice.title || '').toLowerCase().includes(q);
      const contentMatch = (notice.content || '').toLowerCase().includes(q);
      const authMatch = (notice.authority || '').toLowerCase().includes(q);
      if (!titleMatch && !contentMatch && !authMatch) {
        return false;
      }
    }

    return true;
  });

  // 2. Hierarchy Sorting: "LATEST AND AT TOP AND THEN OLDER DOWN BELOW"
  const sortedNotices = [...processedNotices].sort((a, b) => {
    const timeA = a.expiryDate ? new Date(a.expiryDate).getTime() : (a.date ? new Date(a.date).getTime() : 0);
    const timeB = b.expiryDate ? new Date(b.expiryDate).getTime() : (b.date ? new Date(b.date).getTime() : 0);
    
    // Sort descending (latest at top, older below)
    if (timeB !== timeA) {
      return timeB - timeA;
    }
    // Secondary fallback (sort alphabetically by ID)
    return (b.id || '').localeCompare(a.id || '');
  });

  // 3. Count how many notices were automatically pruned/removed due to passing their event timestamp
  const expiredCount = notices.filter((notice) => {
    if (hasLocalNotices && notice.city && notice.city.toLowerCase() !== filterCity.toLowerCase()) return false;
    if (notice.expiryDate) {
      return new Date(notice.expiryDate).getTime() < now.getTime();
    }
    return false;
  }).length;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Unified Public Bulletins Header, Search & Filter Control Panel */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-5 text-left">
        {/* Top Section: Title & Subtitle + City Filter */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-brand-primary font-bold flex items-center space-x-1.5">
              <Compass className="h-3 w-3 text-brand-primary" />
              <span>OFFICIAL NOTIFICATIONS FOR {filterCity.toUpperCase()}</span>
            </span>
            <h2 className="font-display text-2xl font-bold text-gray-900 mt-1">
              Public Bulletins & Advisories
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Stay informed about municipal schedules, active maintenance drives, and scheduled supply disruptions.
            </p>

            {/* Google Sheets export button */}
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleExportToSheets}
                disabled={isExporting}
                className="inline-flex items-center space-x-2 px-3 py-1.5 bg-brand-primary hover:bg-[#202e35] text-white text-[11px] font-sans font-bold rounded-lg transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isExporting ? (
                  <>
                    <Loader2 className="h-3 w-3 animate-spin" />
                    <span>Syncing with Google Sheets...</span>
                  </>
                ) : (
                  <>
                    <FileSpreadsheet className="h-3 w-3" />
                    <span>Export notices to Google Sheet</span>
                  </>
                )}
              </button>
              {exportedUrl && (
                <a
                  href={exportedUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center space-x-1 px-3 py-1.5 bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-sans font-bold rounded-lg hover:bg-emerald-100 transition-all cursor-pointer animate-in fade-in zoom-in-95"
                >
                  <span>Open Sheet ↗</span>
                </a>
              )}
              {sheetError && (
                <span className="text-[10px] font-mono text-red-600 bg-red-50 border border-red-100 px-2.5 py-1 rounded-lg">
                  ⚠ Error: {sheetError}
                </span>
              )}
            </div>
          </div>

          {/* Interactive Location Dropdown Selector */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 shrink-0">
            {/* State Selection */}
            <div className="flex items-center space-x-1.5 px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-sans font-semibold text-brand-dark-slate focus-within:ring-1 focus-within:ring-brand-primary transition-all">
              <span className="text-[10px] font-mono text-gray-400 uppercase">State:</span>
              <select
                value={headerState}
                onChange={(e) => {
                  setHeaderState(e.target.value);
                }}
                className="bg-transparent border-none text-xs font-sans font-bold text-brand-dark-slate focus:outline-none cursor-pointer py-0.5"
              >
                <option value="">-- Select State --</option>
                {INDIA_STATES_AND_DISTRICTS.map((s) => (
                  <option key={s.state} value={s.state} className="bg-white text-gray-800">
                    {s.state}
                  </option>
                ))}
              </select>
            </div>

            {/* City / District Selection (dependent on state) */}
            <div className={`flex items-center space-x-1.5 px-3 py-1.5 border rounded-xl text-xs font-sans font-semibold transition-all ${
              headerState 
                ? 'bg-gray-50 border-gray-200 text-brand-dark-slate focus-within:ring-1 focus-within:ring-brand-primary' 
                : 'bg-gray-100 border-gray-150 text-gray-400 cursor-not-allowed'
            }`}>
              <MapPin className={`h-3.5 w-3.5 flex-shrink-0 ${headerState ? 'text-brand-accent-coral' : 'text-gray-300'}`} />
              <select
                value={filterCity}
                disabled={!headerState}
                onChange={(e) => {
                  if (e.target.value) {
                    handleCityChange(e.target.value, headerState);
                  }
                }}
                className="bg-transparent border-none text-xs font-sans font-bold text-brand-dark-slate focus:outline-none cursor-pointer py-0.5 pr-1 disabled:cursor-not-allowed"
              >
                <option value="">-- Choose District --</option>
                {headerState && INDIA_STATES_AND_DISTRICTS.find(s => s.state === headerState)?.districts.map((city) => (
                  <option key={city} value={city} className="bg-white text-gray-800 font-medium">
                    {city}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="h-px bg-gray-100" />

        {/* Bottom Section: Search Bar & Severity Filters */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Search bar */}
          <div className="relative flex-1">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none">
              <Search className="h-4 w-4 text-gray-400" />
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search announcements, scheduled outages, or advisories..."
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-brand-primary font-sans"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-xs font-mono font-bold text-gray-400 hover:text-gray-650"
              >
                CLEAR
              </button>
            )}
          </div>

          {/* Severity Filters */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-mono font-bold text-gray-400 uppercase mr-1 flex items-center gap-1">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Severity:
            </span>
            {['all', 'high', 'medium', 'low'].map((sev) => (
              <button
                key={sev}
                onClick={() => setSeverityFilter(sev)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all cursor-pointer border ${
                  severityFilter === sev
                    ? sev === 'high'
                      ? 'bg-red-500 text-white border-red-500 shadow-xs'
                      : sev === 'medium'
                      ? 'bg-amber-500 text-white border-amber-500 shadow-xs'
                      : sev === 'low'
                      ? 'bg-blue-500 text-white border-blue-500 shadow-xs'
                      : 'bg-brand-primary text-white border-brand-primary shadow-xs'
                    : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
                }`}
              >
                {sev}
              </button>
            ))}
          </div>
        </div>

        {/* Subtle status indicators: Auto-archived past bulletins info (if any exist) */}
        {expiredCount > 0 && (
          <div className="flex items-center space-x-1.5 text-amber-600 bg-amber-50/50 px-2.5 py-1 rounded-lg border border-amber-100 w-fit text-[10px] font-mono">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />
            <span>{expiredCount} past event {expiredCount === 1 ? 'bulletin' : 'bulletins'} automatically archived and hidden from public feed</span>
          </div>
        )}
      </div>

      {/* Bulletins List */}
      <div className="space-y-4">
        {!hasLocalNotices && sortedNotices.length > 0 && (
          <div className="bg-blue-50/60 border border-blue-200/60 rounded-xl p-4 text-xs text-blue-800 text-left flex items-start space-x-3 animate-in fade-in slide-in-from-top-1">
            <Compass className="h-4.5 w-4.5 text-blue-600 flex-shrink-0 mt-0.5 animate-pulse" />
            <div>
              <p className="font-bold">Showing Regional & General Advisories</p>
              <p className="text-blue-600 mt-0.5">No specific bulletins have been published for <strong className="text-blue-800">{filterCity}</strong> by municipal offices yet. Displaying active regional notifications to keep you informed.</p>
            </div>
          </div>
        )}

        {sortedNotices.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-2xl p-12 text-center text-gray-500 shadow-sm">
            <Megaphone className="h-10 w-10 text-gray-300 mx-auto mb-3" />
            <p className="font-sans font-bold text-sm">No Active Advisories match the filters for {filterCity}</p>
            <p className="text-xs text-gray-400 mt-1">Try resetting the search query or severity filter to see other announcements.</p>
          </div>
        ) : (
          sortedNotices.map((notice) => (
            <div
              key={notice.id}
              className={`bg-white border border-gray-200 rounded-xl p-5 shadow-sm transition-all hover:shadow-md text-left ${getUrgencyStyles(
                notice.urgency
              )}`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div className="flex items-center space-x-2">
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-gray-100 font-bold text-gray-500 border border-gray-200 uppercase">
                    {notice.id}
                  </span>
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold border uppercase ${getUrgencyBadge(notice.urgency)}`}>
                    {notice.urgency} Urgency
                  </span>
                  {notice.expiryDate && (
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded-md bg-gray-50 text-gray-400 border border-gray-100 flex items-center gap-1">
                      <Clock className="h-2.5 w-2.5" />
                      Expires: {new Date(notice.expiryDate).toLocaleDateString()} {new Date(notice.expiryDate).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </span>
                  )}
                </div>
                
                <div className="flex items-center space-x-1 text-xs font-mono text-gray-400">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>{notice.date}</span>
                </div>
              </div>

              <h3 className="font-display text-lg font-bold text-gray-900 mt-3 flex items-start space-x-2">
                {notice.urgency === 'high' ? (
                  <ShieldAlert className="h-5 w-5 text-brand-accent-coral flex-shrink-0 mt-0.5" />
                ) : (
                  <Megaphone className="h-5 w-5 text-brand-primary flex-shrink-0 mt-0.5" />
                )}
                <span>{notice.title}</span>
              </h3>

              <p className="text-sm text-gray-600 font-sans leading-relaxed mt-2.5">
                {notice.content}
              </p>

              <div className="border-t border-gray-100 mt-4 pt-3 flex items-center justify-between text-xs font-mono">
                <div className="flex items-center space-x-1 text-gray-500">
                  <span>Issued by:</span>
                  <span className="font-bold text-gray-700">{notice.authority}</span>
                </div>
                <button className="text-brand-primary hover:underline font-semibold flex items-center space-x-0.5">
                  <span>View Full Document</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Advisory subscription panel */}
      <div className="bg-brand-primary/5 rounded-xl border border-brand-primary/10 p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center space-x-3 text-left">
          <div className="h-10 w-10 rounded-lg bg-brand-primary/10 text-brand-primary flex items-center justify-center flex-shrink-0">
            <Bell className="h-5 w-5" />
          </div>
          <div>
            <h4 className="text-sm font-sans font-bold text-gray-900">Want SMS alerts for critical water/power cuts?</h4>
            <p className="text-xs text-gray-500 mt-0.5">Enter your phone number to receive automated regional alerts for {filterCity}.</p>
          </div>
        </div>
        <div className="flex items-center space-x-2 w-full sm:w-auto">
          <input
            type="tel"
            placeholder="+91 Mobile Number"
            className="px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-xs font-mono placeholder-gray-400 focus:outline-none w-full sm:w-40"
          />
          <button className="px-4 py-1.5 bg-brand-primary hover:bg-brand-primary-light text-white rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap">
            Subscribe
          </button>
        </div>
      </div>
    </div>
  );
}
