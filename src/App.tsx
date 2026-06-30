import React, { useState } from 'react';
import { APIProvider } from '@vis.gl/react-google-maps';
import { ViewType, CivicIssue, ReportFormData, CivicCategory, UserLocation } from './types';
import { INITIAL_ISSUES, AUTHORITY_MAPPING, EMERGENCY_CONTACTS, RECENT_NOTICES } from './data';
import Navbar from './components/Navbar';
import MapPlaceholder from './components/MapPlaceholder';
import RecentIssuesList from './components/RecentIssuesList';
import IssueForm from './components/IssueForm';
import ConfirmationScreen from './components/ConfirmationScreen';
import TrackIssues from './components/TrackIssues';
import NoticeBoard from './components/NoticeBoard';
import EmergencyTab from './components/EmergencyTab';
import WeroAssistant from './components/WeroAssistant';
import AuthorityPortal from './components/AuthorityPortal';
import WhatsAppSimulator from './components/WhatsAppSimulator';
import { 
  seedDatabaseIfEmpty, 
  fetchAllIssues, 
  createIssueInFirestore, 
  upvoteIssueInFirestore, 
  fetchAllNotices 
} from './lib/firebase';
import { 
  Plus, 
  MapPin, 
  CheckCircle, 
  Users, 
  TrendingUp, 
  Compass, 
  Search, 
  Megaphone,
  Info,
  Phone,
  ShieldAlert,
  X,
  Sparkles,
  MessageSquare
} from 'lucide-react';

const API_KEY =
  process.env.GOOGLE_MAPS_PLATFORM_KEY ||
  (import.meta as any).env?.VITE_GOOGLE_MAPS_PLATFORM_KEY ||
  (globalThis as any).GOOGLE_MAPS_PLATFORM_KEY ||
  '';

function reverseGeocode(lat: number, lng: number): { city: string; state: string; pincode: string; address: string } {
  const distJaipur = Math.sqrt(Math.pow(lat - 26.9124, 2) + Math.pow(lng - 75.7873, 2));
  const distMetropolis = Math.sqrt(Math.pow(lat - 19.0760, 2) + Math.pow(lng - 72.8777, 2));
  const distDelhi = Math.sqrt(Math.pow(lat - 28.6139, 2) + Math.pow(lng - 77.2090, 2));
  const distBengaluru = Math.sqrt(Math.pow(lat - 12.9716, 2) + Math.pow(lng - 77.5946, 2));

  const minDist = Math.min(distJaipur, distMetropolis, distDelhi, distBengaluru);

  if (minDist === distJaipur) {
    return {
      city: 'Jaipur',
      state: 'Rajasthan',
      pincode: '302001',
      address: `Jaipur, Rajasthan (Lat: ${lat.toFixed(4)}, Lng: ${lng.toFixed(4)})`
    };
  } else if (minDist === distDelhi) {
    return {
      city: 'Delhi',
      state: 'Delhi NCR',
      pincode: '110001',
      address: `Delhi NCR (Lat: ${lat.toFixed(4)}, Lng: ${lng.toFixed(4)})`
    };
  } else if (minDist === distBengaluru) {
    return {
      city: 'Bengaluru',
      state: 'Karnataka',
      pincode: '560001',
      address: `Bengaluru, Karnataka (Lat: ${lat.toFixed(4)}, Lng: ${lng.toFixed(4)})`
    };
  } else {
    return {
      city: 'Metropolis',
      state: 'Maharashtra',
      pincode: '400001',
      address: `Metropolis, Maharashtra (Lat: ${lat.toFixed(4)}, Lng: ${lng.toFixed(4)})`
    };
  }
}

function getDistanceInKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Radius of the Earth in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

const generateLocalIssues = (lat: number, lng: number, city: string, state: string): CivicIssue[] => {
  return [
    {
      id: `CMP-${city.slice(0, 3).toUpperCase()}-260627-0011`,
      title: 'Pothole on Local Arterial Road',
      category: 'Pothole/Road',
      status: 'reported',
      location: `Near central transit sector, ${city}`,
      pincode: '400001',
      city: city,
      state: state,
      lat: lat + 0.006,
      lng: lng + 0.005,
      confirmedCount: 9,
      reportedAt: '1 hour ago',
      description: 'Dangerous road crater forming right after the signal. Vehicles are swerving to avoid it.',
      assignedAuthority: 'Municipal Corporation (Roads Dept.)'
    },
    {
      id: `CMP-${city.slice(0, 3).toUpperCase()}-260627-0022`,
      title: 'Damaged Streetlight Pole',
      category: 'Streetlight',
      status: 'in-progress',
      location: `Sector 4 main lane, ${city}`,
      pincode: '400001',
      city: city,
      state: state,
      lat: lat - 0.004,
      lng: lng + 0.009,
      confirmedCount: 15,
      reportedAt: '12 hours ago',
      description: 'The pole has a loose electrical casing and exposed wires hanging near the sidewalk.',
      assignedAuthority: 'Municipal Electrical Engineering Division'
    },
    {
      id: `CMP-${city.slice(0, 3).toUpperCase()}-260627-0033`,
      title: 'Water Main Pipe Gushing Outlet',
      category: 'Water',
      status: 'forwarded',
      location: `Water supply sector road, ${city}`,
      pincode: '400001',
      city: city,
      state: state,
      lat: lat - 0.008,
      lng: lng - 0.006,
      confirmedCount: 22,
      reportedAt: '3 hours ago',
      description: 'Water main pipe under high pressure ruptured and leaking. Creating a huge street flood.',
      assignedAuthority: 'Public Water Supply & Engineering Dept'
    }
  ];
};

export default function App() {
  const [portalType, setPortalType] = useState<'citizen' | 'authority'>('citizen');
  const [currentView, setView] = useState<ViewType>('home');
  const [trackSearchId, setTrackSearchId] = useState<string>('');

  const handleSetView = (view: ViewType) => {
    if (view === 'track') {
      if (currentView !== 'confirmation') {
        setTrackSearchId('');
      }
    }
    setView(view);
  };

  const [issues, setIssues] = useState<CivicIssue[]>(INITIAL_ISSUES);
  const [selectedIssue, setSelectedIssue] = useState<CivicIssue | null>(INITIAL_ISSUES[0]);
  const [activeCategory, setActiveCategory] = useState<CivicCategory | 'All'>('All');
  const [initialComplaintId, setInitialComplaintId] = useState<string | undefined>(undefined);
  
  // Dynamic Notices state
  const [notices, setNotices] = useState<any[]>(RECENT_NOTICES);
  const [dbLoading, setDbLoading] = useState(true);

  // Emergency Modal overlay state
  const [showEmergencyModal, setShowEmergencyModal] = useState(false);

  // Track details of the last submitted issue
  const [submittedIssue, setSubmittedIssue] = useState<{
    id: string;
    category: string;
    address: string;
    pincode: string;
    city: string;
    state: string;
    assignedAuthority: string;
  } | null>(null);

  // Location and Geolocation states
  const [userLocation, setUserLocation] = useState<UserLocation | null>(null);
  const [actualGpsLocation, setActualGpsLocation] = useState<UserLocation | null>(null);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [visibleMapBounds, setVisibleMapBounds] = useState<{ north: number; south: number; east: number; west: number } | null>(null);

  const loadDataFromFirestore = async (showLoading = true) => {
    try {
      if (showLoading) setDbLoading(true);
      await seedDatabaseIfEmpty();
      
      const fetchedIssues = await fetchAllIssues();
      if (fetchedIssues && fetchedIssues.length > 0) {
        setIssues(fetchedIssues);
        setSelectedIssue((prev) => {
          if (!prev) return fetchedIssues[0];
          const match = fetchedIssues.find((i) => i.id === prev.id);
          return match || fetchedIssues[0];
        });
      }

      const fetchedNotices = await fetchAllNotices();
      if (fetchedNotices && fetchedNotices.length > 0) {
        setNotices(fetchedNotices);
      }
    } catch (err) {
      console.error("Failed to fetch data from Firebase on load:", err);
    } finally {
      if (showLoading) setDbLoading(false);
    }
  };

  // Auto-request location on component mount & initialize DB
  React.useEffect(() => {
    handleRequestLocation();
    loadDataFromFirestore(true);
  }, []);

  // Parse direct complaint link parameters on mount
  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const portal = params.get('portal');
    const complaintId = params.get('complaintId');
    if (portal === 'authority') {
      setPortalType('authority');
    }
    if (complaintId) {
      setInitialComplaintId(complaintId);
    }
  }, []);

  // Update issues on location change (auto-generate if city has no issues)
  React.useEffect(() => {
    if (userLocation) {
      const cityIssues = issues.filter(
        (issue) => issue.city.toLowerCase() === userLocation.city.toLowerCase()
      );
      if (cityIssues.length === 0) {
        const local = generateLocalIssues(userLocation.lat, userLocation.lng, userLocation.city, userLocation.state);
        
        // Persist newly generated issues to Firestore
        const persistNewIssues = async () => {
          try {
            for (const issue of local) {
              await createIssueInFirestore(issue);
            }
          } catch (e) {
            console.error("Error saving auto-generated local issues to Firestore:", e);
          }
        };
        persistNewIssues();

        setIssues((prev) => [...local, ...prev]);
        setSelectedIssue(local[0]);
      } else {
        // Find nearest issue inside this city to highlight on map
        const withDistance = cityIssues
          .map((issue) => {
            if (!issue.lat || !issue.lng) return { issue, dist: 9999 };
            const dist = getDistanceInKm(userLocation.lat, userLocation.lng, issue.lat, issue.lng);
            return { issue, dist };
          })
          .sort((a, b) => a.dist - b.dist);

        if (withDistance[0]) {
          setSelectedIssue(withDistance[0].issue);
        }
      }
    }
  }, [userLocation, issues.length]);

  // Handle location and manual override requests
  const handleRequestLocation = (manualCity?: string) => {
    setGpsLoading(true);
    setLocationError(null);

    if (manualCity && typeof manualCity === 'string') {
      let lat = 19.0760;
      let lng = 72.8777;
      let state = 'Maharashtra';
      let pincode = '400001';
      let address = 'Metropolis, Maharashtra, India';

      if (manualCity === 'Jaipur') {
        lat = 26.9124;
        lng = 75.7873;
        state = 'Rajasthan';
        pincode = '302001';
        address = 'Jaipur, Rajasthan, India';
      } else if (manualCity === 'Delhi') {
        lat = 28.6139;
        lng = 77.2090;
        state = 'Delhi NCR';
        pincode = '110001';
        address = 'Delhi NCR, India';
      } else if (manualCity === 'Bengaluru') {
        lat = 12.9716;
        lng = 77.5946;
        state = 'Karnataka';
        pincode = '560001';
        address = 'Bengaluru, Karnataka, India';
      }

      setUserLocation({
        lat,
        lng,
        city: manualCity,
        state,
        pincode,
        address,
        isManual: true
      });
      setGpsLoading(false);
      return;
    }

    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser.');
      setGpsLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const geocoded = reverseGeocode(latitude, longitude);
        
        const loc = {
          lat: latitude,
          lng: longitude,
          city: geocoded.city,
          state: geocoded.state,
          pincode: geocoded.pincode,
          address: geocoded.address,
          isManual: false
        };

        setUserLocation(loc);
        setActualGpsLocation(loc);
        setGpsLoading(false);

        // Perform dynamic, high-accuracy reverse geocoding using Google Maps API if initialized
        if (typeof window !== 'undefined' && (window as any).google?.maps?.Geocoder) {
          const geocoder = new (window as any).google.maps.Geocoder();
          geocoder.geocode({ location: { lat: latitude, lng: longitude } }, (results: any, status: any) => {
            if (status === 'OK' && results && results[0]) {
              const result = results[0];
              const resolvedAddress = result.formatted_address;
              let city = geocoded.city;
              let state = geocoded.state;
              let pincode = geocoded.pincode;

              for (const component of result.address_components) {
                const types = component.types;
                if (types.includes('locality')) {
                  city = component.long_name;
                } else if (!city && types.includes('administrative_area_level_2')) {
                  city = component.long_name;
                }
                if (types.includes('administrative_area_level_1')) {
                  state = component.long_name;
                }
                if (types.includes('postal_code')) {
                  pincode = component.long_name;
                }
              }

              const updatedLoc = {
                lat: latitude,
                lng: longitude,
                city,
                state,
                pincode,
                address: resolvedAddress,
                isManual: false
              };
              setUserLocation(updatedLoc);
              setActualGpsLocation(updatedLoc);
            }
          });
        }
      },
      (error) => {
        console.warn('Error getting location:', error);
        setLocationError(
          error.code === error.PERMISSION_DENIED
            ? 'Location access denied. Please select a city manually or enable GPS.'
            : 'Unable to retrieve GPS signal. Please turn on your GPS or select manually.'
        );
        setUserLocation(null);
        setActualGpsLocation(null);
        setGpsLoading(false);
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 }
    );
  };

  const handleSetManualLocation = (city: string, state: string) => {
    let lat = 19.0760;
    let lng = 72.8777;
    let pincode = '400001';
    let address = `${city}, ${state}, India`;

    if (city === 'Jaipur') {
      lat = 26.9124;
      lng = 75.7873;
      pincode = '302001';
      address = 'Jaipur, Rajasthan, India';
    } else if (city === 'Jodhpur') {
      lat = 26.2389;
      lng = 73.0243;
      pincode = '342001';
      address = 'Jodhpur, Rajasthan, India';
    } else if (city === 'Udaipur') {
      lat = 24.5854;
      lng = 73.7125;
      pincode = '313001';
      address = 'Udaipur, Rajasthan, India';
    } else if (city === 'Kota') {
      lat = 25.2138;
      lng = 75.8648;
      pincode = '324001';
      address = 'Kota, Rajasthan, India';
    } else if (city === 'Delhi') {
      lat = 28.6139;
      lng = 77.2090;
      pincode = '110001';
      address = 'Delhi NCR, India';
    } else if (city === 'Bengaluru') {
      lat = 12.9716;
      lng = 77.5946;
      pincode = '560001';
      address = 'Bengaluru, Karnataka, India';
    } else if (city === 'Mysore') {
      lat = 12.2958;
      lng = 76.6394;
      pincode = '570001';
      address = 'Mysore, Karnataka, India';
    } else if (city === 'Pune') {
      lat = 18.5204;
      lng = 73.8567;
      pincode = '411001';
      address = 'Pune, Maharashtra, India';
    } else if (city === 'Nagpur') {
      lat = 21.1458;
      lng = 79.0882;
      pincode = '440001';
      address = 'Nagpur, Maharashtra, India';
    }

    setUserLocation({
      lat,
      lng,
      city,
      state,
      pincode,
      address,
      isManual: true
    });
  };

  // Upvote / confirm issue logic
  const handleConfirmIssue = async (issueId: string) => {
    // Optimistic update of local state
    setIssues((prevIssues) =>
      prevIssues.map((issue) => {
        if (issue.id === issueId) {
          return {
            ...issue,
            confirmedCount: (issue.confirmedCount || 0) + 1,
            userConfirmed: true
          };
        }
        return issue;
      })
    );

    // Sync selected issue if it matches
    if (selectedIssue && selectedIssue.id === issueId) {
      setSelectedIssue((prev) => 
        prev ? { ...prev, confirmedCount: (prev.confirmedCount || 0) + 1, userConfirmed: true } : null
      );
    }

    try {
      await upvoteIssueInFirestore(issueId);
    } catch (e) {
      console.error("Error upvoting issue in database:", e);
    }
  };

  // Select issue (syncs map with list)
  const handleSelectIssue = (issue: CivicIssue | null) => {
    setSelectedIssue(issue);
  };

  const sendForwardingEmail = async (issue: CivicIssue) => {
    try {
      const response = await fetch('/api/send-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ issue }),
      });
      
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        const data = await response.json();
        if (response.ok) {
          console.log('Forwarding email dispatched successfully:', data);
        } else {
          console.error('Failed to dispatch forwarding email:', data.error || data);
        }
      } else {
        const text = await response.text();
        console.warn('Forwarding email response is not JSON:', response.status, text.substring(0, 150));
      }
    } catch (err) {
      console.error('Error triggering forwarding email API:', err);
    }
  };

  // Form submission handler
  const handleFormSubmit = async (formData: Omit<ReportFormData, 'photo' | 'category'> & { category: CivicCategory; photoName: string | null; lat?: number; lng?: number }) => {
    // Generate simulated ticket ID
    const today = new Date();
    const dateStr = today.toISOString().slice(2, 10).replace(/-/g, '');
    const randNum = Math.floor(1000 + Math.random() * 9000);
    const cityCode = formData.city.toLowerCase() === 'jaipur' ? 'JAI' : 'LOC';
    const complaintId = `CMP-${cityCode}-${dateStr}-${randNum}`;

    // Look up assigned authority based on category
    const assignedAuthority = AUTHORITY_MAPPING[formData.category] || 'District Public Grievance Desk';

    const newIssue: CivicIssue = {
      id: complaintId,
      title: `${formData.category} reported at pincode ${formData.pincode}`,
      category: formData.category,
      status: 'reported',
      location: formData.address,
      pincode: formData.pincode,
      city: formData.city,
      state: formData.state,
      lat: formData.lat || userLocation?.lat || 19.0760,
      lng: formData.lng || userLocation?.lng || 72.8777,
      confirmedCount: 1, // Self-confirmed
      reportedAt: 'Just now',
      description: formData.description,
      assignedAuthority,
      userConfirmed: true
    };

    // Append to local state list
    setIssues((prev) => [newIssue, ...prev]);
    setSelectedIssue(newIssue);

    // Store details for confirmation screen
    setSubmittedIssue({
      id: complaintId,
      category: formData.category,
      address: formData.address,
      pincode: formData.pincode,
      city: formData.city,
      state: formData.state,
      assignedAuthority
    });

    // Go to confirmation screen
    setTrackSearchId(complaintId);
    setView('confirmation');

    try {
      await createIssueInFirestore(newIssue);
      // Trigger background API to send Resend email to authority
      sendForwardingEmail(newIssue);
    } catch (e) {
      console.error("Error saving reported issue to database:", e);
    }
  };

  // Map issues: only filtered by Category! No radius or city limit, so user can drag map and explore any city/area they scroll to.
  const mapIssues = issues.filter((issue) => {
    return activeCategory === 'All' || issue.category === activeCategory;
  });

  // List issues: filtered by category AND restricted to the user's active city.
  const listIssues = issues.filter((issue) => {
    // 1. Category Filter
    if (activeCategory !== 'All' && issue.category !== activeCategory) {
      return false;
    }
    // 2. City Filter
    if (userLocation) {
      return issue.city.toLowerCase() === userLocation.city.toLowerCase();
    }
    return true;
  });

  // Dynamic category counts based on current city
  const cityFilteredIssues = issues.filter(
    (issue) => !userLocation || issue.city.toLowerCase() === userLocation.city.toLowerCase()
  );

  const getCategoryCount = (catId: string) => {
    if (catId === 'All') return cityFilteredIssues.length;
    return cityFilteredIssues.filter((issue) => issue.category === catId).length;
  };

  // Dynamic statistics for the focused city or community
  const statsCityName = React.useMemo(() => {
    if (selectedIssue) return selectedIssue.city;
    if (userLocation) return userLocation.city;
    return 'Community';
  }, [selectedIssue, userLocation]);

  const statsIssues = React.useMemo(() => {
    return issues.filter(
      (issue) => issue.city.toLowerCase() === statsCityName.toLowerCase()
    );
  }, [issues, statsCityName]);

  const resolvedStatsCount = React.useMemo(() => {
    return statsIssues.filter((i) => i.status === 'resolved').length;
  }, [statsIssues]);

  const totalStatsCount = statsIssues.length;

  return (
    <APIProvider apiKey={API_KEY} version="weekly">
      <div className="min-h-screen bg-bg-neutral pb-24 md:pb-8 flex flex-col relative">

      {portalType === 'citizen' ? (
        <>
          {/* Navbar header */}
          <Navbar currentView={currentView} setView={handleSetView} setPortalType={setPortalType} />

          {/* Main body wrapper */}
          <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            
            {currentView === 'home' && (
              <div className="space-y-6">
                
                {/* HERO INTRODUCTION LINE */}
                <div className="text-left py-2 border-b border-[#2d3e47]/10 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                  <div>
                    <h1 className="font-serif text-2xl md:text-3xl font-bold tracking-tight text-brand-dark-slate flex items-center gap-2.5 flex-wrap">
                      <span>Wero Civic Action Portal</span>
                      <span className="inline-flex items-center text-[10px] font-mono font-extrabold tracking-widest text-brand-primary bg-brand-primary/10 px-2.5 py-1 rounded-md border border-brand-primary/20 uppercase shadow-2xs select-none">
                        WERO PILOT
                      </span>
                    </h1>
                    <p className="text-sm font-sans text-gray-600 mt-0.5 font-medium">
                      Empowering residents to report local concerns and track municipal resolutions in real-time.
                    </p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#3fb99f]"></span>
                    <span className="text-[10px] font-mono font-bold text-[#134e42] uppercase tracking-widest bg-[#3fb99f]/15 px-3 py-1 rounded-full border border-[#3fb99f]/30">
                      SYSTEM ACTIVE
                    </span>
                  </div>
                </div>

                {/* THREE COLUMN LAYOUT */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  
                  {/* COLUMN 1: Options, Filters, Stats (lg:col-span-3) */}
                  <div className="lg:col-span-3 space-y-5 flex flex-col text-left">
                    
                    {/* 2. TAKE ACTION / DIRECT NAVIGATION */}
                    <div className="bg-white border border-brand-card-border rounded-2xl p-4.5 shadow-md space-y-3">
                      <span className="text-[10px] font-mono tracking-widest text-gray-400 font-bold uppercase block">
                        TAKE ACTION
                      </span>
                      
                      <button
                        onClick={() => handleSetView('report')}
                        className="w-full flex items-center justify-center space-x-2 py-2.5 bg-brand-accent hover:bg-[#ecd2aa] text-brand-dark-slate font-sans font-bold rounded-xl shadow-xs transition-all cursor-pointer text-xs border border-[#d3b281]/40"
                      >
                        <Plus className="h-4 w-4 text-brand-dark-slate" />
                        <span>Report</span>
                      </button>

                      <button
                        onClick={() => handleSetView('whatsapp')}
                        className="w-full flex items-center justify-center space-x-2 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-sans font-bold rounded-xl shadow-xs transition-all cursor-pointer text-xs border border-emerald-700/30"
                      >
                        <MessageSquare className="h-4 w-4 text-white" />
                        <span>Report via WhatsApp</span>
                      </button>

                      <div className="grid grid-cols-3 gap-2 pt-1">
                        <button
                          onClick={() => {
                            setActiveCategory('All');
                            const mapElem = document.getElementById('map-container');
                            if (mapElem) mapElem.scrollIntoView({ behavior: 'smooth' });
                          }}
                          className="flex flex-col items-center justify-center py-2 bg-[#ebdcb9]/40 hover:bg-[#ebdcb9]/60 border border-[#d5c39b] rounded-xl transition-colors cursor-pointer"
                        >
                          <Compass className="h-4 w-4 text-brand-primary mb-1" />
                          <span className="text-[10px] font-mono font-bold text-brand-dark-slate">Near me</span>
                        </button>
                        
                        <button
                          onClick={() => handleSetView('track')}
                          className="flex flex-col items-center justify-center py-2 bg-[#ebdcb9]/40 hover:bg-[#ebdcb9]/60 border border-[#d5c39b] rounded-xl transition-colors cursor-pointer"
                        >
                          <Search className="h-4 w-4 text-brand-primary mb-1" />
                          <span className="text-[10px] font-mono font-bold text-brand-dark-slate">Track</span>
                        </button>

                        <button
                          onClick={() => handleSetView('noticeboard')}
                          className="flex flex-col items-center justify-center py-2 bg-[#ebdcb9]/40 hover:bg-[#ebdcb9]/60 border border-[#d5c39b] rounded-xl transition-colors cursor-pointer"
                        >
                          <Megaphone className="h-4 w-4 text-brand-primary mb-1" />
                          <span className="text-[10px] font-mono font-bold text-brand-dark-slate">Bulletins</span>
                        </button>
                      </div>
                    </div>

                    {/* 3. FILTER BY CATEGORY WITH REAL DATA SYNCHRONIZATION */}
                    <div className="bg-white border border-brand-card-border rounded-2xl p-4.5 shadow-md space-y-3">
                      <span className="text-[10px] font-mono tracking-widest text-gray-400 font-bold uppercase block">
                        FILTER BY CATEGORY
                      </span>
                      
                      <div className="space-y-1">
                        {[
                          { id: 'All', label: 'All Issues', count: getCategoryCount('All'), color: 'bg-brand-primary' },
                          { id: 'Pothole/Road', label: 'Road & Potholes', count: getCategoryCount('Pothole/Road'), color: 'bg-slate-500' },
                          { id: 'Water', label: 'Water Supply', count: getCategoryCount('Water'), color: 'bg-blue-500' },
                          { id: 'Streetlight', label: 'Streetlighting', count: getCategoryCount('Streetlight'), color: 'bg-amber-500' },
                          { id: 'Garbage/Sanitation', label: 'Garbage & Waste', count: getCategoryCount('Garbage/Sanitation'), color: 'bg-emerald-500' },
                          { id: 'Electricity', label: 'Electricity Grid', count: getCategoryCount('Electricity'), color: 'bg-red-500' }
                        ].map((cat) => {
                          const isSelected = activeCategory === cat.id;
                          return (
                            <button
                              key={cat.id}
                              onClick={() => setActiveCategory(cat.id as CivicCategory | 'All')}
                              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-sans transition-all cursor-pointer ${
                                isSelected 
                                  ? 'bg-brand-primary/5 text-brand-primary font-bold border border-brand-primary/10' 
                                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 border border-transparent'
                              }`}
                            >
                              <div className="flex items-center space-x-2.5">
                                <span className={`h-2 w-2 rounded-full ${cat.color}`} />
                                <span>{cat.label}</span>
                              </div>
                              <span className={`font-mono text-[11px] px-1.5 py-0.5 rounded ${isSelected ? 'bg-brand-primary/10 text-brand-primary font-bold' : 'bg-gray-100 text-gray-500 font-semibold'}`}>
                                {cat.count}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* 4. DYNAMIC AT A GLANCE STATISTICS */}
                    <div className="bg-white border border-brand-card-border rounded-2xl p-4.5 shadow-md space-y-3.5">
                      <span className="text-[10px] font-mono tracking-widest text-gray-400 font-bold uppercase block">
                        {statsCityName.toUpperCase()} AT A GLANCE
                      </span>
                      
                      <div className="space-y-3">
                        <div className="flex items-start space-x-3 text-left">
                          <div className="p-1.5 rounded bg-emerald-50 border border-emerald-100 text-emerald-600 mt-0.5">
                            <CheckCircle className="h-4 w-4" />
                          </div>
                          <div>
                            <span className="font-display text-base font-bold text-gray-900 block leading-tight">
                              {resolvedStatsCount} of {totalStatsCount} Cases
                            </span>
                            <span className="text-[10px] font-sans text-gray-500">Successfully resolved in this city</span>
                          </div>
                        </div>
                      </div>
                    </div>

                  </div>

                  {/* COLUMN 2: Center Square Map Placeholder (lg:col-span-5) */}
                  <div id="map-container" className="lg:col-span-5 aspect-square lg:h-[580px] w-full">
                    <MapPlaceholder 
                      issues={mapIssues} 
                      selectedIssue={selectedIssue}
                      onSelectIssue={handleSelectIssue}
                      userLocation={userLocation}
                      actualGpsLocation={actualGpsLocation}
                      onUpdateLocation={setUserLocation}
                      onRequestLocation={handleRequestLocation}
                      gpsLoading={gpsLoading}
                      locationError={locationError}
                      onVisibleBoundsChange={setVisibleMapBounds}
                    />
                  </div>

                  {/* COLUMN 3: Recent Community Issues List & Bottom Emergency block (lg:col-span-4) */}
                  <div className="lg:col-span-4 flex flex-col space-y-5">
                    <RecentIssuesList 
                      issues={listIssues}
                      selectedIssue={selectedIssue}
                      onSelectIssue={handleSelectIssue}
                      onConfirmIssue={handleConfirmIssue}
                      onReportClick={() => handleSetView('report')}
                      userLocation={userLocation}
                      onRequestLocation={handleRequestLocation}
                      gpsLoading={gpsLoading}
                    />

                    {/* Elegant Vintage Emergency Card matching the mockup bottom right layout */}
                    <div className="bg-[#ebdcb9]/35 border border-brand-card-border rounded-2xl p-5 shadow-sm text-left relative overflow-hidden flex flex-col justify-between">
                      <div className="absolute top-0 right-0 h-16 w-16 bg-[#9e3926]/5 rounded-full blur-xl -z-10" />
                      
                      <div>
                        <span className="text-[9px] font-mono tracking-widest text-[#9e3926] font-bold uppercase block mb-1">
                          EMERGENCY & CRISIS DISPATCH
                        </span>
                        <h4 className="font-serif text-base font-bold text-brand-dark-slate mb-1">
                          Hazard & Infrastructure Hotlines
                        </h4>
                        <p className="text-[11px] text-gray-600 leading-relaxed font-sans mb-3.5 font-medium">
                          For downed high voltage powerlines, gas leaks, or water main failures requiring immediate dispatch.
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-4 bg-white/70 border border-[#d2c39e] rounded-xl p-3">
                        <div className="flex items-center space-x-2.5">
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#9e3926]/10 text-[#9e3926]">
                            <Phone className="h-5 w-5 text-[#9e3926]" />
                          </div>
                          <div>
                            <span className="text-[9px] font-mono font-bold text-[#9e3926] block leading-none">NATIONAL EMERGENCY</span>
                            <span className="text-base font-mono font-bold text-brand-dark-slate leading-none">112 / 108</span>
                          </div>
                        </div>
                        
                        <button
                          onClick={() => setShowEmergencyModal(true)}
                          className="px-3.5 py-1.5 bg-[#9e3926] hover:bg-[#b84b36] text-white font-mono text-[10px] font-bold uppercase tracking-wider rounded-lg shadow-sm transition-all cursor-pointer"
                        >
                          Call Dispatch
                        </button>
                      </div>
                      
                      {/* Quick references at bottom */}
                      <div className="grid grid-cols-3 gap-2 mt-3.5 pt-3.5 border-t border-[#ebdcb9]/60 text-center text-[10px] font-mono font-bold text-[#83765a]">
                        <div className="border-r border-[#ebdcb9]/50">POLICE: 100</div>
                        <div className="border-r border-[#ebdcb9]/50">FIRE: 101</div>
                        <div>WATER: 1916</div>
                      </div>
                    </div>
                  </div>

                </div>

                {/* Platform Integrity footer widget */}
                <div className="rounded-2xl border border-brand-card-border bg-white p-4.5 flex items-start space-x-3 text-left shadow-sm">
                  <Info className="h-5 w-5 text-brand-primary flex-shrink-0 mt-0.5" />
                  <div className="text-xs text-gray-500 leading-relaxed font-sans font-medium">
                    <span className="font-bold text-gray-800 block">Community Guidelines & Standards</span>
                    All reports filed on Wero are signed digital public records submitted for dispatch directly to municipal and regional authorities. Making false reports or uploading irrelevant media is subject to local municipal ordinances.
                  </div>
                </div>

              </div>
            )}

             {currentView === 'report' && (
              <IssueForm 
                onSubmit={handleFormSubmit} 
                onCancel={() => handleSetView('home')} 
                userLocation={userLocation}
                actualGpsLocation={actualGpsLocation}
                onUpdateLocation={setUserLocation}
                onRequestLocation={handleRequestLocation}
                gpsLoading={gpsLoading}
                locationError={locationError}
                setView={handleSetView}
              />
            )}

            {currentView === 'confirmation' && submittedIssue && (
              <ConfirmationScreen 
                complaintNumber={submittedIssue.id}
                category={submittedIssue.category}
                address={submittedIssue.address}
                pincode={submittedIssue.pincode}
                city={submittedIssue.city}
                state={submittedIssue.state}
                assignedAuthority={submittedIssue.assignedAuthority}
                onTrack={() => handleSetView('track')}
                onLodgeAnother={() => handleSetView('report')}
              />
            )}

            {currentView === 'track' && (
              <TrackIssues 
                issues={issues} 
                initialSearchId={trackSearchId} 
              />
            )}

            {currentView === 'noticeboard' && (
              <NoticeBoard 
                userLocation={userLocation}
                onRequestLocation={handleRequestLocation}
                gpsLoading={gpsLoading}
                locationError={locationError}
                notices={notices}
                onSetManualLocation={handleSetManualLocation}
              />
            )}

            {currentView === 'emergency' && (
              <EmergencyTab />
            )}

            {currentView === 'whatsapp' && (
              <WhatsAppSimulator 
                onIssueCreated={() => loadDataFromFirestore(false)}
                onTrackIssue={(issueId) => {
                  // Ensure that we find the newly created issue first in our list or reload if not found
                  loadDataFromFirestore(false).then(() => {
                    const found = issues.find(i => i.id === issueId);
                    if (found) {
                      setSelectedIssue(found);
                    }
                  });
                  setView('track');
                }}
              />
            )}

          </main>
        </>
      ) : (
        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <AuthorityPortal 
            issues={issues} 
            setIssues={setIssues} 
            refreshData={() => loadDataFromFirestore(false)} 
            notices={notices}
            setNotices={setNotices}
            initialComplaintId={initialComplaintId}
            setPortalType={setPortalType}
          />
        </main>
      )}

      {/* FLOATING EMERGENCY BUTTON ACCESSIBLE ON ALL SCREENS */}
      <div className="fixed bottom-20 md:bottom-6 right-6 z-50">
        <button
          onClick={() => setShowEmergencyModal(true)}
          className="group relative flex items-center space-x-2 px-5 py-3.5 bg-[#a32a2a] hover:bg-red-700 text-white font-sans text-xs font-bold uppercase tracking-wider rounded-full shadow-lg hover:shadow-2xl transition-all duration-300 hover:scale-105 cursor-pointer border-2 border-white"
        >
          {/* Pulsing Alarm indicator */}
          <span className="absolute -inset-1 rounded-full bg-red-600/30 blur-sm animate-ping group-hover:bg-red-600/40 -z-10" />
          
          <Phone className="h-4.5 w-4.5 text-white animate-bounce" />
          <span>EMERGENCY DISPATCH</span>
        </button>
      </div>

      {/* EMERGENCY DISPATCH MODAL OVERLAY */}
      {showEmergencyModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-white rounded-2xl border border-gray-200 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95">
            {/* Modal Header */}
            <div className="bg-[#a32a2a] p-5 text-white flex items-center justify-between text-left">
              <div className="flex items-center space-x-2.5">
                <ShieldAlert className="h-5.5 w-5.5 animate-pulse text-amber-300" />
                <div>
                  <h3 className="font-display text-lg font-bold">EMERGENCY DISPATCH SYSTEM</h3>
                  <p className="text-xs text-red-100 font-sans mt-0.5">Critical Municipal Helplines & Hazards</p>
                </div>
              </div>
              <button 
                onClick={() => setShowEmergencyModal(false)}
                className="p-1 rounded-full hover:bg-white/10 text-white transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-5 text-left max-h-[80vh] overflow-y-auto">
              <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-start space-x-3">
                <Info className="h-5 w-5 text-amber-700 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-amber-800 leading-relaxed font-sans">
                  Use these emergency contacts to report severe hazardous situations requiring immediate municipal dispatch (e.g. fallen powerlines, bursting mains, sinkholes, heavy flooding).
                </p>
              </div>

              {/* Helplines List */}
              <div className="space-y-3">
                <span className="text-[10px] font-mono tracking-widest text-gray-400 font-bold uppercase block">
                  ACTIVE DISPATCH HELPLINES
                </span>
                
                <div className="divide-y divide-gray-100 border border-gray-200/80 rounded-xl bg-gray-50/50 p-4 space-y-3">
                  {EMERGENCY_CONTACTS.map((contact, idx) => (
                    <div key={idx} className="pt-3 first:pt-0 flex items-center justify-between gap-3">
                      <div>
                        <h4 className="font-sans font-bold text-gray-950 text-sm leading-tight">{contact.name}</h4>
                        <span className="text-[10px] font-mono text-red-600 font-bold uppercase block mt-0.5">{contact.type}</span>
                      </div>
                      <a
                        href={`tel:${contact.phone}`}
                        className="px-3.5 py-1.5 bg-[#a32a2a] hover:bg-red-700 text-white font-mono text-xs font-bold rounded-lg transition-colors flex items-center space-x-1 shadow-xs cursor-pointer"
                      >
                        <Phone className="h-3 w-3" />
                        <span>{contact.phone}</span>
                      </a>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick warning tips */}
              <div className="space-y-2">
                <span className="text-[10px] font-mono tracking-widest text-gray-400 font-bold uppercase block">
                  SAFE RECOURSE PROTOCOLS
                </span>
                <ul className="space-y-1.5 text-xs text-gray-600 font-sans list-disc list-inside">
                  <li>Keep safe distance of 10+ meters from live high voltage cables</li>
                  <li>Do not block drain lines yourself during peak cloudburst storms</li>
                  <li>For medical emergencies, dial state dispatch directly at <strong className="text-gray-900">108</strong></li>
                </ul>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="bg-gray-50 px-6 py-4 border-t border-gray-100 flex justify-between items-center">
              <button
                onClick={() => {
                  setShowEmergencyModal(false);
                  setView('emergency');
                }}
                className="text-xs font-sans font-bold text-[#a32a2a] hover:underline cursor-pointer"
              >
                View full emergency tab &rarr;
              </button>
              <button
                onClick={() => setShowEmergencyModal(false)}
                className="px-4 py-2 bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 text-xs font-bold rounded-lg shadow-xs transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Wero AI Chat Assistant */}
      <WeroAssistant issues={issues} />
    </div>
    </APIProvider>
  );
}
