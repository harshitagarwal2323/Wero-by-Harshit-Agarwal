import React, { useState, useEffect, useRef } from 'react';
import { Map, AdvancedMarker, Pin, InfoWindow, useMap } from '@vis.gl/react-google-maps';
import { CivicIssue, UserLocation } from '../types';
import { MapPin, Info, Crosshair, ZoomIn, ZoomOut, Compass, Loader2, Navigation, AlertCircle } from 'lucide-react';

interface MapPlaceholderProps {
  issues: CivicIssue[];
  selectedIssue: CivicIssue | null;
  onSelectIssue: (issue: CivicIssue | null) => void;
  userLocation: UserLocation | null;
  actualGpsLocation: UserLocation | null;
  onUpdateLocation: (location: UserLocation) => void;
  onRequestLocation: (manualCity?: string) => void;
  gpsLoading: boolean;
  locationError: string | null;
  onVisibleBoundsChange?: (bounds: { north: number; south: number; east: number; west: number } | null) => void;
  isSelectingManually?: boolean;
  onSetSelectingManually?: (val: boolean) => void;
}

// 1. Retrieve the Google Maps API Key securely
const API_KEY =
  process.env.GOOGLE_MAPS_PLATFORM_KEY ||
  (import.meta as any).env?.VITE_GOOGLE_MAPS_PLATFORM_KEY ||
  (globalThis as any).GOOGLE_MAPS_PLATFORM_KEY ||
  '';

const hasValidKey = Boolean(API_KEY) && API_KEY.trim() !== '' && API_KEY !== 'YOUR_API_KEY';

// 2. Beautiful Wero Grayscale & Soft Blue-Gray Water Map Style
// This aligns perfectly with the clean, modern public infrastructure design aesthetic.
const weroMapStyle = [
  {
    elementType: 'geometry',
    stylers: [{ color: '#fbfbf9' }] // Warm off-white neutral
  },
  {
    elementType: 'labels.icon',
    stylers: [{ visibility: 'off' }] // Remove POI icons to avoid visual clutter
  },
  {
    elementType: 'labels.text.fill',
    stylers: [{ color: '#4a5568' }] // Slate grey labels
  },
  {
    elementType: 'labels.text.stroke',
    stylers: [{ color: '#ffffff' }] // White mask behind labels for legibility
  },
  {
    featureType: 'administrative',
    elementType: 'geometry',
    stylers: [{ color: '#e2e8f0' }]
  },
  {
    featureType: 'landscape.man_made',
    elementType: 'geometry',
    stylers: [{ color: '#f7f6f0' }] // Soft warm grey for urban landmass
  },
  {
    featureType: 'landscape.natural',
    elementType: 'geometry',
    stylers: [{ color: '#f1f0e8' }]
  },
  {
    featureType: 'poi',
    elementType: 'geometry',
    stylers: [{ color: '#f3f2eb' }]
  },
  {
    featureType: 'road',
    elementType: 'geometry',
    stylers: [{ color: '#ffffff' }] // Pure white streets for high contrast
  },
  {
    featureType: 'road',
    elementType: 'geometry.stroke',
    stylers: [{ color: '#e2e8f0' }] // Crisp street outlines
  },
  {
    featureType: 'road.highway',
    elementType: 'geometry',
    stylers: [{ color: '#e2e8f0' }]
  },
  {
    featureType: 'water',
    elementType: 'geometry',
    stylers: [{ color: '#cbdde6' }] // Civilized grey-blue water bodies
  },
  {
    featureType: 'water',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#718096' }]
  }
];

function getDistanceInKm(lat1: number, lng1: number, lat2: number, lng2: number) {
  const R = 6371; // Radius of the earth in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const d = R * c; // Distance in km
  return d;
}

// 3. INTERNAL CONTROLLER COMPONENT USING raw Google Map Object
// This implements buttery smooth camera pans & updates without triggering constant React re-renders!
function MapController({ 
  center, 
  zoom 
}: { 
  center: { lat: number; lng: number }; 
  zoom: number 
}) {
  const map = useMap();

  useEffect(() => {
    if (!map) return;
    
    // Only pan if current center is significantly different (avoids fighting dragging / animations)
    const currentCenter = map.getCenter();
    if (currentCenter) {
      const latDiff = Math.abs(currentCenter.lat() - center.lat);
      const lngDiff = Math.abs(currentCenter.lng() - center.lng);
      if (latDiff > 0.0001 || lngDiff > 0.0001) {
        map.panTo(center);
      }
    } else {
      map.panTo(center);
    }
  }, [map, center.lat, center.lng]);

  useEffect(() => {
    if (!map) return;
    
    // Only set zoom programmatically if the difference is substantial (prevents zoom feedback loop fighting)
    const currentZoom = map.getZoom();
    if (typeof currentZoom === 'number') {
      if (Math.abs(currentZoom - zoom) > 0.1) {
        map.setZoom(zoom);
      }
    } else {
      map.setZoom(zoom);
    }
  }, [map, zoom]);

  return null;
}

const getCategoryAbbreviation = (category: string) => {
  const cat = category.toLowerCase();
  if (cat.includes('pothole') || cat.includes('road')) return 'R';
  if (cat.includes('water') || cat.includes('leak') || cat.includes('sewage')) return 'W';
  if (cat.includes('garbage') || cat.includes('waste') || cat.includes('sanitation')) return 'G';
  if (cat.includes('light') || cat.includes('electric') || cat.includes('streetlight')) return 'E';
  if (cat.includes('emergency') || cat.includes('hazard')) return 'H';
  return category.charAt(0).toUpperCase();
};

export default function MapPlaceholder({
  issues,
  selectedIssue,
  onSelectIssue,
  userLocation,
  actualGpsLocation,
  onUpdateLocation,
  onRequestLocation,
  gpsLoading,
  locationError,
  onVisibleBoundsChange,
  isSelectingManually = false,
  onSetSelectingManually
}: MapPlaceholderProps) {
  
  // Internal camera zoom level (only updated programmatically or via manual control)
  const [mapZoom, setMapZoom] = useState<number>(14);
  const [openInfoWindowId, setOpenInfoWindowId] = useState<string | null>(null);
  
  // Store a reference to the active map instance to query current zoom securely in buttons
  const mapRef = useRef<google.maps.Map | null>(null);

  // Auto-open info window when an issue is selected externally (e.g. from the recent issues list)
  useEffect(() => {
    if (selectedIssue) {
      setOpenInfoWindowId(selectedIssue.id);
      setMapZoom(16); // Focus closer when clicking a specific issue
    }
  }, [selectedIssue]);

  const getStatusColor = (status: CivicIssue['status']) => {
    switch (status) {
      case 'reported': return '#475569'; // Slate
      case 'forwarded': return '#2563eb'; // Blue
      case 'in-progress': return '#d97706'; // Amber
      case 'resolved': return '#059669'; // Green
      case 'reopened': return '#dc2626'; // Red
      default: return '#475569';
    }
  };

  const getStatusText = (status: CivicIssue['status']) => {
    switch (status) {
      case 'reported': return 'Reported';
      case 'forwarded': return 'Forwarded';
      case 'in-progress': return 'In Progress';
      case 'resolved': return 'Resolved';
      case 'reopened': return 'Reopened';
      default: return status;
    }
  };

  // Safe manual point geolocator to keep coordinates completely accurate on manual click
  const localReverseGeocode = (lat: number, lng: number, currentCity: string) => {
    const distJaipur = Math.sqrt(Math.pow(lat - 26.9124, 2) + Math.pow(lng - 75.7873, 2));
    const distMetropolis = Math.sqrt(Math.pow(lat - 19.0760, 2) + Math.pow(lng - 72.8777, 2));
    const distDelhi = Math.sqrt(Math.pow(lat - 28.6139, 2) + Math.pow(lng - 77.2090, 2));
    const distBengaluru = Math.sqrt(Math.pow(lat - 12.9716, 2) + Math.pow(lng - 77.5946, 2));

    const minDist = Math.min(distJaipur, distMetropolis, distDelhi, distBengaluru);
    
    let city = currentCity;
    let state = 'Maharashtra';
    let pincode = '400001';

    if (minDist === distJaipur) {
      city = 'Jaipur';
      state = 'Rajasthan';
      pincode = '302001';
    } else if (minDist === distDelhi) {
      city = 'Delhi';
      state = 'Delhi NCR';
      pincode = '110001';
    } else if (minDist === distBengaluru) {
      city = 'Bengaluru';
      state = 'Karnataka';
      pincode = '560001';
    } else {
      city = 'Metropolis';
      state = 'Maharashtra';
      pincode = '400001';
    }

    return {
      lat,
      lng,
      city,
      state,
      pincode,
      address: `Custom Spot in ${city} (Lat: ${lat.toFixed(5)}, Lng: ${lng.toFixed(5)})`,
      isManual: true
    };
  };

  // Handle clicking on map to deselect selected issues
  const handleGoogleMapClick = () => {
    onSelectIssue(null);
    setOpenInfoWindowId(null);
  };

  // Programmatic custom zoom buttons (keeps user experience lag-free)
  const zoomIn = () => {
    if (mapRef.current) {
      const currentZoom = mapRef.current.getZoom();
      if (typeof currentZoom === 'number') {
        setMapZoom(Math.min(currentZoom + 1, 20));
      } else {
        setMapZoom(prev => Math.min(prev + 1, 20));
      }
    } else {
      setMapZoom(prev => Math.min(prev + 1, 20));
    }
  };

  const zoomOut = () => {
    if (mapRef.current) {
      const currentZoom = mapRef.current.getZoom();
      if (typeof currentZoom === 'number') {
        setMapZoom(Math.max(currentZoom - 1, 2));
      } else {
        setMapZoom(prev => Math.max(prev - 1, 2));
      }
    } else {
      setMapZoom(prev => Math.max(prev - 1, 2));
    }
  };

  // Recenter map back to the active user position
  const handleRecenter = () => {
    setMapZoom(14);
    onSelectIssue(null);
    if (actualGpsLocation) {
      onUpdateLocation(actualGpsLocation);
    }
  };

  // 1. RENDER KEY INSTRUCTIONS IF GOOGLE MAPS API KEY IS ABSENT
  if (!hasValidKey) {
    return (
      <div className="relative overflow-hidden rounded-2xl border border-brand-card-border bg-[#e5dab4]/20 shadow-md h-full flex flex-col items-center justify-center p-6 text-center min-h-[420px]">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#e3d9b8_1px,transparent_1px),linear-gradient(to_bottom,#e3d9b8_1px,transparent_1px)] bg-[size:24px_24px] opacity-35 -z-10" />
        
        <div className="max-w-md bg-white border border-[#d2c3a0] rounded-2xl p-6 shadow-xl space-y-4 text-center">
          <div className="mx-auto h-12 w-12 rounded-full bg-brand-primary/10 text-brand-primary flex items-center justify-center">
            <Compass className="h-6 w-6 text-brand-primary animate-spin-slow" />
          </div>
          
          <div className="space-y-1">
            <h3 className="font-serif text-base font-bold text-brand-dark-slate">Google Maps Service Required</h3>
            <p className="text-xs text-gray-500 leading-relaxed font-sans">
              To unlock full dynamic street maps, real street searches, and direct live community reporting coordinates, Wero requires a valid Google Maps API Key.
            </p>
          </div>

          <div className="space-y-2 pt-1 text-left text-[11px] text-gray-600 bg-gray-50 border border-gray-150 p-3.5 rounded-xl font-sans">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-gray-400 block mb-1">
              🔑 Quick Integration Guide:
            </span>
            <p className="leading-snug">
              1. <a href="https://console.cloud.google.com/google/maps-apis/start?utm_campaign=gmp-code-assist-ais" target="_blank" rel="noopener noreferrer" className="text-brand-primary font-bold hover:underline">Get an API Key</a> from the Google Cloud Console.
            </p>
            <p className="leading-snug">
              2. Open <strong>Settings</strong> (⚙️ gear icon, top-right) → <strong>Secrets</strong>.
            </p>
            <p className="leading-snug">
              3. Create a secret named <code className="font-mono bg-white px-1 py-0.5 rounded border border-gray-200 text-gray-800 font-bold">GOOGLE_MAPS_PLATFORM_KEY</code> and paste your key.
            </p>
            <p className="leading-snug text-brand-primary font-semibold mt-1">
              ✓ The system auto-compiles immediately. No manual reload needed.
            </p>
          </div>

          <div className="space-y-2.5 pt-1">
            <button
              onClick={() => onRequestLocation()}
              disabled={gpsLoading}
              className="w-full flex items-center justify-center space-x-2 py-2 bg-brand-primary hover:bg-[#202e35] text-white font-sans font-bold rounded-lg shadow-xs transition-all cursor-pointer text-xs"
            >
              {gpsLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Configuring Location...</span>
                </>
              ) : (
                <>
                  <Navigation className="h-3.5 w-3.5" />
                  <span>Verify Current Location</span>
                </>
              )}
            </button>

            {locationError && (
              <p className="text-[10px] text-red-600 bg-red-50 p-2 rounded border border-red-100 font-mono text-left">
                ⚠ {locationError}
              </p>
            )}


          </div>
        </div>
      </div>
    );
  }

  // 1.5. IF USER LOCATION IS NOT SET OR IS MANUAL, RENDER GPS REQUIRED SPLASH
  if (!userLocation || userLocation.isManual) {
    return (
      <div className="relative overflow-hidden rounded-2xl border border-brand-card-border bg-[#ebdcb9]/10 shadow-xs h-full flex flex-col items-center justify-center p-6 text-center min-h-[400px]">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#e5dab4_1px,transparent_1px),linear-gradient(to_bottom,#e5dab4_1px,transparent_1px)] bg-[size:24px_24px] opacity-20 -z-10" />
        
        <div className="max-w-md bg-white border border-[#ebdcb9] rounded-2xl p-6 shadow-md space-y-5 text-center">
          <div className="mx-auto h-12 w-12 rounded-full bg-brand-primary/10 text-brand-primary flex items-center justify-center">
            <Compass className="h-6 w-6 text-brand-primary animate-pulse" />
          </div>
          
          <div className="space-y-2">
            <h3 className="font-serif text-base font-bold text-brand-dark-slate">GPS Location Required for Map</h3>
            <p className="text-xs text-gray-500 leading-relaxed font-sans">
              To view the interactive community map and see active issues and hazard zones around you, please allow GPS location access.
            </p>
          </div>

          <div className="flex flex-col space-y-2.5 pt-1">
            {/* Allow GPS button */}
            <button
              onClick={() => onRequestLocation()}
              disabled={gpsLoading}
              className="w-full flex items-center justify-center space-x-2 py-2.5 bg-brand-primary hover:bg-[#202e35] text-white font-sans font-bold rounded-lg shadow-xs transition-all cursor-pointer text-xs"
            >
              {gpsLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Accessing GPS...</span>
                </>
              ) : (
                <>
                  <Navigation className="h-3.5 w-3.5 rotate-45" />
                  <span>Allow GPS Location</span>
                </>
              )}
            </button>
          </div>

          {locationError && (
            <p className="text-[10px] text-red-600 bg-red-50 p-2 rounded-lg border border-red-100 font-mono text-left leading-normal">
              ⚠ {locationError}
            </p>
          )}
        </div>
      </div>
    );
  }

  // 2. ACTIVE LIVE GOOGLE MAP (Buttery smooth & custom styled)
  const mapCenter = selectedIssue && selectedIssue.lat && selectedIssue.lng
    ? { lat: selectedIssue.lat, lng: selectedIssue.lng }
    : (userLocation ? { lat: userLocation.lat, lng: userLocation.lng } : { lat: 19.0760, lng: 72.8777 });

  const regionLabel = userLocation 
    ? `${userLocation.city.toUpperCase()}` 
    : 'METROPOLIS';

  return (
    <div className="relative overflow-hidden rounded-2xl border border-brand-card-border bg-gray-100 shadow-md h-full flex flex-col select-none">
      
      {/* Dynamic Header Overlays */}
      <div className="absolute top-3 left-3 z-10 flex flex-col space-y-2">
        {/* Recenter & Status Indicator */}
        <div className="flex items-center space-x-1.5 rounded-lg border border-brand-card-border bg-white/95 p-1.5 shadow-sm">
          <button 
            onClick={handleRecenter}
            className="p-1 hover:bg-gray-50 rounded text-brand-primary transition-colors flex items-center space-x-1 text-xs font-mono font-bold cursor-pointer" 
            title="Recenter Map"
          >
            <Crosshair className="h-4 w-4 text-brand-primary" />
            <span className="hidden sm:inline">RECENTER</span>
          </button>
        </div>

        {/* Custom Zoom Overlay (Smooth programmatic controls) */}
        <div className="flex flex-col rounded-lg border border-brand-card-border bg-white/95 shadow-sm overflow-hidden w-fit">
          <button 
            onClick={zoomIn} 
            className="p-2 hover:bg-gray-50 border-b border-gray-150 text-gray-700 font-bold text-xs hover:text-brand-primary transition-colors cursor-pointer flex items-center justify-center w-8 h-8"
            title="Zoom In"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          <button 
            onClick={zoomOut} 
            className="p-2 hover:bg-gray-50 text-gray-700 font-bold text-xs hover:text-brand-primary transition-colors cursor-pointer flex items-center justify-center w-8 h-8"
            title="Zoom Out"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Top Right: Location Label */}
      <div className="absolute top-3 right-3 z-10 rounded-lg border border-brand-card-border bg-white/95 px-2.5 py-1.5 shadow-sm text-[10px] font-mono font-extrabold text-brand-dark-slate flex items-center space-x-1">
        <span className="h-2 w-2 rounded-full bg-brand-primary animate-pulse" />
        <span>{regionLabel}</span>
      </div>

      {/* Actual Live Uncontrolled Google Map */}
      <div className="flex-1 w-full h-full relative">
        <Map
            defaultCenter={mapCenter}
            defaultZoom={mapZoom}
            mapId="WERO_CIVIC_MAP_ID"
            style={{ width: '100%', height: '100%' }}
            onClick={handleGoogleMapClick}
            gestureHandling="greedy"
            onCameraChanged={(ev) => {
              const mapObj = ev.map;
              if (mapObj) {
                mapRef.current = mapObj;
                const bounds = mapObj.getBounds();
                if (bounds) {
                  const ne = bounds.getNorthEast();
                  const sw = bounds.getSouthWest();
                  const diag = getDistanceInKm(ne.lat(), ne.lng(), sw.lat(), sw.lng());
                  
                  // 15 KM maximum diagonal zoom-out restriction
                  if (diag > 15) {
                    const currentZoom = mapObj.getZoom() || 12.2;
                    mapObj.setZoom(currentZoom + 0.2);
                  } else if (onVisibleBoundsChange) {
                    onVisibleBoundsChange({
                      north: ne.lat(),
                      south: sw.lat(),
                      east: ne.lng(),
                      west: sw.lng()
                    });
                  }
                }
              }
            }}
            options={{
              disableDefaultUI: true, // Hides all default Google satellite, terrain & navigation chrome controls
              mapTypeControl: false, // STOPS user from switching to satellite / terrain
              streetViewControl: false,
              fullscreenControl: false,
              mapTypeId: 'roadmap', // Forces standard clean vector roadmap simple view
              minZoom: 12 // Keeps it restricted to community map scale
            }}
          >
            {/* Smooth Camera Animator */}
            <MapController center={mapCenter} zoom={mapZoom} />

            {/* 1. SINGLE HIGH-PROFILE "YOU ARE HERE" PINPOINT SPOT */}
            {userLocation && (
              <AdvancedMarker 
                position={{ lat: userLocation.lat, lng: userLocation.lng }} 
                title="You Are Here"
              >
                <div className="relative flex flex-col items-center justify-center -translate-y-6">
                  {/* Outer breathing blue halo aura */}
                  <span className="absolute bottom-0 h-4 w-9 rounded-full bg-blue-600/20 blur-xs animate-ping" />
                  <span className="absolute bottom-0 h-2.5 w-6 rounded-full bg-blue-600/30 blur-2xs animate-pulse" />
                  
                  {/* High quality, sharp, and highly trustworthy Map Pin pointing directly at the exact pixel spot */}
                  <div className="relative flex items-center justify-center h-10 w-10 bg-white rounded-full border-3 border-blue-600 shadow-xl z-20 animate-bounce">
                    <MapPin className="h-6 w-6 text-blue-600 fill-blue-100" />
                  </div>
                  
                  {/* Floating label badge */}
                  <div className="absolute -top-7 bg-blue-600 text-white text-[9px] font-mono font-black px-2.5 py-0.5 rounded-md shadow-md border border-white/20 uppercase tracking-widest whitespace-nowrap z-35 select-none font-bold">
                    👤 YOU ARE HERE
                  </div>
                </div>
              </AdvancedMarker>
            )}

            {/* Active Civic Complaints Pins */}
            {issues.map((issue) => {
              if (!issue.lat || !issue.lng) return null;
              
              const statusBg = getStatusColor(issue.status);
              const isSelected = selectedIssue?.id === issue.id;

              return (
                <React.Fragment key={issue.id}>
                  <AdvancedMarker
                    position={{ lat: issue.lat, lng: issue.lng }}
                    onClick={() => {
                      if (selectedIssue?.id === issue.id) {
                        onSelectIssue(null);
                        setOpenInfoWindowId(null);
                      } else {
                        onSelectIssue(issue);
                        setOpenInfoWindowId(issue.id);
                      }
                    }}
                  >
                    <div className={`relative flex items-center justify-center -translate-y-1/2 cursor-pointer transition-all duration-300 hover:scale-115 ${isSelected ? 'scale-125 z-30' : 'scale-100 z-10'}`}>
                      {/* High-impact pulsing glow for all active complaint pins to distinguish them from standard POIs */}
                      <span className="absolute inline-flex h-12 w-12 rounded-full animate-pulse scale-105" style={{ backgroundColor: `${statusBg}22` }} />
                      
                      {isSelected ? (
                        <>
                          <span className="absolute inline-flex h-16 w-16 rounded-full animate-ping opacity-40" style={{ backgroundColor: statusBg }} />
                          <span className="absolute inline-flex h-11 w-11 rounded-full animate-pulse opacity-60" style={{ backgroundColor: statusBg }} />
                        </>
                      ) : (
                        <span className="absolute inline-flex h-9 w-9 rounded-full opacity-25 blur-xs group-hover:opacity-45 animate-pulse" style={{ backgroundColor: statusBg }} />
                      )}

                      {/* Double-bordered highly visible high-contrast badge map pin */}
                      <div 
                        className={`relative flex items-center justify-center h-10 w-10 bg-white rounded-full shadow-2xl border-3 transition-transform ${isSelected ? 'scale-110' : ''}`}
                        style={{ borderColor: statusBg, boxShadow: `0 8px 16px -2px ${statusBg}66, 0 4px 6px -2px rgba(0,0,0,0.15)` }}
                      >
                        {/* Core solid circle featuring the bold category short abbreviation */}
                        <div 
                          className="h-7 w-7 rounded-full flex items-center justify-center text-white font-mono font-black border border-white/40"
                          style={{ backgroundColor: statusBg }}
                        >
                          <span className="text-[11px] font-mono font-black tracking-tighter">
                            {getCategoryAbbreviation(issue.category)}
                          </span>
                        </div>
                        {/* Sharp map-pin bottom pointer with high contrast outline */}
                        <div 
                          className="absolute bottom-[-7px] left-1/2 -translate-x-1/2 w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[7px] filter drop-shadow-[0_2px_1px_rgba(0,0,0,0.15)]"
                          style={{ borderTopColor: statusBg }}
                        />
                      </div>

                      {/* Floating text bubble pointing above the active spot when clicked */}
                      {isSelected && (
                        <div 
                          className="absolute bottom-11 bg-brand-primary text-white text-[8px] font-mono font-black px-2 py-0.5 rounded shadow-lg border uppercase tracking-wider whitespace-nowrap z-40 flex items-center gap-1 animate-bounce"
                          style={{ borderColor: statusBg }}
                        >
                          <span className="h-1 w-1 rounded-full bg-white animate-ping" />
                          <span>{issue.category.split('/')[0]}</span>
                        </div>
                      )}
                    </div>
                  </AdvancedMarker>

                  {/* High Quality Popup Info Window on click */}
                  {openInfoWindowId === issue.id && (
                    <InfoWindow
                      position={{ lat: issue.lat, lng: issue.lng }}
                      onCloseClick={() => {
                        setOpenInfoWindowId(null);
                        onSelectIssue(null);
                      }}
                    >
                      <div className="p-3 max-w-[250px] text-left font-sans space-y-2">
                        <div className="flex items-center justify-between gap-2 border-b border-gray-100 pb-1.5">
                          <span className="text-[9px] font-mono font-extrabold uppercase px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">
                            {issue.category.split('/')[0]}
                          </span>
                          <span className="text-[8px] text-gray-400 font-mono font-bold">
                            #{issue.id.slice(-4)}
                          </span>
                        </div>

                        <div>
                          <h4 className="text-xs font-bold text-gray-900 leading-snug">
                            {issue.title}
                          </h4>
                          <p className="text-[10px] text-gray-500 leading-relaxed mt-1 line-clamp-2">
                            {issue.description}
                          </p>
                        </div>

                        <div className="pt-1.5 flex items-center justify-between text-[10px] font-mono">
                          <div className="flex items-center space-x-1">
                            <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: statusBg }} />
                            <span className="font-extrabold text-gray-600 uppercase">
                              {getStatusText(issue.status)}
                            </span>
                          </div>
                          <span className="text-brand-primary font-bold">
                            ★ {issue.confirmedCount} UPVOTES
                          </span>
                        </div>
                      </div>
                    </InfoWindow>
                  )}
                </React.Fragment>
              );
            })}
          </Map>
      </div>

      {/* Active Secure Sector Readout Bar */}
      {userLocation && (
        <div className="border-t border-brand-card-border bg-white p-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs font-sans text-gray-600 text-left z-10">
          <div className="flex items-center space-x-2.5 min-w-0">
            <div className="p-1.5 rounded-lg bg-brand-primary/10 text-brand-primary flex-shrink-0">
              <MapPin className="h-4 w-4 text-brand-primary" />
            </div>
            <div className="min-w-0 leading-tight">
              <span className="text-[8px] font-mono font-extrabold uppercase tracking-widest text-brand-primary block">ACTIVE SECURE SECTOR</span>
              <span className="text-xs font-bold text-gray-800 block truncate mt-0.5">{userLocation.city} — {userLocation.address}</span>
            </div>
          </div>
          

        </div>
      )}
    </div>
  );
}
