import React, { useState, useRef, useEffect } from 'react';
import { ReportFormData, CivicCategory, UserLocation } from '../types';
import { INITIAL_ISSUES } from '../data';
import { 
  Camera, 
  Upload, 
  MapPin, 
  HelpCircle, 
  Loader2, 
  AlertTriangle, 
  Trash2,
  CheckCircle2,
  FileImage,
  Sparkles,
  Mic,
  MicOff,
  Compass,
  Search,
  X,
  Crosshair,
  ZoomIn,
  ZoomOut,
  Check,
  Globe
} from 'lucide-react';
import { useSpeechToText } from '../hooks/useSpeechToText';
import { Map, AdvancedMarker, Pin, useMap } from '@vis.gl/react-google-maps';

interface IssueFormProps {
  onSubmit: (formData: Omit<ReportFormData, 'photo' | 'category'> & { category: CivicCategory; photoName: string | null }) => void;
  onCancel: () => void;
  userLocation: UserLocation | null;
  actualGpsLocation?: UserLocation | null;
  onUpdateLocation?: (location: UserLocation) => void;
  onRequestLocation: (manualCity?: string) => void;
  gpsLoading: boolean;
  locationError: string | null;
  onSetSelectingManually?: (val: boolean) => void;
  setView?: (view: string) => void;
}

// 1. Retrieve the Google Maps API Key securely
const API_KEY =
  process.env.GOOGLE_MAPS_PLATFORM_KEY ||
  (import.meta as any).env?.VITE_GOOGLE_MAPS_PLATFORM_KEY ||
  (globalThis as any).GOOGLE_MAPS_PLATFORM_KEY ||
  '';

const hasValidKey = Boolean(API_KEY) && API_KEY.trim() !== '' && API_KEY !== 'YOUR_API_KEY';

// 2. Beautiful Wero Grayscale & Soft Blue-Gray Water Map Style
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

function ModalMapController({ center, zoom }: { center: { lat: number; lng: number }; zoom: number }) {
  const map = useMap();
  useEffect(() => {
    if (map && center) {
      map.panTo(center);
    }
  }, [map, center.lat, center.lng]);

  useEffect(() => {
    if (map) {
      map.setZoom(zoom);
    }
  }, [map, zoom]);

  return null;
}

// Quick sample image presets for testing inside the simulator
const DEMO_PHOTOS = [
  {
    name: 'pothole_demo.jpg',
    label: 'Demo Pothole',
    category: 'Pothole/Road',
    url: 'https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&w=600&q=80',
    address: 'Near Sindhi Camp, MI Road',
    pincode: '302001'
  },
  {
    name: 'streetlight_demo.jpg',
    label: 'Demo Dark Street',
    category: 'Streetlight',
    url: 'https://images.unsplash.com/photo-1509024644558-2f56ce76c490?auto=format&fit=crop&w=600&q=80',
    address: 'Lane 4, Civil Lines',
    pincode: '302006'
  },
  {
    name: 'water_leak_demo.jpg',
    label: 'Demo Water Burst',
    category: 'Water',
    url: 'https://images.unsplash.com/photo-1542013936693-8848e574047a?auto=format&fit=crop&w=600&q=80',
    address: 'Outside Central Bus Stand Entrance',
    pincode: '302001'
  }
];

export default function IssueForm({ 
  onSubmit, 
  onCancel,
  userLocation,
  actualGpsLocation,
  onUpdateLocation,
  onRequestLocation,
  gpsLoading,
  locationError,
  onSetSelectingManually,
  setView
}: IssueFormProps) {
  const [reportLocation, setReportLocation] = useState<UserLocation | null>(null);
  const [address, setAddress] = useState('');
  const [pincode, setPincode] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [category, setCategory] = useState<CivicCategory | ''>('');
  const [description, setDescription] = useState('');

  // Map Selection Modal States
  const [showMapModal, setShowMapModal] = useState(false);
  const [modalCoords, setModalCoords] = useState<{ lat: number; lng: number }>({ lat: 19.0760, lng: 72.8777 });
  const [modalZoom, setModalZoom] = useState(14);
  const [modalAddress, setModalAddress] = useState('');
  const [modalCity, setModalCity] = useState('');
  const [modalState, setModalState] = useState('');
  const [modalPincode, setModalPincode] = useState('');

  // High performance refs to track true, live coordinates without triggering React re-renders on every camera frame
  const activeCoordsRef = useRef<{ lat: number; lng: number }>({ lat: 19.0760, lng: 72.8777 });
  const mapCameraTimeoutRef = useRef<number | null>(null);

  // Simulated Map Dragging states
  const [isDraggingSimMap, setIsDraggingSimMap] = useState(false);
  const [simDragStart, setSimDragStart] = useState({ x: 0, y: 0 });
  const [simMapCenterOffset, setSimMapCenterOffset] = useState({ x: 0, y: 0 });
  
  // High performance refs to bypass React rendering during active dragging
  const simMapContainerRef = useRef<HTMLDivElement>(null);
  const simMapOffsetRef = useRef({ x: 0, y: 0 });

  // Sync ref and DOM style when state updates (e.g. initial loads, fast travel teleportation)
  React.useEffect(() => {
    simMapOffsetRef.current = simMapCenterOffset;
    if (simMapContainerRef.current) {
      simMapContainerRef.current.style.transform = `translate(${simMapCenterOffset.x}px, ${simMapCenterOffset.y}px)`;
    }
  }, [simMapCenterOffset]);

  // Sync modal states on open
  React.useEffect(() => {
    if (showMapModal) {
      if (reportLocation) {
        setModalCoords({ lat: reportLocation.lat, lng: reportLocation.lng });
        activeCoordsRef.current = { lat: reportLocation.lat, lng: reportLocation.lng };
        setModalAddress(reportLocation.address || '');
        setModalCity(reportLocation.city || 'Metropolis');
        setModalState(reportLocation.state || 'Maharashtra');
        setModalPincode(reportLocation.pincode || '400001');
      } else if (actualGpsLocation) {
        setModalCoords({ lat: actualGpsLocation.lat, lng: actualGpsLocation.lng });
        activeCoordsRef.current = { lat: actualGpsLocation.lat, lng: actualGpsLocation.lng };
        setModalAddress(actualGpsLocation.address || '');
        setModalCity(actualGpsLocation.city || 'Metropolis');
        setModalState(actualGpsLocation.state || 'Maharashtra');
        setModalPincode(actualGpsLocation.pincode || '400001');
      } else {
        setModalCoords({ lat: 19.0760, lng: 72.8777 });
        activeCoordsRef.current = { lat: 19.0760, lng: 72.8777 };
        setModalAddress('Sector 4, Main Boulevard Avenue, Metropolis');
        setModalCity('Metropolis');
        setModalState('Maharashtra');
        setModalPincode('400001');
      }
    }
  }, [showMapModal, reportLocation, actualGpsLocation]);

  // Auto-fill from actualGpsLocation ONLY on initial load or change, NEVER from homepage browsing city
  React.useEffect(() => {
    if (actualGpsLocation) {
      setReportLocation(actualGpsLocation);
      setAddress(actualGpsLocation.address || '');
      setPincode(actualGpsLocation.pincode || '');
      setCity(actualGpsLocation.city || 'Metropolis');
      setState(actualGpsLocation.state || 'Maharashtra');
      setGpsLocked(true);
    }
  }, [actualGpsLocation]);

  // Debounced reverse geocoding when modal map coordinates change (delivery-app panning behavior)
  React.useEffect(() => {
    if (!showMapModal) return;
    
    const delayDebounceFn = setTimeout(() => {
      // 1. Instantly resolve locally with our fast-lookup rule
      try {
        const geo = reverseGeocode(modalCoords.lat, modalCoords.lng);
        
        // Also look for close issues in previous reporting data
        let matchedAddress = '';
        let minDistance = Infinity;
        const lookupIssues = INITIAL_ISSUES;
        for (const issue of lookupIssues) {
          if (issue.lat && issue.lng) {
            // Distance calculation helper (approximate km)
            const d = Math.sqrt(Math.pow(modalCoords.lat - issue.lat, 2) + Math.pow(modalCoords.lng - issue.lng, 2)) * 111;
            if (d < minDistance) {
              minDistance = d;
              if (d <= 0.8) { // within 800 meters
                matchedAddress = issue.location;
              }
            }
          }
        }

        const initialAddress = matchedAddress 
          ? `Near ${matchedAddress}, ${geo.city}`
          : (geo.address ? `Precise Spot near ${geo.address}` : 'Locating...');

        setModalAddress(initialAddress);
        setModalCity(geo.city || 'Metropolis');
        setModalState(geo.state || 'Maharashtra');
        setModalPincode(geo.pincode || '400001');

        // 2. Perform async Google Maps reverse geocoding for true, accurate street resolution
        if (typeof window !== 'undefined' && (window as any).google?.maps?.Geocoder) {
          const geocoder = new (window as any).google.maps.Geocoder();
          geocoder.geocode({ location: { lat: modalCoords.lat, lng: modalCoords.lng } }, (results: any, status: any) => {
            if (status === 'OK' && results && results[0]) {
              const result = results[0];
              const address = result.formatted_address;
              
              let city = '';
              let state = '';
              let pincode = '';
              
              for (const component of result.address_components) {
                const types = component.types;
                if (types.includes('locality')) {
                  city = component.long_name;
                } else if (!city && types.includes('administrative_area_level_2')) {
                  city = component.long_name;
                } else if (!city && types.includes('administrative_area_level_3')) {
                  city = component.long_name;
                }
                
                if (types.includes('administrative_area_level_1')) {
                  state = component.long_name;
                }
                if (types.includes('postal_code')) {
                  pincode = component.long_name;
                }
              }

              // Check for nearby issue once again for prefix/wayfinding
              let nearIssueText = '';
              let nearestDist = Infinity;
              for (const issue of lookupIssues) {
                if (issue.lat && issue.lng) {
                  const d = Math.sqrt(Math.pow(modalCoords.lat - issue.lat, 2) + Math.pow(modalCoords.lng - issue.lng, 2)) * 111;
                  if (d < nearestDist) {
                    nearestDist = d;
                    if (d <= 0.4) {
                      nearIssueText = issue.location;
                    }
                  }
                }
              }

              let finalAddress = address;
              if (nearIssueText && !address.toLowerCase().includes(nearIssueText.toLowerCase())) {
                finalAddress = `Near ${nearIssueText}, ${address}`;
              }

              setModalAddress(finalAddress);
              if (city) setModalCity(city);
              if (state) setModalState(state);
              if (pincode) setModalPincode(pincode);
            }
          });
        }
      } catch (err) {
        console.error("Geocoding failed for coordinates", modalCoords, err);
      }
    }, 450);

    return () => clearTimeout(delayDebounceFn);
  }, [modalCoords.lat, modalCoords.lng, showMapModal]);
  
  // Photo State
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoName, setPhotoName] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [gpsLocked, setGpsLocked] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  const {
    isListening,
    supported,
    lang,
    changeLanguage,
    error: speechError,
    toggleListening
  } = useSpeechToText((transcript) => {
    setDescription(prev => {
      const trimmed = prev.trim();
      return trimmed ? `${trimmed} ${transcript}` : transcript;
    });
    if (errors.description) {
      setErrors(prev => ({ ...prev, description: '' }));
    }
  });
  
  // Gemini vision analysis states
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<{
    category: CivicCategory;
    title: string;
    description: string;
    severity: string;
    confidence: number;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const analyzeImage = async (imageUrl: string) => {
    setIsAnalyzing(true);
    setAnalysisError(null);
    setAnalysisResult(null);

    try {
      const res = await fetch('/api/gemini/analyze-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageUrl }),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to analyze the photo.');
      }

      const data = await res.json();
      
      if (data && data.category) {
        const validCategories: CivicCategory[] = [
          'Pothole/Road',
          'Water',
          'Streetlight',
          'Garbage/Sanitation',
          'Electricity',
          'Other'
        ];
        
        let resolvedCategory: CivicCategory = 'Other';
        if (validCategories.includes(data.category as CivicCategory)) {
          resolvedCategory = data.category as CivicCategory;
        }

        setCategory(resolvedCategory);
        if (data.description) {
          setDescription(data.description);
        }

        setAnalysisResult({
          category: resolvedCategory,
          title: data.title || 'Civic Issue',
          description: data.description || '',
          severity: data.severity || 'Medium',
          confidence: typeof data.confidence === 'number' ? data.confidence : 0.8,
        });

        // Clear any previous validation errors for category and description
        setErrors((prev) => ({ ...prev, category: '', description: '' }));
      } else {
        throw new Error('Could not determine category or description from Wero AI.');
      }
    } catch (err: any) {
      console.error('Gemini Vision error:', err);
      setAnalysisError(err.message || 'Wero AI encountered an issue. Please verify and fill in details manually.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Auto-set city and state based on pincode mock logic
  const handlePincodeChange = (val: string) => {
    // Only numeric up to 6 digits
    const cleaned = val.replace(/\D/g, '').slice(0, 6);
    setPincode(cleaned);
    
    if (cleaned.length === 6) {
      if (cleaned.startsWith('302')) {
        setCity('Jaipur');
        setState('Rajasthan');
        setErrors((prev) => ({ ...prev, pincode: '' }));
      } else {
        // If they enter another pin, resolve to Metropolis
        setCity('Metropolis');
        setState('State Province');
      }
    }
  };

  // GPS Geolocation Handler
  const handleGpsClick = () => {
    setIsLocating(true);
    setErrors((prev) => ({ ...prev, address: '' }));
    
    if (actualGpsLocation) {
      setReportLocation(actualGpsLocation);
      setAddress(actualGpsLocation.address || '');
      setPincode(actualGpsLocation.pincode || '');
      setCity(actualGpsLocation.city || 'Metropolis');
      setState(actualGpsLocation.state || 'Maharashtra');
      setGpsLocked(true);
      setIsLocating(false);
    } else {
      onRequestLocation();
      setTimeout(() => {
        setIsLocating(false);
      }, 1200);
    }
  };

  // Handle manual file selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const previewUrl = reader.result as string;
        setPhotoPreview(previewUrl);
        setPhotoName(file.name);
        analyzeImage(previewUrl);
      };
      reader.readAsDataURL(file);
    }
  };

  // Drag and drop mechanics
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const previewUrl = reader.result as string;
        setPhotoPreview(previewUrl);
        setPhotoName(file.name);
        analyzeImage(previewUrl);
      };
      reader.readAsDataURL(file);
    }
  };

  // Select demo preset photo to make testing super fast
  const handleSelectDemo = (demo: typeof DEMO_PHOTOS[0]) => {
    setPhotoPreview(demo.url);
    setPhotoName(demo.name);
    setAddress(demo.address);
    setPincode(demo.pincode);
    setCity('Jaipur');
    setState('Rajasthan');
    
    // Clear any errors
    setErrors({});

    // Automatically send preset image to Gemini for analysis
    analyzeImage(demo.url);
  };

  const handleClearPhoto = () => {
    setPhotoPreview(null);
    setPhotoName(null);
    setAnalysisResult(null);
    setAnalysisError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Validate form
  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!address.trim()) newErrors.address = 'Location address is required';
    if (!pincode) {
      newErrors.pincode = 'Pincode is required';
    } else if (pincode.length !== 6) {
      newErrors.pincode = 'Pincode must be 6 digits';
    }
    if (!category) newErrors.category = 'Please select a category';
    if (!description.trim()) newErrors.description = 'Please describe the problem';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      onSubmit({
        address,
        pincode,
        city,
        state,
        category: category as CivicCategory,
        description,
        photoPreview,
        photoName,
        lat: reportLocation?.lat || modalCoords.lat,
        lng: reportLocation?.lng || modalCoords.lng
      });
    }
  };



  if (!userLocation) {
    return (
      <div className="max-w-2xl mx-auto my-12 bg-white border border-brand-card-border rounded-2xl p-8 shadow-lg text-center space-y-6">
        <div className="mx-auto h-14 w-14 rounded-full bg-brand-primary/10 flex items-center justify-center">
          <Compass className="h-7 w-7 text-brand-primary animate-pulse" />
        </div>
        
        <div>
          <h3 className="font-serif text-xl font-bold text-gray-900">Coordinates Required to File Report</h3>
          <p className="text-sm text-gray-500 mt-2 leading-relaxed font-sans">
            To lodge an official civic grievance, Wero requires exact coordinates so that the AI router can dispatch your ticket to the correct municipal ward or local authority.
          </p>
        </div>

        <div className="space-y-4">
          <button
            onClick={() => onRequestLocation()}
            disabled={gpsLoading}
            className="w-full flex items-center justify-center space-x-2 py-3 bg-brand-accent hover:bg-[#ecd2aa] text-brand-dark-slate font-sans font-bold rounded-xl shadow-xs transition-all cursor-pointer text-sm border border-[#d3b281]/40"
          >
            {gpsLoading ? (
              <>
                <Loader2 className="h-4.5 w-4.5 animate-spin" />
                <span>Accessing GPS...</span>
              </>
            ) : (
              <>
                <MapPin className="h-4.5 w-4.5" />
                <span>Auto-Detect Current GPS Location</span>
              </>
            )}
          </button>

          {locationError && (
            <p className="text-xs text-red-600 bg-red-50 py-2 px-3 rounded-lg border border-red-100 font-mono text-left leading-normal">
              ⚠ Location Advice: {locationError}. Please enable GPS or set manually below.
            </p>
          )}

          <div className="pt-4 border-t border-gray-100">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-gray-400 block mb-3">
              Or Choose Position on Map
            </span>
            <button
              onClick={() => {
                if (onSetSelectingManually) {
                  onSetSelectingManually(true);
                }
              }}
              className="w-full py-2.5 bg-white hover:bg-gray-50 text-brand-dark-slate font-sans font-bold rounded-xl shadow-xs border border-gray-300 transition-all cursor-pointer text-sm"
            >
              Open Interactive Pinpoint Map
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
      {/* Form Header */}
      <div className="p-6 border-b border-gray-100 bg-gray-50/50">
        <span className="text-[10px] font-mono uppercase tracking-wider text-brand-primary font-bold">
          Official Grievance Entry Portal
        </span>
        <h2 className="font-display text-2xl font-bold text-gray-900 mt-1">
          Lodge an Issue Report
        </h2>
        <p className="text-sm text-gray-500 mt-1">
          Your input is routed through the Wero AI router directly to the appropriate civic engineering department.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-6">
        
        {/* PHOTO ZONE */}
        <div>
          <label className="block text-xs font-mono font-bold uppercase tracking-wider text-gray-700 mb-2">
            Attach Evidence Photo <span className="text-gray-400 font-normal">(Highly Recommended)</span>
          </label>
          
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`relative border-2 border-dashed rounded-lg p-6 flex flex-col items-center justify-center transition-all ${
              isDragging 
                ? 'border-brand-primary bg-brand-primary/5' 
                : photoPreview 
                ? 'border-emerald-200 bg-emerald-50/20' 
                : 'border-gray-300 hover:border-gray-400 bg-gray-50/30'
            }`}
          >
            {photoPreview ? (
              <div className="w-full flex flex-col items-center">
                <div className="relative rounded-lg overflow-hidden border border-emerald-100 max-h-48 shadow-sm">
                  <img 
                    src={photoPreview} 
                    alt="Problem Preview" 
                    className="object-cover max-h-48 w-full"
                    referrerPolicy="no-referrer"
                  />
                  <button
                    type="button"
                    onClick={handleClearPhoto}
                    className="absolute top-2 right-2 p-1.5 bg-red-600 hover:bg-red-700 text-white rounded-full shadow transition-all hover:scale-105"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="mt-3 flex items-center space-x-2 text-xs font-mono text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Photo loaded: {photoName}</span>
                </div>
              </div>
            ) : (
              <div className="text-center">
                <div className="mx-auto h-12 w-12 rounded-full bg-brand-primary/10 text-brand-primary flex items-center justify-center mb-3">
                  <Camera className="h-6 w-6" />
                </div>
                <div className="text-sm text-gray-600">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="font-semibold text-brand-primary hover:underline focus:outline-none"
                  >
                    Upload a photo
                  </button>
                  <span className="text-gray-500"> or drag and drop</span>
                </div>
                <p className="text-[11px] text-gray-400 mt-1 font-mono">PNG, JPG up to 10MB</p>
                
                {/* Real hidden file input */}
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept="image/*"
                  className="hidden"
                />
              </div>
            )}
          </div>

          {/* Wero AI Analysis States */}
          {isAnalyzing && (
            <div className="mt-3 bg-amber-50/40 border border-amber-200/50 rounded-xl p-4 flex items-center justify-center space-x-3 shadow-xs animate-pulse">
              <Sparkles className="h-4.5 w-4.5 text-amber-600 animate-spin" />
              <span className="text-xs font-sans font-semibold text-amber-800">
                Wero is analyzing your photo...
              </span>
            </div>
          )}

          {analysisError && (
            <div className="mt-3 p-3.5 bg-red-50/60 border border-red-200 text-red-800 rounded-xl text-xs font-sans space-y-1 shadow-xs">
              <p className="font-bold flex items-center space-x-1.5 text-red-700">
                <span>Wero AI Analysis Error</span>
              </p>
              <p className="font-mono text-[11px] text-red-600 leading-normal">{analysisError}</p>
              <p className="text-[10px] text-red-500 font-medium pt-0.5">Please specify the category and description manually below.</p>
            </div>
          )}

          {analysisResult && !isAnalyzing && (
            <div className="mt-3 p-4 bg-gray-50/80 border border-brand-card-border rounded-xl space-y-3.5 shadow-xs text-left">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-1.5">
                  <Sparkles className="h-4 w-4 text-[#36826d]" />
                  <span className="text-[10px] font-mono font-bold text-[#36826d] uppercase tracking-widest bg-[#36826d]/10 px-2 py-0.5 rounded-full border border-[#36826d]/20">
                    Wero AI Detected
                  </span>
                </div>
                <div className="text-[10px] font-mono text-gray-500 bg-gray-200/50 px-2 py-0.5 rounded-full border border-gray-300/30">
                  Confidence: <span className="font-bold text-gray-700">{Math.round(analysisResult.confidence * 100)}%</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 items-center">
                {/* Detected Category chip */}
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider bg-brand-primary/10 text-brand-primary px-2.5 py-1 rounded-md border border-brand-primary/20">
                  {analysisResult.category}
                </span>

                {/* Severity level badge */}
                <span className={`text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-1 rounded-md border ${
                  analysisResult.severity === 'High'
                    ? 'bg-status-reopened/10 text-status-reopened border-status-reopened/20'
                    : analysisResult.severity === 'Medium'
                    ? 'bg-[#ebdcb9] text-[#714d40] border-[#d2c3a0]'
                    : 'bg-status-reported/10 text-status-reported border-status-reported/20'
                }`}>
                  {analysisResult.severity} Severity
                </span>
              </div>

              {analysisResult.confidence < 0.4 && (
                <div className="text-[11px] text-brand-primary/90 font-sans font-medium bg-brand-primary/5 p-2.5 rounded-lg border border-brand-primary/10 leading-normal">
                  Wero isn't fully sure — please confirm the category below.
                </div>
              )}
            </div>
          )}

          {/* Quick Demo Presets */}
          <div className="mt-3">
            <span className="text-[10px] font-mono text-gray-400 uppercase font-semibold block mb-2">
              Or quickly test with simulated issues:
            </span>
            <div className="grid grid-cols-3 gap-2">
              {DEMO_PHOTOS.map((demo, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelectDemo(demo)}
                  className="group relative flex items-center space-x-2 p-1.5 text-left border border-gray-200/80 rounded-lg hover:border-brand-primary hover:bg-brand-primary/5 transition-all text-xs"
                >
                  <div className="h-8 w-8 rounded overflow-hidden flex-shrink-0 bg-gray-100">
                    <img 
                      src={demo.url} 
                      alt={demo.label} 
                      className="h-full w-full object-cover group-hover:scale-110 transition-transform" 
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-sans font-semibold text-gray-800 truncate leading-none mb-0.5">
                      {demo.label}
                    </p>
                    <span className="font-mono text-[9px] text-gray-400 leading-none uppercase">
                      {demo.category.split('/')[0]}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* STREET ADDRESS & LOCATION ZONE */}
        <div className="space-y-4">
          <label className="block text-xs font-mono font-bold uppercase tracking-wider text-gray-700 mb-1">
            Grievance Spot Location <span className="text-red-500">*</span>
          </label>

          {reportLocation ? (
            /* VERIFIED ACTIVE LOCATION BAR */
            <div className="bg-[#fbfbf9] border border-gray-200 rounded-xl p-4 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 transition-all hover:border-brand-primary/40 min-w-0 w-full">
              <div className="flex items-start space-x-3 text-left min-w-0 flex-1">
                <div className="h-10 w-10 rounded-xl bg-brand-primary/10 flex items-center justify-center flex-shrink-0 border border-brand-primary/10">
                  <MapPin className="h-5 w-5 text-brand-primary" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center space-x-1.5">
                    <span className="text-[9px] font-mono font-black uppercase tracking-widest text-[#22c55e] bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      📍 SELECTED ON MAP
                    </span>
                    {reportLocation.isManual ? (
                      <span className="text-[9px] font-mono font-black uppercase tracking-widest text-brand-primary bg-brand-primary/5 px-2 py-0.5 rounded border border-brand-primary/10">
                        MANUAL PIN
                      </span>
                    ) : (
                      <span className="text-[9px] font-mono font-black uppercase tracking-widest text-[#d97706] bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                        GPS DETECTED
                      </span>
                    )}
                  </div>
                  <h3 className="font-sans font-bold text-gray-900 text-sm mt-1.5 truncate">
                    {address || 'Specific location spot'}
                  </h3>
                  <p className="font-mono text-xs text-gray-500 mt-0.5">
                    {city}, {state} - {pincode}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-2 flex-shrink-0 self-end sm:self-center">
                <button
                  type="button"
                  onClick={() => setShowMapModal(true)}
                  className="flex items-center space-x-1.5 px-3.5 py-2 bg-white hover:bg-gray-50 text-brand-primary font-sans font-bold text-xs rounded-lg border border-gray-200 shadow-xs transition-all cursor-pointer"
                >
                  <Compass className="h-4 w-4 text-brand-accent-coral animate-spin-slow" />
                  <span>Change Spot on Map</span>
                </button>
              </div>
            </div>
          ) : (
            /* UNSET/PENDING LOCATION COMPLAINT BAR */
            <div className="bg-amber-50/10 border border-dashed border-[#ecd2aa] rounded-xl p-5 shadow-xs text-center flex flex-col items-center justify-center space-y-3.5">
              <div className="h-11 w-11 rounded-full bg-brand-accent/10 flex items-center justify-center text-brand-accent-coral">
                <MapPin className="h-5 w-5 text-brand-accent-coral animate-bounce" />
              </div>
              <div className="max-w-md">
                <h3 className="font-sans font-bold text-sm text-gray-900">Pinpoint Complaint Location</h3>
                <p className="text-[11px] text-gray-500 mt-0.5 leading-relaxed font-sans">
                  Choose the exact location on the map where this civic issue exists so Wero can route it instantly to the correct engineers.
                </p>
              </div>
              
              <div className="flex flex-wrap gap-2 justify-center">
                <button
                  type="button"
                  onClick={() => {
                    handleGpsClick();
                    setShowMapModal(true);
                  }}
                  disabled={isLocating || gpsLoading}
                  className="flex items-center space-x-1.5 px-4 py-2 bg-brand-primary hover:bg-brand-primary/90 text-white font-sans font-bold text-xs rounded-lg shadow-sm transition-all cursor-pointer"
                >
                  {isLocating || gpsLoading ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>Detecting...</span>
                    </>
                  ) : (
                    <>
                      <Compass className="h-3.5 w-3.5 text-brand-accent" />
                      <span>Auto-Detect GPS</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setShowMapModal(true)}
                  className="flex items-center space-x-1.5 px-4 py-2 bg-white hover:bg-gray-50 text-brand-primary font-sans font-bold text-xs rounded-lg border border-gray-200 shadow-xs transition-all cursor-pointer"
                >
                  <MapPin className="h-3.5 w-3.5 text-brand-accent-coral" />
                  <span>Pin on Map Manually</span>
                </button>
              </div>
            </div>
          )}

          {/* ACCORDION/CARD FOR FINE-TUNING LOCATION ADDRESS */}
          <div className="border border-gray-150 rounded-xl overflow-hidden bg-gray-50/30 p-4 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-wider block">
                🏢 Location Address Details (Auto-Filled)
              </span>
              <span className="text-[10px] font-sans font-medium text-brand-primary/80 bg-brand-primary/5 px-2 py-0.5 rounded">
                Drag map above to auto-correct
              </span>
            </div>

            <div>
              <label htmlFor="address-field" className="block text-[11px] font-mono font-bold text-gray-600 uppercase mb-1">
                Street Address / Spot Description <span className="text-red-500">*</span>
              </label>
              <input
                id="address-field"
                type="text"
                placeholder="Opposite Pillar 140, near Civil Lines Subway Entrance"
                value={address}
                onChange={(e) => {
                  setAddress(e.target.value);
                  setGpsLocked(false);
                  if (errors.address) setErrors((prev) => ({ ...prev, address: '' }));
                }}
                className={`w-full px-3.5 py-2 border rounded-lg text-sm bg-white focus:outline-none focus:ring-1 ${
                  errors.address 
                    ? 'border-red-400 focus:ring-red-500 focus:border-red-500' 
                    : 'border-gray-200 focus:ring-brand-primary focus:border-brand-primary'
                }`}
              />
              {errors.address && (
                <p className="mt-1 text-[11px] text-red-600 flex items-center space-x-1 font-mono">
                  <AlertTriangle className="h-3 w-3" />
                  <span>{errors.address}</span>
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label htmlFor="pincode-field" className="block text-[11px] font-mono font-bold text-gray-600 uppercase mb-1">
                  Pincode <span className="text-red-500">*</span>
                </label>
                <input
                  id="pincode-field"
                  type="text"
                  maxLength={6}
                  placeholder="e.g. 110001"
                  value={pincode}
                  onChange={(e) => handlePincodeChange(e.target.value)}
                  className={`w-full px-3.5 py-2 border rounded-lg text-sm bg-white focus:outline-none focus:ring-1 ${
                    errors.pincode 
                      ? 'border-red-400 focus:ring-red-500 focus:border-red-500' 
                      : 'border-gray-200 focus:ring-brand-primary focus:border-brand-primary'
                  }`}
                />
                {errors.pincode && (
                  <p className="mt-1 text-[11px] text-red-600 flex items-center space-x-1 font-mono">
                    <AlertTriangle className="h-3 w-3" />
                    <span>{errors.pincode}</span>
                  </p>
                )}
              </div>

              <div>
                <label className="block text-[11px] font-mono font-bold text-gray-500 uppercase mb-1">
                  City
                </label>
                <input
                  type="text"
                  value={city}
                  readOnly
                  className="w-full px-3.5 py-2 bg-gray-100/70 border border-gray-200 rounded-lg text-sm text-gray-500 cursor-not-allowed focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono font-bold text-gray-500 uppercase mb-1">
                  State
                </label>
                <input
                  type="text"
                  value={state}
                  readOnly
                  className="w-full px-3.5 py-2 bg-gray-100/70 border border-gray-200 rounded-lg text-sm text-gray-500 cursor-not-allowed focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* CATEGORY SELECTOR */}
        <div>
          <label htmlFor="category-field" className="block text-xs font-mono font-bold uppercase tracking-wider text-gray-700 mb-1.5">
            Issue Category <span className="text-red-500">*</span>
          </label>
          <select
            id="category-field"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value as CivicCategory);
              if (errors.category) setErrors((prev) => ({ ...prev, category: '' }));
            }}
            className={`w-full px-4 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-1 ${
              errors.category 
                ? 'border-red-400 focus:ring-red-500 focus:border-red-500' 
                : 'border-gray-200 focus:ring-brand-primary focus:border-brand-primary'
            }`}
          >
            <option value="">-- Choose Category --</option>
            <option value="Pothole/Road">Pothole / Damaged Road</option>
            <option value="Water">Water Leakage / Pipe Burst</option>
            <option value="Streetlight">Broken Streetlight / Dark Spot</option>
            <option value="Garbage/Sanitation">Garbage Pile-up / Overflowing Bin</option>
            <option value="Electricity">Electricity Fluctuation / Transformer Danger</option>
            <option value="Other">Other Community Complaint</option>
          </select>
          {errors.category && (
            <p className="mt-1.5 text-xs text-red-600 flex items-center space-x-1 font-mono">
              <AlertTriangle className="h-3 w-3" />
              <span>{errors.category}</span>
            </p>
          )}
        </div>

        {/* DESCRIPTION FIELD */}
        <div>
          <div className="flex justify-between items-center mb-1.5 flex-wrap gap-2">
            <label htmlFor="description-field" className="block text-xs font-mono font-bold uppercase tracking-wider text-gray-700">
              Detailed Description <span className="text-red-500">*</span>
            </label>

            {/* Voice Input controls for Lodging form */}
            {supported ? (
              <div className="flex items-center space-x-2">
                {/* Mic Button */}
                <button
                  type="button"
                  onClick={toggleListening}
                  className={`flex items-center space-x-1 text-xs font-mono font-semibold px-2.5 py-1 rounded border transition-all cursor-pointer ${
                    isListening
                      ? 'bg-red-50 text-red-700 border-red-200 animate-pulse font-bold'
                      : 'bg-white hover:bg-gray-50 text-brand-primary border-gray-200 shadow-sm'
                  }`}
                  title={isListening ? "Stop voice dictation" : "Start voice dictation"}
                >
                  {isListening ? (
                    <>
                      <MicOff className="h-3.5 w-3.5 text-red-600 animate-pulse" />
                      <span>Stop Voice</span>
                    </>
                  ) : (
                    <>
                      <Mic className="h-3.5 w-3.5 text-brand-accent-coral" />
                      <span>Speak Description</span>
                    </>
                  )}
                </button>
              </div>
            ) : (
              <span className="text-[10px] font-mono text-gray-400 uppercase">Voice Input Unsupported</span>
            )}
          </div>

          <div className="relative">
            <textarea
              id="description-field"
              rows={4}
              placeholder="Please detail the issue precisely. Mention landmarks, specific dangers, duration of the issue, and how it is impacting the neighbourhood... (English and Hindi voice input fully supported!)"
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (errors.description) setErrors((prev) => ({ ...prev, description: '' }));
              }}
              className={`w-full px-4 py-2.5 border rounded-lg text-sm placeholder-gray-400 focus:outline-none focus:ring-1 ${
                errors.description 
                  ? 'border-red-400 focus:ring-red-500 focus:border-red-500' 
                  : 'border-gray-200 focus:ring-brand-primary focus:border-brand-primary'
              }`}
            />
          </div>

          {/* Active Listening Prompt Banner */}
          {isListening && (
            <div className="mt-1.5 flex items-center justify-between px-2 text-[11px] font-semibold text-brand-dark-slate bg-brand-accent/5 py-1 rounded-md border border-brand-accent/15 animate-pulse">
              <div className="flex items-center space-x-1.5">
                <span className="flex h-1.5 w-1.5 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-red-500"></span>
                </span>
                <span>Recording speech... Speak in English or Hindi (हिंदी)</span>
              </div>
              <span className="text-[10px] text-gray-500 font-mono font-bold">Press the mic button to stop recording</span>
            </div>
          )}

          {speechError && (
            <p className="mt-1.5 text-xs text-red-600 flex items-center space-x-1 font-mono">
              <AlertTriangle className="h-3 w-3" />
              <span>{speechError}</span>
            </p>
          )}

          {errors.description && (
            <p className="mt-1.5 text-xs text-red-600 flex items-center space-x-1 font-mono">
              <AlertTriangle className="h-3 w-3" />
              <span>{errors.description}</span>
            </p>
          )}
        </div>

        {/* SUBMIT ACTIONS BAR */}
        <div className="flex items-center justify-end space-x-3 pt-4 border-t border-gray-100">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-sm font-semibold text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
          >
            Cancel
          </button>
          
          <button
            type="submit"
            className="flex items-center space-x-2 px-6 py-2.5 bg-brand-primary hover:bg-brand-primary-light text-white text-sm font-semibold rounded-lg shadow transition-all hover:shadow-md cursor-pointer"
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>Submit Report</span>
          </button>
        </div>
      </form>

      {/* ------------------------------------------------------------- */}
      {/* DELIVERY-STYLE INTERACTIVE MAP SELECTOR MODAL                */}
      {/* ------------------------------------------------------------- */}
      {showMapModal && (
        <div className="fixed inset-0 bg-[#0f172a]/65 backdrop-blur-xs flex items-center justify-center z-[150] p-3 sm:p-5 animate-fade-in">
          <div className="bg-white w-full max-w-2xl h-[85vh] rounded-2xl border border-gray-200 shadow-2xl overflow-hidden flex flex-col relative animate-scale-up">
            
            {/* Modal Header */}
            <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/80">
              <div className="text-left">
                <h3 className="font-sans font-bold text-base text-gray-900 flex items-center gap-1.5">
                  <span className="flex h-2.5 w-2.5 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#f59e0b] opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#f59e0b]"></span>
                  </span>
                  <span>Pinpoint Grievance Spot</span>
                </h3>
                <p className="text-[11px] text-gray-500 mt-0.5">
                  Move/drag the map around. The pin in the center marks the exact spot.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowMapModal(false)}
                className="p-1.5 hover:bg-gray-200 text-gray-400 hover:text-gray-700 rounded-full transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Map Frame */}
            <div className="flex-1 relative bg-slate-100 overflow-hidden select-none">
              {hasValidKey ? (
                  <Map
                    defaultCenter={modalCoords}
                    defaultZoom={modalZoom}
                    mapId="WERO_CIVIC_MAP_ID"
                    style={{ width: '100%', height: '100%' }}
                    onCameraChanged={(ev) => {
                      if (ev.detail && ev.detail.center) {
                        activeCoordsRef.current = ev.detail.center;
                        
                        // Debounce setting modalCoords state to avoid heavy full-component re-renders on every pixel move
                        if (mapCameraTimeoutRef.current) {
                          window.clearTimeout(mapCameraTimeoutRef.current);
                        }
                        mapCameraTimeoutRef.current = window.setTimeout(() => {
                          setModalCoords(ev.detail.center);
                          if (typeof ev.detail.zoom === 'number') {
                            setModalZoom(ev.detail.zoom);
                          }
                        }, 120); // Silky smooth dragging by shielding heavy state updates until motion settles
                      }
                    }}
                    gestureHandling="greedy"
                    options={{
                      disableDefaultUI: true,
                      mapTypeControl: false,
                      streetViewControl: false,
                      fullscreenControl: false,
                      styles: weroMapStyle,
                      mapTypeId: 'roadmap'
                    }}
                  >
                    {/* Camera animator helper */}
                    <ModalMapController center={modalCoords} zoom={modalZoom} />
                  </Map>
              ) : (
                /* GORGEOUS HIGH-FIDELITY SIMULATED MAP INTERACTIVE DRAGGABLE PANEL */
                <div 
                  onMouseDown={(e) => {
                    setIsDraggingSimMap(true);
                    setSimDragStart({ x: e.clientX - simMapOffsetRef.current.x, y: e.clientY - simMapOffsetRef.current.y });
                  }}
                  onMouseMove={(e) => {
                    if (!isDraggingSimMap) return;
                    const offsetX = e.clientX - simDragStart.x;
                    const offsetY = e.clientY - simDragStart.y;
                    
                    // Direct DOM manipulation for buttery smooth 60fps rendering
                    if (simMapContainerRef.current) {
                      simMapContainerRef.current.style.transform = `translate(${offsetX}px, ${offsetY}px)`;
                    }
                    simMapOffsetRef.current = { x: offsetX, y: offsetY };
                  }}
                  onMouseUp={() => {
                    if (isDraggingSimMap) {
                      setIsDraggingSimMap(false);
                      const finalX = simMapOffsetRef.current.x;
                      const finalY = simMapOffsetRef.current.y;
                      const scale = 0.00015;
                      const baseLat = 19.0760;
                      const baseLng = 72.8777;
                      const newLat = baseLat - finalY * scale;
                      const newLng = baseLng + finalX * scale;
                      setSimMapCenterOffset({ x: finalX, y: finalY });
                      activeCoordsRef.current = { lat: newLat, lng: newLng };
                      setModalCoords({ lat: newLat, lng: newLng });
                    }
                  }}
                  onMouseLeave={() => {
                    if (isDraggingSimMap) {
                      setIsDraggingSimMap(false);
                      const finalX = simMapOffsetRef.current.x;
                      const finalY = simMapOffsetRef.current.y;
                      const scale = 0.00015;
                      const baseLat = 19.0760;
                      const baseLng = 72.8777;
                      const newLat = baseLat - finalY * scale;
                      const newLng = baseLng + finalX * scale;
                      setSimMapCenterOffset({ x: finalX, y: finalY });
                      activeCoordsRef.current = { lat: newLat, lng: newLng };
                      setModalCoords({ lat: newLat, lng: newLng });
                    }
                  }}
                  onTouchStart={(e) => {
                    if (e.touches[0]) {
                      setIsDraggingSimMap(true);
                      setSimDragStart({ x: e.touches[0].clientX - simMapOffsetRef.current.x, y: e.touches[0].clientY - simMapOffsetRef.current.y });
                    }
                  }}
                  onTouchMove={(e) => {
                    if (!isDraggingSimMap || !e.touches[0]) return;
                    const offsetX = e.touches[0].clientX - simDragStart.x;
                    const offsetY = e.touches[0].clientY - simDragStart.y;
                    
                    // Direct DOM manipulation
                    if (simMapContainerRef.current) {
                      simMapContainerRef.current.style.transform = `translate(${offsetX}px, ${offsetY}px)`;
                    }
                    simMapOffsetRef.current = { x: offsetX, y: offsetY };
                  }}
                  onTouchEnd={() => {
                    if (isDraggingSimMap) {
                      setIsDraggingSimMap(false);
                      const finalX = simMapOffsetRef.current.x;
                      const finalY = simMapOffsetRef.current.y;
                      const scale = 0.00015;
                      const baseLat = 19.0760;
                      const baseLng = 72.8777;
                      const newLat = baseLat - finalY * scale;
                      const newLng = baseLng + finalX * scale;
                      setSimMapCenterOffset({ x: finalX, y: finalY });
                      activeCoordsRef.current = { lat: newLat, lng: newLng };
                      setModalCoords({ lat: newLat, lng: newLng });
                    }
                  }}
                  className="absolute inset-0 bg-[#f7f6f0] flex flex-col items-center justify-center p-6 text-center select-none overflow-hidden cursor-grab active:cursor-grabbing"
                >
                  {/* Container wrapping all moving parts */}
                  <div 
                    ref={simMapContainerRef}
                    className="absolute inset-0"
                    style={{ transform: `translate(${simMapCenterOffset.x}px, ${simMapCenterOffset.y}px)` }}
                  >
                    {/* Styled Blueprint Grid background */}
                    <div className="absolute inset-0 bg-grid-pattern opacity-[0.12]" />
                    
                    {/* Drag-responsive mock roads & pathways */}
                    <div className="absolute inset-0 pointer-events-none">
                      {/* Simulated cross intersecting highways */}
                      <div className="absolute top-1/2 left-0 right-0 h-10 bg-white/60 border-y border-gray-300/45 -translate-y-1/2" />
                      <div className="absolute left-1/2 top-0 bottom-0 w-10 bg-white/60 border-x border-gray-300/45 -translate-x-1/2" />
                      
                      {/* Simulated secondary streets */}
                      <div className="absolute top-1/4 left-0 right-0 h-6 bg-white/45 border-y border-gray-200/40 -translate-y-1/2 rotate-6" />
                      <div className="absolute bottom-1/4 left-0 right-0 h-6 bg-white/45 border-y border-gray-200/40 -translate-y-1/2 -rotate-3" />
                      
                      {/* Simulated community parks and buildings */}
                      <div className="absolute top-10 left-12 w-28 h-20 bg-emerald-100/40 border border-emerald-200/40 rounded-xl" />
                      <div className="absolute bottom-12 right-12 w-32 h-24 bg-blue-100/30 border border-blue-200/30 rounded-xl" />
                    </div>
                  </div>

                  <div className="absolute top-3 left-3 bg-white/85 backdrop-blur-xs py-1 px-2.5 rounded-lg border border-gray-200 text-[9px] font-mono font-bold text-gray-500 shadow-xs z-10 pointer-events-none uppercase tracking-wider">
                    👋 Drag the map area around. Center pin remains stationary.
                  </div>


                </div>
              )}

              {/* ------------------------------------------------------------- */}
              {/* STATIONARY CENTER PIN (DELIVERY APP STYLE)                    */}
              {/* ------------------------------------------------------------- */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
                <div className="relative flex flex-col items-center justify-center -translate-y-full">
                  {/* Glowing shadow underneath the pin tip */}
                  <span className="absolute -bottom-0.5 h-1.5 w-4 rounded-full bg-black/25 blur-2xs" />
                  
                  {/* Elegant custom teardrop map pin with a sharp point at the bottom */}
                  <div className="relative flex flex-col items-center justify-center animate-bounce duration-1000">
                    <svg width="40" height="48" viewBox="0 0 24 28" fill="none" xmlns="http://www.w3.org/2000/svg" className="filter drop-shadow-md">
                      {/* Teardrop Pin body */}
                      <path 
                        d="M12 0.5C5.65 0.5 0.5 5.65 0.5 12C0.5 20.5 12 27.5 12 27.5C12 27.5 23.5 20.5 23.5 12C23.5 5.65 18.35 0.5 12 0.5Z" 
                        fill="#1a252a" 
                        stroke="#ffffff" 
                        strokeWidth="1.2"
                        strokeLinejoin="round"
                      />
                      {/* Elegant inner circle */}
                      <circle cx="12" cy="11" r="4.5" fill="#e15a3e" />
                      {/* High-fidelity inner highlight dot */}
                      <circle cx="12" cy="11" r="1.5" fill="#ffffff" />
                    </svg>
                  </div>
                  
                  {/* Simple polite label */}
                  <div className="absolute -top-7 bg-brand-primary text-white text-[10px] font-sans font-bold px-2 py-0.5 rounded-md shadow-md border border-brand-primary/10 tracking-wide whitespace-nowrap">
                    📍 Pin Location
                  </div>
                </div>
              </div>

              {/* Quick GPS Recenter Button inside modal map */}
              <button
                type="button"
                onClick={() => {
                  if (navigator.geolocation) {
                    navigator.geolocation.getCurrentPosition(
                      (pos) => {
                        const { latitude, longitude } = pos.coords;
                        activeCoordsRef.current = { lat: latitude, lng: longitude };
                        setModalCoords({ lat: latitude, lng: longitude });
                        setSimMapCenterOffset({ x: 0, y: 0 });
                      },
                      (err) => {
                        console.warn('Map modal location fetch failed:', err);
                      }
                    );
                  }
                }}
                className="absolute bottom-4 right-4 h-11 w-11 bg-white hover:bg-gray-50 text-brand-primary rounded-full shadow-lg border border-gray-200 flex items-center justify-center transition-transform hover:scale-105 z-30 cursor-pointer"
                title="Locate my physical spot"
              >
                <Crosshair className="h-5.5 w-5.5 text-brand-primary" />
              </button>
            </div>

            {/* Modal Bottom Detail Panel & Confirmation Button */}
            <div className="p-4 border-t border-gray-100 bg-gray-50 flex flex-col gap-3 min-w-0">
              <div className="text-left bg-white p-3 rounded-lg border border-gray-200 shadow-xs min-w-0">
                <div className="flex items-center space-x-1 text-[10px] font-mono font-extrabold uppercase text-brand-primary">
                  <MapPin className="h-3 w-3 text-brand-accent-coral" />
                  <span>SELECTED RESOLUTION LOCATION</span>
                </div>
                <h4 className="font-sans font-bold text-gray-900 text-xs mt-1 truncate">
                  {modalAddress || 'Locating spot area...'}
                </h4>
                <p className="font-mono text-[10px] text-gray-500 mt-0.5">
                  {modalCity}, {modalState} - {modalPincode}
                </p>
              </div>

              <div className="flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setShowMapModal(false)}
                  className="px-4 py-2 bg-white hover:bg-gray-150 border border-gray-200 text-gray-600 text-xs font-bold rounded-lg transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const resolvedLocation = {
                      lat: activeCoordsRef.current.lat,
                      lng: activeCoordsRef.current.lng,
                      city: modalCity,
                      state: modalState,
                      pincode: modalPincode,
                      address: modalAddress,
                      isManual: true
                    };
                    
                    setReportLocation(resolvedLocation);
                    setAddress(modalAddress);
                    setPincode(modalPincode);
                    setCity(modalCity);
                    setState(modalState);
                    setGpsLocked(true);
                    setShowMapModal(false);
                  }}
                  className="flex items-center space-x-1 px-6 py-2.5 bg-brand-primary hover:bg-[#202e35] text-white text-xs font-bold rounded-lg shadow-md transition-all cursor-pointer"
                >
                  <Check className="h-4 w-4" />
                  <span>Confirm Pin Location</span>
                </button>
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
