const { useState, useEffect, useRef } = React;

// Helper to determine text, bg, border and color hex for Indian AQI categories (Vibrant, high-contrast)
const getAqiDetails = (aqi) => {
  if (aqi <= 50) return { label: "Good", color: "text-[#00C853] bg-emerald-50 border-emerald-200", badge: "bg-[#00C853]", hex: "#00C853" };
  if (aqi <= 100) return { label: "Moderate", color: "text-[#FFD600] bg-amber-50 border-amber-200", badge: "bg-[#FFD600]", hex: "#FFD600" };
  if (aqi <= 150) return { label: "Poor", color: "text-[#FF9100] bg-orange-50 border-orange-200", badge: "bg-[#FF9100]", hex: "#FF9100" };
  if (aqi <= 200) return { label: "Unhealthy", color: "text-[#FF3D00] bg-red-50 border-red-200", badge: "bg-[#FF3D00]", hex: "#FF3D00" };
  if (aqi <= 300) return { label: "Very Poor", color: "text-[#D50000] bg-red-100 border-red-300", badge: "bg-[#D50000]", hex: "#D50000" };
  if (aqi <= 400) return { label: "Severe", color: "text-[#8E24AA] bg-purple-50 border-purple-200", badge: "bg-[#8E24AA]", hex: "#8E24AA" };
  return { label: "Hazardous", color: "text-[#4A148C] bg-purple-100 border-purple-300", badge: "bg-[#4A148C]", hex: "#4A148C" };
};

// SVG Icons as React Components
const Icon = ({ name, className = "w-5 h-5", size = 20 }) => {
  const icons = {
    mapPin: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className={className} width={size} height={size}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z" />
      </svg>
    ),
    navigation: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className={className} width={size} height={size}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 12 3.269 3.125A59.769 59.769 0 0 1 21.485 12 59.768 59.768 0 0 1 3.27 20.875L5.999 12Zm0 0h7.5" />
      </svg>
    ),
    activity: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className={className} width={size} height={size}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75Z" />
      </svg>
    ),
    brain: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className={className} width={size} height={size}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 18v-5.25m0 0a3 3 0 1 1-3-3m3 3a3 3 0 1 0 3-3M9.75 9.75a9 9 0 1 1 12.5 8.25" />
      </svg>
    ),
    cloud: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className={className} width={size} height={size}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15a4.5 4.5 0 0 0 4.5 4.5H18a3.75 3.75 0 0 0 1.332-7.257 3 3 0 0 0-3.758-3.848 5.25 5.25 0 0 0-10.233 2.33A4.502 4.502 0 0 0 2.25 15Z" />
      </svg>
    ),
    shield: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className={className} width={size} height={size}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z" />
      </svg>
    ),
    chevronRight: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className={className} width={size} height={size}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
      </svg>
    ),
    check: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2.5" stroke="currentColor" className={className} width={size} height={size}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
      </svg>
    ),
    refresh: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className={className} width={size} height={size}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
      </svg>
    ),
    bell: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className={className} width={size} height={size}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a3 3 0 11-5.714 0m5.714 0a3 3 0 11-5.714 0" />
      </svg>
    ),
    database: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className={className} width={size} height={size}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375m16.5 0v3.75m-16.5-3.75v3.75m16.5 0v3.75C20.25 16.153 16.556 18 12 18s-8.25-1.847-8.25-4.125v-3.75m16.5 0v3.75m-16.5-3.75v3.75" />
      </svg>
    ),
    trendingUp: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className={className} width={size} height={size}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18L9 11.25l4.5 4.5L21.75 7.5M21.75 7.5H16.5m5.25 0v5.25" />
      </svg>
    )
  };
  return icons[name] || null;
};

// Frontend live CPCB station tracker component
const CpcbTracker = ({ triggerToast }) => {
  const [records, setRecords] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCityFilter, setSelectedCityFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchLiveAqi();
  }, []);

  const fetchLiveAqi = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/aqi/live');
      if (!res.ok) throw new Error("Unable to contact live CPCB proxy server.");
      const data = await res.json();
      setRecords(data);
    } catch (e) {
      setError(e.message);
      if (triggerToast) {
        triggerToast("Failed fetching live CPCB records. Government API may be offline.", "danger");
      }
    } finally {
      setLoading(false);
    }
  };

  // Helper to map CPCB NAQI Breakpoints color badges
  const getCpcbColor = (val) => {
    const v = parseInt(val);
    if (isNaN(v)) return { label: "Unknown", hex: "#94a3b8", text: "text-slate-800 bg-slate-100" };
    if (v <= 50) return { label: "Good", hex: "#009966", text: "text-white bg-[#009966]" };
    if (v <= 100) return { label: "Satisfactory", hex: "#33CC33", text: "text-white bg-[#33CC33]" };
    if (v <= 200) return { label: "Moderate", hex: "#FFDE33", text: "text-slate-900 bg-[#FFDE33]" };
    if (v <= 300) return { label: "Poor", hex: "#FF9933", text: "text-white bg-[#FF9933]" };
    if (v <= 400) return { label: "Very Poor", hex: "#CC0033", text: "text-white bg-[#CC0033]" };
    return { label: "Severe", hex: "#660099", text: "text-white bg-[#660099]" };
  };

  // Filter records based on search term & city selection
  const filteredRecords = records.filter(r => {
    const matchesSearch = 
      r.station.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.pollutant_id.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCity = 
      selectedCityFilter === 'All' || 
      r.city.toLowerCase() === selectedCityFilter.toLowerCase();

    return matchesSearch && matchesCity;
  });

  // Extract unique cities list for filter drop-down
  const uniqueCities = ['All', ...new Set(records.map(r => r.city))].filter(Boolean);

  return (
    <div className="p-6 md:p-10 space-y-6 bg-slate-50 flex-1 overflow-y-auto">
      {/* Header Info */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black text-gray-900 tracking-tight flex items-center gap-2">
            🇮🇳 Live CPCB Monitor Grid
          </h2>
          <p className="text-gray-500 text-sm leading-relaxed mt-1">
            Real-time pollutant monitoring stations retrieved from api.data.gov.in (hourly refreshes).
          </p>
        </div>
        <button 
          onClick={fetchLiveAqi} 
          className="px-4 py-2 border rounded-xl bg-white hover:bg-slate-50 font-semibold text-xs flex items-center gap-1.5 shadow-sm text-gray-700 hover:scale-[1.01] transition-all"
        >
          <Icon name="refresh" className="w-3.5 h-3.5 animate-pulse" size={14} /> Refresh Data
        </button>
      </div>

      {/* Filter panel */}
      <div className="bg-white border p-4 rounded-2xl flex flex-col md:flex-row gap-4 items-center shadow-sm">
        <div className="flex-1 w-full relative">
          <span className="absolute left-3 top-3 text-slate-400">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="w-4 h-4" width="16" height="16">
              <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.602 10.602Z" />
            </svg>
          </span>
          <input 
            type="text" 
            placeholder="Search by city, station, or pollutant (e.g. PM2.5)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border rounded-xl text-sm font-medium focus:outline-none focus:border-primary transition-all text-gray-800"
          />
        </div>
        <div className="w-full md:w-52">
          <select 
            value={selectedCityFilter}
            onChange={(e) => setSelectedCityFilter(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 border rounded-xl text-sm font-semibold text-gray-700 focus:outline-none"
          >
            <option value="All">Filter by City (All)</option>
            {uniqueCities.filter(c => c !== 'All').map((c, i) => (
              <option key={i} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      {/* UI States */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-white border rounded-2xl p-5 space-y-4 animate-pulse">
              <div className="h-4 bg-slate-200 rounded w-2/3"></div>
              <div className="h-3 bg-slate-200 rounded w-1/2"></div>
              <div className="flex justify-between items-center pt-2">
                <div className="h-6 bg-slate-200 rounded w-1/3"></div>
                <div className="h-6 bg-slate-200 rounded w-1/4"></div>
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="p-8 border border-red-200 bg-red-50 rounded-2xl text-center space-y-3 max-w-lg mx-auto">
          <div className="text-3xl">⚠️</div>
          <h4 className="font-extrabold text-red-800">Connection Failed</h4>
          <p className="text-xs text-red-700 leading-normal">
            {error}. Government OGD servers may be undergoing hourly maintenance or API limits were exceeded.
          </p>
          <button 
            onClick={fetchLiveAqi}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl shadow transition-all"
          >
            Retry Connection
          </button>
        </div>
      ) : filteredRecords.length === 0 ? (
        <div className="p-12 border-2 border-dashed border-slate-200 rounded-3xl text-center space-y-3 max-w-md mx-auto">
          <div className="text-2xl text-slate-400">🔍</div>
          <h5 className="font-bold text-gray-700 text-sm">No Stations Found</h5>
          <p className="text-[11px] text-gray-400 leading-normal">
            No active station matches your current filters. Try searching for "Delhi", "Mumbai", "Pune", or "PM2.5".
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRecords.map((r, idx) => {
            const status = getCpcbColor(r.pollutant_avg);
            return (
              <div 
                key={idx} 
                className="bg-white border hover:border-slate-300 rounded-2xl p-5 shadow-sm hover:shadow transition-all flex flex-col justify-between"
              >
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[10px] text-gray-400 font-extrabold uppercase">{r.state} ⇄ {r.city}</span>
                    <span className={`px-2.5 py-0.5 text-[9px] font-black rounded uppercase tracking-wide ${status.text}`}>
                      {status.label}
                    </span>
                  </div>
                  <h4 className="font-black text-gray-900 text-sm tracking-tight line-clamp-1">{r.station}</h4>
                </div>

                <div className="flex justify-between items-baseline pt-4 border-t border-slate-100 mt-4">
                  <div>
                    <div className="text-[9px] text-gray-400 font-bold uppercase">Pollutant: {r.pollutant_id}</div>
                    <div className="text-2xl font-black text-slate-800">{r.pollutant_avg} <span className="text-xs text-slate-400 font-medium">avg</span></div>
                  </div>
                  <div className="text-right">
                    <div className="text-[9px] text-gray-400 font-bold uppercase">Max Peak</div>
                    <div className="font-extrabold text-sm text-slate-600">{r.pollutant_max || "N/A"}</div>
                  </div>
                </div>

                <div className="text-[9px] text-slate-400 font-medium pt-2 text-right">
                  📅 Updated: {r.last_update}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

// Main App Component
const App = () => {
  const [currentView, setCurrentView] = useState('landing'); // 'landing' (Home Map), 'planner', 'cpcb', 'dashboard'
  
  // Filter Options State
  const [states, setStates] = useState(["All States"]);
  const [years, setYears] = useState([2024]);
  const [months, setMonths] = useState([{ val: 0, name: "All Months" }]);
  const [stateViewports, setStateViewports] = useState({});
  
  // Active Filter Selection States
  const [selectedState, setSelectedState] = useState("All States");
  const [selectedYear, setSelectedYear] = useState(2024);
  const [selectedMonth, setSelectedMonth] = useState(0);

  // Map Visualization Mode (Updated to support 3 modes)
  const [mapMode, setMapMode] = useState("markers"); // 'markers', 'heatmap', 'circles'

  // AQI Records fetched from API
  const [aqiRecords, setAqiRecords] = useState([]);
  const [isDataLoading, setIsDataLoading] = useState(false);

  // Route Planning parameters
  const [startInput, setStartInput] = useState('');
  const [destInput, setDestInput] = useState('');
  const [routeCityData, setRouteCityData] = useState(null);
  const [selectedRouteKey, setSelectedRouteKey] = useState('cleanest');
  const [isNavigating, setIsNavigating] = useState(false);
  const [navIndex, setNavIndex] = useState(0);
  const [showSummaryModal, setShowSummaryModal] = useState(false);
  const [isRouteLoading, setIsRouteLoading] = useState(false);
  const [currentAqi, setCurrentAqi] = useState(0);
  const [aiTip, setAiTip] = useState(null);
  const [alerts, setAlerts] = useState([]);

  // Toast Notifications
  const [toasts, setToasts] = useState([]);

  // Leaflet Map Refs
  const mapInstance = useRef(null);
  const clusterGroup = useRef(null); // Used for markers and filled circles
  const heatLayer = useRef(null);
  const routesLayers = useRef({
    fastest: null,
    cleanest: null,
    startPin: null,
    endPin: null,
    carPin: null
  });

  // Load Filters from API
  useEffect(() => {
    const fetchFilters = async () => {
      try {
        const res = await fetch('/api/filters');
        const data = await res.json();
        setStates(data.states);
        setYears(data.years);
        setMonths(data.months);
        setStateViewports(data.state_viewports);
      } catch (e) {
        console.error("Failed loading filters:", e);
      }
    };
    fetchFilters();
  }, []);

  // Fetch AQI records whenever State, Year, or Month filters change
  useEffect(() => {
    if (currentView !== 'cpcb' && currentView !== 'dashboard') {
      fetchAqiData();
    }
  }, [selectedState, selectedYear, selectedMonth, currentView]);

  const fetchAqiData = async () => {
    setIsDataLoading(true);
    try {
      const res = await fetch(`/api/aqi-data?state=${encodeURIComponent(selectedState)}&year=${selectedYear}&month=${selectedMonth}`);
      const data = await res.json();
      setAqiRecords(data);
      
      // Focus map to state boundaries if valid viewport exists
      if (mapInstance.current && stateViewports[selectedState]) {
        const vp = stateViewports[selectedState];
        mapInstance.current.setView(vp.center, vp.zoom);
      }

      // Update map layers with new data
      updateMapLayers(data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsDataLoading(false);
    }
  };

  // Toast notifier
  const triggerToast = (message, type = 'info') => {
    const id = Date.now() + Math.random().toString(36).substr(2, 9);
    setToasts(prev => [...prev, { id, message, type, isExiting: false }]);

    setTimeout(() => {
      setToasts(prev => prev.map(t => t.id === id ? { ...t, isExiting: true } : t));
      setTimeout(() => {
        setToasts(prev => prev.filter(t => t.id !== id));
      }, 300);
    }, 4000);
  };

  // Initialize Map strictly centered on India with locked viewport boundaries
  const initMapInstance = () => {
    if (mapInstance.current) return;
    if (!document.getElementById('map-container')) return;

    const southWest = L.latLng(6.0, 67.0);
    const northEast = L.latLng(37.5, 98.0);
    const indiaBounds = L.latLngBounds(southWest, northEast);

    mapInstance.current = L.map('map-container', {
      maxBounds: indiaBounds,
      maxBoundsViscosity: 1.0, // Hard restrict viewport bounds
      minZoom: 5,
      maxZoom: 14,
      zoomControl: false,
      attributionControl: false
    }).setView([20.5937, 78.9629], 5);

    // Load CartoDB Positron - Sleek Google Map style off-white tiles
    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 20
    }).addTo(mapInstance.current);

    // Zoom Controls top-right
    L.control.zoom({ position: 'topright' }).addTo(mapInstance.current);
  };

  // Initialize Map when mounting landing or planner views, clean up when unmounting
  useEffect(() => {
    if (currentView !== 'dashboard' && currentView !== 'cpcb') {
      const timer = setTimeout(() => {
        initMapInstance();
        fetchAqiData();
      }, 100);
      return () => {
        clearTimeout(timer);
      };
    } else {
      // Clean up map instance when switching to dashboard or cpcb to allow fresh remount
      if (mapInstance.current) {
        try {
          mapInstance.current.remove();
        } catch (e) {
          console.error("Error removing map:", e);
        }
        mapInstance.current = null;
        clusterGroup.current = null;
        heatLayer.current = null;
      }
    }
  }, [currentView]);

  // Redraw map overlays when records or mapMode updates
  useEffect(() => {
    if (mapInstance.current && aqiRecords.length > 0 && currentView !== 'cpcb' && currentView !== 'dashboard') {
      updateMapLayers(aqiRecords);
    }
  }, [mapMode, aqiRecords, currentView]);

  const updateMapLayers = (records) => {
    if (!mapInstance.current) return;

    // Clear old elements
    clearRouteLayers();
    if (clusterGroup.current) {
      mapInstance.current.removeLayer(clusterGroup.current);
      clusterGroup.current = null;
    }
    if (heatLayer.current) {
      mapInstance.current.removeLayer(heatLayer.current);
      heatLayer.current = null;
    }

    if (mapMode === 'markers') {
      // Clustered Markers Mode
      clusterGroup.current = L.markerClusterGroup({
        showCoverageOnHover: false,
        zoomToBoundsOnClick: true,
        maxClusterRadius: 40
      });

      records.forEach(r => {
        const details = getAqiDetails(r.aqi);
        const marker = L.circleMarker(r.coords, {
          radius: 11,
          fillColor: details.hex,
          color: '#ffffff',
          weight: 2,
          opacity: 1,
          fillOpacity: 0.95
        });

        const popupContent = createPopupHTML(r, details);
        marker.bindPopup(popupContent);
        clusterGroup.current.addLayer(marker);
      });

      mapInstance.current.addLayer(clusterGroup.current);
    } else if (mapMode === 'circles') {
      // Filled Circles Layer Mode (localized sizing proportional to AQI)
      clusterGroup.current = L.layerGroup();

      records.forEach(r => {
        const details = getAqiDetails(r.aqi);
        const circleRadius = 8000 + (r.aqi * 120);

        const circle = L.circle(r.coords, {
          radius: circleRadius,
          fillColor: details.hex,
          color: '#ffffff',
          weight: 1.5,
          opacity: 0.9,
          fillOpacity: 0.78
        });

        const popupContent = createPopupHTML(r, details);
        circle.bindPopup(popupContent);
        clusterGroup.current.addLayer(circle);
      });

      mapInstance.current.addLayer(clusterGroup.current);
    } else {
      // High-Contrast Saturated Heatmap Layer Mode
      const heatPoints = records.map(r => {
        const intensity = r.aqi / 320.0;
        return [r.coords[0], r.coords[1], intensity];
      });

      heatLayer.current = L.heatLayer(heatPoints, {
        radius: 38,
        blur: 16,
        minOpacity: 0.78, // Saturated boundaries
        maxZoom: 12,
        gradient: {
          0.10: '#00C853', // Dark Green
          0.25: '#FFD600', // Bright Yellow
          0.45: '#FF9100', // Deep Orange
          0.60: '#FF3D00', // Orange Red
          0.75: '#D50000', // Dark Red
          0.90: '#8E24AA', // Purple
          1.00: '#4A148C'  // Deep Violet
        }
      }).addTo(mapInstance.current);
    }
  };

  const createPopupHTML = (r, details) => {
    return `
      <div class="p-3 max-w-[240px] text-gray-800">
        <h4 class="font-bold text-sm border-b pb-1 mb-2">${r.city}, ${r.state}</h4>
        <div class="flex items-baseline justify-between mb-2">
          <span class="text-xs text-gray-500 font-medium">AQI Level:</span>
          <span class="px-2.5 py-0.5 text-xs font-bold rounded ${details.color}">${r.aqi} - ${r.label || details.label}</span>
        </div>
        <div class="grid grid-cols-2 gap-1 text-[11px] mb-2 text-slate-600">
          <div>PM2.5: <b>${r.pm25} µg</b></div>
          <div>PM10: <b>${r.pm10} µg</b></div>
          <div>NO2: <b>${r.no2} µg</b></div>
          <div>SO2: <b>${r.so2} µg</b></div>
        </div>
        <div class="text-[9px] bg-slate-100 p-2 rounded text-slate-700 font-semibold leading-normal">
          📅 <b>Date Collected:</b> ${r.date}
        </div>
      </div>
    `;
  };

  const clearRouteLayers = () => {
    if (!mapInstance.current) return;
    if (routesLayers.current.fastest) {
      mapInstance.current.removeLayer(routesLayers.current.fastest);
      routesLayers.current.fastest = null;
    }
    if (routesLayers.current.cleanest) {
      mapInstance.current.removeLayer(routesLayers.current.cleanest);
      routesLayers.current.cleanest = null;
    }
    if (routesLayers.current.startPin) {
      mapInstance.current.removeLayer(routesLayers.current.startPin);
      routesLayers.current.startPin = null;
    }
    if (routesLayers.current.endPin) {
      mapInstance.current.removeLayer(routesLayers.current.endPin);
      routesLayers.current.endPin = null;
    }
    if (routesLayers.current.carPin) {
      mapInstance.current.removeLayer(routesLayers.current.carPin);
      routesLayers.current.carPin = null;
    }
  };

  // Presets trigger for Indian routes
  const loadPresetRoute = (preset) => {
    setStartInput(preset.start);
    setDestInput(preset.destination);
    findRoutes(preset.start, preset.destination);
  };

  const findRoutes = async (start, dest) => {
    if (!start || !dest) return;
    setIsRouteLoading(true);
    try {
      const res = await fetch('/api/find-routes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ start, destination: dest })
      });
      const data = await res.json();
      setRouteCityData(data);
      setSelectedRouteKey('cleanest');

      // Clear general map layers during routing comparison to focus map
      if (clusterGroup.current) mapInstance.current.removeLayer(clusterGroup.current);
      if (heatLayer.current) mapInstance.current.removeLayer(heatLayer.current);
      
      clearRouteLayers();
      drawRouteLines(data.routes);
    } catch (e) {
      console.error(e);
    } finally {
      setIsRouteLoading(false);
    }
  };

  const drawRouteLines = (routes) => {
    if (!mapInstance.current) return;

    if (routes.fastest) {
      routesLayers.current.fastest = L.polyline(routes.fastest.coordinates, {
        color: '#cbd5e1',
        weight: 6,
        opacity: 0.6
      }).addTo(mapInstance.current);
      routesLayers.current.fastest.on('click', () => setSelectedRouteKey('fastest'));
    }

    if (routes.cleanest) {
      routesLayers.current.cleanest = L.polyline(routes.cleanest.coordinates, {
        color: '#10b981',
        weight: 6,
        opacity: 0.8
      }).addTo(mapInstance.current);
      routesLayers.current.cleanest.on('click', () => setSelectedRouteKey('cleanest'));
    }

    highlightActiveRouteLine(routes, selectedRouteKey);

    const allCoords = [
      ...routes.fastest.coordinates,
      ...routes.cleanest.coordinates
    ];
    if (allCoords.length > 0) {
      const bounds = L.latLngBounds(allCoords);
      mapInstance.current.fitBounds(bounds, { padding: [50, 50] });
    }

    const startIcon = L.divIcon({
      className: 'custom-div-icon',
      html: '<div class="marker-pin bg-blue-500"></div>',
      iconSize: [30, 42],
      iconAnchor: [15, 42]
    });
    routesLayers.current.startPin = L.marker(routes.cleanest.coordinates[0], { icon: startIcon }).addTo(mapInstance.current);

    const endIcon = L.divIcon({
      className: 'custom-div-icon',
      html: '<div class="marker-pin bg-red-600"></div>',
      iconSize: [30, 42],
      iconAnchor: [15, 42]
    });
    routesLayers.current.endPin = L.marker(routes.cleanest.coordinates[routes.cleanest.coordinates.length - 1], { icon: endIcon }).addTo(mapInstance.current);

    triggerToast("🌿 Safe eco-route plotted. Avoids critical particulate zones.", "success");
  };

  const highlightActiveRouteLine = (routes, key) => {
    if (!routesLayers.current.fastest || !routesLayers.current.cleanest) return;

    if (key === 'cleanest') {
      routesLayers.current.cleanest.setStyle({
        color: '#10b981',
        weight: 8,
        opacity: 1,
        className: 'route-cleanest'
      });
      routesLayers.current.fastest.setStyle({
        color: '#cbd5e1',
        weight: 5,
        opacity: 0.5,
        className: ''
      });
    } else {
      routesLayers.current.fastest.setStyle({
        color: routes.fastest.color || '#f59e0b',
        weight: 8,
        opacity: 1,
        className: 'route-fastest'
      });
      routesLayers.current.cleanest.setStyle({
        color: '#cbd5e1',
        weight: 5,
        opacity: 0.5,
        className: ''
      });
    }
  };

  useEffect(() => {
    if (routeCityData && routeCityData.routes) {
      highlightActiveRouteLine(routeCityData.routes, selectedRouteKey);
    }
  }, [selectedRouteKey]);

  // Handle active navigation simulation steps
  useEffect(() => {
    let interval = null;
    if (isNavigating && routeCityData) {
      const activeRoute = routeCityData.routes[selectedRouteKey];
      const coords = activeRoute.coordinates;
      const timeline = activeRoute.aqi_timeline;

      if (!routesLayers.current.carPin) {
        const carIcon = L.divIcon({
          className: 'custom-div-icon',
          html: '<div class="marker-car"></div>',
          iconSize: [24, 24],
          iconAnchor: [12, 12]
        });
        routesLayers.current.carPin = L.marker(coords[0], { icon: carIcon }).addTo(mapInstance.current);
      }

      interval = setInterval(async () => {
        if (navIndex < coords.length) {
          const currentPt = coords[navIndex];
          const ptAqi = timeline[navIndex];

          routesLayers.current.carPin.setLatLng(currentPt);
          mapInstance.current.panTo(currentPt);
          setCurrentAqi(ptAqi);

          setNavIndex(prev => prev + 1);

          try {
            const adviceRes = await fetch('/api/health-assistant', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                aqi: ptAqi,
                city_context: selectedState === 'All States' ? 'India' : selectedState,
                route_type: selectedRouteKey === 'cleanest' ? 'Cleanest' : 'Fastest'
              })
            });
            const adviceData = await adviceRes.json();
            setAiTip(adviceData);

            if (ptAqi > 250) {
              triggerToast("⚠ High AQI detected ahead. Air quality has worsened!", "danger");
              triggerToast("🏃 Outdoor exercise not recommended.", "warning");
            } else if (ptAqi > 100) {
              triggerToast(`😷 Entering moderate-poor air corridor (AQI: ${ptAqi})`, "warning");
            }
          } catch (e) {
            console.error(e);
          }
        } else {
          clearInterval(interval);
          setIsNavigating(false);
          setShowSummaryModal(true);
          triggerToast("🎉 Simulation completed safely!", "success");
        }
      }, 2500);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isNavigating, navIndex]);

  const startNavigation = () => {
    setNavIndex(0);
    setAlerts([]);
    setAiTip(null);
    setIsNavigating(true);
  };

  const skipNavigation = () => {
    setIsNavigating(false);
    setNavIndex(0);
    setShowSummaryModal(true);
  };

  // Aggregate stats for the Exposure Dashboard based on filtered list
  const getDashboardStats = () => {
    if (aqiRecords.length === 0) return { avgAqi: 0, level: "N/A", color: "text-slate-400" };
    const sum = aqiRecords.reduce((acc, r) => acc + r.aqi, 0);
    const avg = Math.round(sum / aqiRecords.length);
    const details = getAqiDetails(avg);
    return {
      avgAqi: avg,
      level: details.label,
      color: details.color.split(' ')[0]
    };
  };
  const stats = getDashboardStats();

  return (
    <div className="h-full flex flex-col relative">

      {/* Dynamic Toast Alert Portal Container */}
      <div className="toast-container">
        {toasts.map(toast => {
          const typeColors = {
            success: "bg-emerald-600 border-emerald-500 text-white",
            warning: "bg-amber-500 border-amber-400 text-white",
            danger: "bg-red-600 border-red-500 text-white",
            info: "bg-blue-600 border-blue-500 text-white"
          };
          const icons = {
            success: "🌿",
            warning: "🏃",
            danger: "⚠",
            info: "😷"
          };
          return (
            <div 
              key={toast.id}
              className={`toast ${toast.isExiting ? 'toast-exit' : ''} p-4 rounded-2xl shadow-2xl border flex items-start gap-3 w-80 pointer-events-auto transition-all ${typeColors[toast.type] || typeColors.info}`}
            >
              <span className="text-xl leading-none mt-0.5">{icons[toast.type] || "🔔"}</span>
              <div className="flex-1 text-xs font-semibold leading-relaxed">
                {toast.message}
              </div>
            </div>
          );
        })}
      </div>

      {/* Header Navigation */}
      <header className="z-[1000] border-b border-slate-200 bg-white px-6 py-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => setCurrentView('landing')}>
          <div className="bg-primary p-2 rounded-lg text-white shadow-md shadow-primary/20">
            <Icon name="shield" className="w-6 h-6" size={24} />
          </div>
          <div>
            <h1 className="font-extrabold text-xl tracking-tight text-gray-900">
              Vayu<span className="text-primary font-bold">sutra</span>
            </h1>
            <p className="text-[10px] text-gray-400 font-semibold tracking-wider uppercase -mt-1">India AQI Dashboard</p>
          </div>
        </div>

        <nav className="flex items-center gap-6 text-sm font-semibold text-gray-600">
          <button 
            className={`hover:text-primary transition-colors ${currentView === 'landing' ? 'text-primary font-bold' : ''}`}
            onClick={() => setCurrentView('landing')}
          >
            Live Map
          </button>
          <button 
            className={`hover:text-primary transition-colors ${currentView === 'planner' ? 'text-primary font-bold' : ''}`}
            onClick={() => setCurrentView('planner')}
          >
            Route Planner
          </button>
          <button 
            className={`hover:text-primary transition-colors ${currentView === 'cpcb' ? 'text-primary font-bold' : ''}`}
            onClick={() => setCurrentView('cpcb')}
          >
            CPCB Live Grid
          </button>
          <button 
            className={`hover:text-primary transition-colors flex items-center gap-1.5 ${currentView === 'dashboard' ? 'text-primary font-bold' : ''}`}
            onClick={() => setCurrentView('dashboard')}
          >
            Exposure Dashboard <span className="bg-emerald-500 w-2 h-2 rounded-full"></span>
          </button>
        </nav>

        <div className="hidden lg:flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-100 text-xs font-semibold rounded-full">
          <Icon name="cloud" className="w-3.5 h-3.5" size={14} /> India AQI database (2010–2024)
        </div>
      </header>

      {/* Main Workspace split screen */}
      <main className="flex-1 flex flex-col md:flex-row overflow-hidden relative">

        {/* View Layout: Live CPCB Station Grid */}
        {currentView === 'cpcb' && (
          <CpcbTracker triggerToast={triggerToast} />
        )}

        {/* View Layout: Exposure Dashboard View */}
        {currentView === 'dashboard' && (
          <div className="flex-1 overflow-y-auto bg-slate-50 p-6 md:p-10 space-y-8">
            <div className="max-w-6xl mx-auto space-y-8">
              <div>
                <h2 className="text-3xl font-black text-gray-900 tracking-tight">Daily Exposure Dashboard</h2>
                <p className="text-gray-500 text-sm leading-relaxed mt-1">
                  Cumulative particulate trends filtered by active state and calendar dates.
                </p>
              </div>

              {/* KPI metrics cards */}
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
                  <div className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">Average AQI</div>
                  <div className={`text-3xl font-black mt-2 ${stats.color}`}>{stats.avgAqi}</div>
                  <div className="text-[9px] text-slate-400 font-semibold mt-1">Active filter scope</div>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
                  <div className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">Risk Level</div>
                  <div className={`text-3xl font-black mt-2 ${stats.color}`}>{stats.level}</div>
                  <div className="text-[9px] text-slate-400 font-semibold mt-1">India index guidelines</div>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
                  <div className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">Time Spent in Polluted Areas</div>
                  <div className="text-3xl font-black text-red-500 mt-2">1h 45m</div>
                  <div className="text-[9px] text-slate-400 font-semibold mt-1">Average daily exposure</div>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
                  <div className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">Clean Routes Chosen</div>
                  <div className="text-3xl font-black text-emerald-600 mt-2">3</div>
                  <div className="text-[9px] text-slate-400 font-semibold mt-1">Eco-navigation runs</div>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
                  <div className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">Pollution Avoided</div>
                  <div className="text-3xl font-black text-emerald-600 mt-2">38%</div>
                  <div className="text-[9px] text-slate-400 font-semibold mt-1">Estimated PM2.5 saved</div>
                </div>
              </div>

              {/* SVG Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                
                {/* SVG Chart 1: Line Chart mapping AQI vs Time */}
                <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm lg:col-span-7 space-y-6">
                  <div>
                    <h3 className="font-extrabold text-gray-900 text-base">Exposure Timeline Comparison</h3>
                    <p className="text-xs text-slate-400 leading-normal mt-0.5">
                      Visualizes pollution exposure on the Highway route (red) vs. the Cleanest path (green).
                    </p>
                  </div>

                  <div className="relative">
                    <svg className="w-full h-56" viewBox="0 0 500 220" preserveAspectRatio="none">
                      <defs>
                        <linearGradient id="fastestGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#ef4444" stopOpacity="0.15" />
                          <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
                        </linearGradient>
                        <linearGradient id="cleanGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#10b981" stopOpacity="0.15" />
                          <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
                        </linearGradient>
                      </defs>

                      {/* Grid lines */}
                      <line x1="50" y1="20" x2="470" y2="20" stroke="#f1f5f9" strokeWidth="1" />
                      <line x1="50" y1="70" x2="470" y2="70" stroke="#f1f5f9" strokeWidth="1" />
                      <line x1="50" y1="120" x2="470" y2="120" stroke="#f1f5f9" strokeWidth="1" />
                      <line x1="50" y1="170" x2="470" y2="170" stroke="#e2e8f0" strokeWidth="1.5" />

                      {/* Area beneath curves */}
                      <path d="M 50 170 L 50 150 L 120 120 L 190 60 L 260 50 L 330 80 L 400 90 L 470 110 L 470 170 Z" fill="url(#fastestGrad)" />
                      <path d="M 50 170 L 50 140 L 120 145 L 190 142 L 260 135 L 330 142 L 400 145 L 470 140 L 470 170 Z" fill="url(#cleanGrad)" />

                      {/* Grid Y Axis */}
                      <text x="15" y="25" fill="#94a3b8" fontSize="10" className="font-bold">200 AQI</text>
                      <text x="15" y="75" fill="#94a3b8" fontSize="10" className="font-bold">150 AQI</text>
                      <text x="15" y="125" fill="#94a3b8" fontSize="10" className="font-bold">100 AQI</text>
                      <text x="20" y="175" fill="#94a3b8" fontSize="10" className="font-bold">50 AQI</text>

                      {/* Line Paths */}
                      <path d="M 50 150 L 120 120 L 190 60 L 260 50 L 330 80 L 400 90 L 470 110" fill="none" stroke="#ef4444" strokeWidth="3" strokeLinecap="round" />
                      <path d="M 50 140 L 120 145 L 190 142 L 260 135 L 330 142 L 400 145 L 470 140" fill="none" stroke="#10b981" strokeWidth="3" strokeLinecap="round" />

                      <circle cx="260" cy="50" r="4.5" fill="#ef4444" stroke="#white" strokeWidth="1.5" />
                      <circle cx="260" cy="135" r="4.5" fill="#10b981" stroke="#white" strokeWidth="1.5" />

                      {/* Grid X Axis */}
                      <text x="50" y="195" fill="#64748b" fontSize="10" textAnchor="middle" className="font-bold">9:00 AM</text>
                      <text x="155" y="195" fill="#64748b" fontSize="10" textAnchor="middle" className="font-bold">12:00 PM</text>
                      <text x="260" y="195" fill="#64748b" fontSize="10" textAnchor="middle" className="font-bold">3:00 PM</text>
                      <text x="365" y="195" fill="#64748b" fontSize="10" textAnchor="middle" className="font-bold">6:00 PM</text>
                      <text x="470" y="195" fill="#64748b" fontSize="10" textAnchor="middle" className="font-bold">9:00 PM</text>
                    </svg>
                  </div>
                </div>

                {/* SVG Chart 2: Bar Chart */}
                <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm lg:col-span-5 space-y-6">
                  <div>
                    <h3 className="font-extrabold text-gray-900 text-base">Weekly Pollution Avoided</h3>
                    <p className="text-xs text-slate-400 leading-normal mt-0.5">
                      Percentage of ambient PM2.5 avoided per day by taking recommended paths.
                    </p>
                  </div>

                  <div>
                    <svg className="w-full h-56" viewBox="0 0 350 220" preserveAspectRatio="none">
                      <line x1="40" y1="30" x2="330" y2="30" stroke="#f1f5f9" strokeWidth="1" />
                      <line x1="40" y1="100" x2="330" y2="100" stroke="#f1f5f9" strokeWidth="1" />
                      <line x1="40" y1="170" x2="330" y2="170" stroke="#e2e8f0" strokeWidth="1.5" />

                      <rect x="65" y="135" width="26" height="35" rx="5" fill="#c8e6c9" />
                      <rect x="65" y="135" width="26" height="35" rx="5" fill="#4caf50" />
                      <text x="78" y="125" fill="#2e7d32" fontSize="9" textAnchor="middle" className="font-extrabold">25%</text>

                      <rect x="115" y="117" width="26" height="53" rx="5" fill="#c8e6c9" />
                      <rect x="115" y="117" width="26" height="53" rx="5" fill="#4caf50" />
                      <text x="128" y="107" fill="#2e7d32" fontSize="9" textAnchor="middle" className="font-extrabold">38%</text>

                      <rect x="165" y="107" width="26" height="63" rx="5" fill="#c8e6c9" />
                      <rect x="165" y="107" width="26" height="63" rx="5" fill="#4caf50" />
                      <text x="178" y="97" fill="#2e7d32" fontSize="9" textAnchor="middle" className="font-extrabold">45%</text>

                      <rect x="215" y="128" width="26" height="42" rx="5" fill="#c8e6c9" />
                      <rect x="215" y="128" width="26" height="42" rx="5" fill="#4caf50" />
                      <text x="228" y="118" fill="#2e7d32" fontSize="9" textAnchor="middle" className="font-extrabold">30%</text>

                      <rect x="265" y="89" width="26" height="81" rx="5" fill="#c8e6c9" />
                      <rect x="265" y="89" width="26" height="81" rx="5" fill="#2e7d32" />
                      <text x="278" y="79" fill="#1b5e20" fontSize="9" textAnchor="middle" className="font-extrabold">58%</text>

                      <text x="78" y="190" fill="#64748b" fontSize="10" textAnchor="middle" className="font-bold">Mon</text>
                      <text x="128" y="190" fill="#64748b" fontSize="10" textAnchor="middle" className="font-bold">Tue</text>
                      <text x="178" y="190" fill="#64748b" fontSize="10" textAnchor="middle" className="font-bold">Wed</text>
                      <text x="228" y="190" fill="#64748b" fontSize="10" textAnchor="middle" className="font-bold">Thu</text>
                      <text x="278" y="190" fill="#64748b" fontSize="10" textAnchor="middle" className="font-bold">Fri</text>
                    </svg>
                  </div>
                </div>

              </div>

            </div>
          </div>
        )}

        {/* Live Map & Route planner shared layouts */}
        {currentView !== 'dashboard' && currentView !== 'cpcb' && (
          <div className="flex-1 flex flex-col md:flex-row overflow-hidden relative">
            
            {/* Left controller panel */}
            <div className="w-full md:w-[420px] lg:w-[460px] bg-slate-50 border-r border-slate-200 flex flex-col overflow-y-auto z-[900] shadow-xl md:shadow-none">
              
              {/* Home/Landing view */}
              {currentView === 'landing' && (
                <div className="p-6 space-y-6 flex-1 flex flex-col">
                  <div>
                    <span className="inline-flex items-center gap-1 px-3 py-1 bg-primary/10 text-primary border border-primary/20 text-xs font-bold rounded-full">
                      📍 India Restricted Viewport
                    </span>
                    <h2 className="text-3xl font-black text-gray-900 tracking-tight leading-tight mt-3">
                      National AQI <br/>
                      <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary to-emerald-600">Observation Portal</span>
                    </h2>
                    <p className="text-gray-500 text-xs leading-relaxed mt-2">
                      Review air particulates in locked boundaries. Select visualization overlays and click map circles to inspect real-time safety advisories.
                    </p>
                  </div>

                  {/* Filter card */}
                  <div className="bg-white border border-slate-200 p-5 rounded-2xl space-y-4 shadow-sm">
                    <h4 className="font-extrabold text-sm text-gray-900">Map Filter Settings</h4>
                    
                    <div className="space-y-3.5">
                      <div>
                        <label className="text-[10px] text-gray-400 font-extrabold uppercase">State / Territory</label>
                        <select 
                          value={selectedState} 
                          onChange={(e) => setSelectedState(e.target.value)}
                          className="w-full mt-1 px-3 py-2 bg-slate-50 border rounded-xl text-sm font-semibold text-gray-700 focus:outline-none"
                        >
                          {states.map((st, i) => <option key={i} value={st}>{st}</option>)}
                        </select>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-[10px] text-gray-400 font-extrabold uppercase">Year</label>
                          <select 
                            value={selectedYear} 
                            onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                            className="w-full mt-1 px-3 py-2 bg-slate-50 border rounded-xl text-sm font-semibold text-gray-700 focus:outline-none"
                          >
                            {years.map((y, i) => <option key={i} value={y}>{y}</option>)}
                          </select>
                        </div>
                        <div>
                          <label className="text-[10px] text-gray-400 font-extrabold uppercase">Month</label>
                          <select 
                            value={selectedMonth} 
                            onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
                            className="w-full mt-1 px-3 py-2 bg-slate-50 border rounded-xl text-sm font-semibold text-gray-700 focus:outline-none"
                          >
                            {months.map((m, i) => <option key={i} value={m.val}>{m.name}</option>)}
                          </select>
                        </div>
                      </div>

                      {/* Map Mode selector buttons */}
                      <div>
                        <label className="text-[10px] text-gray-400 font-extrabold uppercase font-bold">Layer Overlay Style</label>
                        <div className="grid grid-cols-3 gap-1 mt-1.5 bg-slate-100 p-1 rounded-xl">
                          <button 
                            onClick={() => setMapMode('markers')}
                            className={`py-1.5 rounded-lg text-[10px] font-bold transition-all ${mapMode === 'markers' ? 'bg-white shadow-sm text-primary font-black' : 'text-slate-500'}`}
                          >
                            Markers
                          </button>
                          <button 
                            onClick={() => setMapMode('heatmap')}
                            className={`py-1.5 rounded-lg text-[10px] font-bold transition-all ${mapMode === 'heatmap' ? 'bg-white shadow-sm text-primary font-black' : 'text-slate-500'}`}
                          >
                            Heatmap
                          </button>
                          <button 
                            onClick={() => setMapMode('circles')}
                            className={`py-1.5 rounded-lg text-[10px] font-bold transition-all ${mapMode === 'circles' ? 'bg-white shadow-sm text-primary font-black' : 'text-slate-500'}`}
                          >
                            Circles
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Summary card */}
                  <div className="p-4 bg-slate-900 text-white rounded-2xl space-y-2 border shadow-inner mt-auto">
                    <h5 className="font-extrabold text-xs text-emerald-400 flex items-center gap-1.5">
                      <Icon name="shield" size={14} /> Filter Summary Output
                    </h5>
                    <div className="text-[11px] text-slate-300 leading-normal">
                      Currently rendering <b>{aqiRecords.length}</b> cities in <b>{selectedState}</b>. 
                      Average AQI for this scope is <b className="text-white">{stats.avgAqi} ({stats.level})</b>.
                    </div>
                  </div>
                </div>
              )}

              {/* Route planner comparisons */}
              {currentView === 'planner' && (
                <div className="flex flex-col h-full">
                  <div className="p-6 bg-white border-b border-slate-200 space-y-4 shadow-sm">
                    <h3 className="font-extrabold text-lg text-gray-900">Compare Route Exposure</h3>
                    
                    <div className="space-y-3">
                      <div className="relative">
                        <span className="absolute left-3 top-3.5 text-blue-500">
                          <Icon name="mapPin" className="w-4 h-4" size={16} />
                        </span>
                        <input 
                          type="text" 
                          placeholder="Enter Start City (e.g. Mumbai)..." 
                          value={startInput}
                          onChange={(e) => setStartInput(e.target.value)}
                          className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:border-primary transition-all text-gray-800"
                        />
                      </div>
                      <div className="relative">
                        <span className="absolute left-3 top-3.5 text-red-500">
                          <Icon name="mapPin" className="w-4 h-4" size={16} />
                        </span>
                        <input 
                          type="text" 
                          placeholder="Enter Destination (e.g. Pune)..." 
                          value={destInput}
                          onChange={(e) => setDestInput(e.target.value)}
                          className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:border-primary transition-all text-gray-800"
                        />
                      </div>
                      <button 
                        onClick={() => findRoutes(startInput, destInput)}
                        className="w-full bg-primary hover:bg-primary-dark transition-all text-white font-bold py-2.5 rounded-xl text-sm flex items-center justify-center gap-2"
                      >
                        {isRouteLoading ? <Icon name="refresh" className="w-4 h-4 animate-spin" size={16} /> : 'Find Best Route'}
                      </button>
                    </div>
                  </div>

                  {/* Route planning list */}
                  <div className="flex-1 p-6 space-y-5">
                    {routeCityData && routeCityData.routes ? (
                      <div className="space-y-4">
                        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Available Options</h4>
                        
                        <div 
                          onClick={() => setSelectedRouteKey('cleanest')}
                          className={`p-4 bg-white border rounded-xl transition-all duration-300 cursor-pointer ${selectedRouteKey === 'cleanest' ? 'border-emerald-500 ring-2 ring-emerald-500/10 shadow-md' : 'border-slate-200'}`}
                        >
                          <div className="flex justify-between items-start mb-2">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-500 text-white text-[10px] font-bold rounded">
                              Recommended Cleanest Route ⭐
                            </span>
                            <span className="font-extrabold text-emerald-600 text-sm">Low Exposure</span>
                          </div>
                          <div className="flex justify-between items-baseline">
                            <div className="font-extrabold text-2xl text-gray-900">
                              {routeCityData.routes.cleanest.duration}
                              <span className="text-xs text-gray-500 font-medium ml-1">({routeCityData.routes.cleanest.distance})</span>
                            </div>
                            <div className="text-right">
                              <div className="text-xs text-gray-400 font-medium">Avg AQI</div>
                              <div className="font-bold text-emerald-600">{routeCityData.routes.cleanest.avg_aqi}</div>
                            </div>
                          </div>
                        </div>

                        <div 
                          onClick={() => setSelectedRouteKey('fastest')}
                          className={`p-4 bg-white border rounded-xl transition-all duration-300 cursor-pointer ${selectedRouteKey === 'fastest' ? 'border-red-500 ring-2 ring-red-500/10 shadow-md' : 'border-slate-200'}`}
                        >
                          <div className="flex justify-between items-start mb-2">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-slate-200 text-slate-700 text-[10px] font-bold rounded">
                              💨 Standard Highway Route
                            </span>
                            <span className="font-extrabold text-red-600 text-sm">{routeCityData.routes.fastest.exposure} Exposure</span>
                          </div>
                          <div className="flex justify-between items-baseline">
                            <div className="font-extrabold text-2xl text-gray-900">
                              {routeCityData.routes.fastest.duration}
                              <span className="text-xs text-gray-500 font-medium ml-1">({routeCityData.routes.fastest.distance})</span>
                            </div>
                            <div className="text-right">
                              <div className="text-xs text-gray-400 font-medium">Avg AQI</div>
                              <div className="font-bold text-red-500">{routeCityData.routes.fastest.avg_aqi}</div>
                            </div>
                          </div>
                        </div>

                        {!isNavigating ? (
                          <button 
                            onClick={startNavigation}
                            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-xl text-sm flex items-center justify-center gap-2 shadow-lg transition-all"
                          >
                            <Icon name="navigation" className="w-4 h-4 text-white" size={16} /> Start Eco-Navigation
                          </button>
                        ) : (
                          <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-xl space-y-3">
                            <div className="flex items-center justify-between">
                              <div className="text-xs font-bold text-emerald-800 flex items-center gap-1.5">
                                <span className="relative flex h-2 w-2">
                                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                                </span>
                                Active Simulation Driving
                              </div>
                              <button onClick={skipNavigation} className="text-xs font-bold text-emerald-700 hover:underline">
                                Skip to End
                              </button>
                            </div>
                            <div className="w-full bg-emerald-200 h-2.5 rounded-full overflow-hidden">
                              <div 
                                className="bg-emerald-600 h-full transition-all duration-300"
                                style={{ width: `${(navIndex / routeCityData.routes[selectedRouteKey].coordinates.length) * 100}%` }}
                              ></div>
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-4 flex-1 flex flex-col justify-between">
                        <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-sm text-center py-6 space-y-3">
                          <div className="bg-slate-50 p-3 rounded-full w-fit mx-auto text-slate-400"><Icon name="mapPin" size={24} /></div>
                          <h5 className="font-bold text-gray-800 text-xs">Simulate Eco-Routing</h5>
                          <p className="text-[11px] text-gray-400 leading-normal max-w-[220px] mx-auto">
                            Compare standard highways vs recommended clean air detours in India.
                          </p>
                        </div>

                        {/* Presets card */}
                        <div className="bg-white border border-slate-200 p-4 rounded-2xl space-y-2">
                          <h5 className="text-[10px] text-gray-400 font-extrabold uppercase">Preset Travel Corridors</h5>
                          {window.CITY_PRESETS.map((p, idx) => (
                            <div 
                              key={idx}
                              onClick={() => loadPresetRoute(p)}
                              className="p-3 border hover:border-emerald-400 rounded-xl transition-all cursor-pointer flex justify-between items-center group bg-slate-50/50"
                            >
                              <div>
                                <div className="font-bold text-xs text-gray-800">{p.name}</div>
                                <div className="text-[9px] text-gray-400">{p.start.split(',')[0]} → {p.destination.split(',')[0]}</div>
                              </div>
                              <Icon name="chevronRight" className="text-slate-400 group-hover:text-emerald-500 transition-colors" size={14} />
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Map Frame Half */}
            <div className="flex-1 h-[400px] md:h-full relative overflow-hidden">
              
              {/* Active navigation overlay */}
              {isNavigating && routeCityData && (
                <div className="absolute top-4 left-4 z-[990] flex flex-col gap-3 w-80 max-w-full">
                  <div className="bg-white/95 backdrop-blur border border-slate-200 p-4 rounded-xl shadow-lg flex items-center gap-4">
                    <div className="text-center bg-slate-50 p-2.5 rounded-lg border">
                      <div className="text-[10px] text-gray-400 font-bold uppercase">Live AQI</div>
                      <div className={`text-2xl font-black ${getAqiDetails(currentAqi).color.split(' ')[0]}`}>{currentAqi}</div>
                    </div>
                    <div className="flex-1">
                      <h5 className="font-bold text-gray-800 text-xs flex items-center gap-1.5">
                        🤖 Vayusutra AI Monitor
                      </h5>
                      <p className="text-[10px] text-gray-500 mt-0.5">Particulates level calculation...</p>
                    </div>
                  </div>

                  {aiTip && (
                    <div className="bg-slate-900/95 text-white p-4 rounded-xl shadow-xl space-y-3 border border-slate-700/50">
                      <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
                        <span className="p-1.5 bg-emerald-500/10 rounded-lg text-emerald-400"><Icon name="brain" className="w-4 h-4" size={16} /></span>
                        <div>
                          <h4 className="font-bold text-xs text-slate-100">Vayusutra Advisor</h4>
                          <p className="text-[9px] text-slate-400 -mt-0.5">Gemini Advisory</p>
                        </div>
                      </div>
                      <p className="text-[11px] text-slate-300 leading-relaxed">{aiTip.summary}</p>
                      <div className="space-y-1.5 pt-1">
                        {aiTip.recommendations.map((rec, i) => (
                          <div key={i} className="flex items-start gap-2 text-[10px] text-slate-300">
                            <span className="text-emerald-400 mt-0.5"><Icon name="check" className="w-3 h-3" size={12} /></span>
                            <span>{rec}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Map Target Dom */}
              <div id="map-container" className="w-full h-full"></div>

              {/* High-contrast Legend overlay (Bottom Right) */}
              <div className="absolute bottom-4 right-4 z-[990] bg-white/95 backdrop-blur border border-slate-200 p-4 rounded-2xl shadow-xl w-56 space-y-2">
                <h5 className="font-extrabold text-[10px] text-gray-800 border-b pb-1 mb-2 tracking-wide uppercase font-bold">Air Quality Index (AQI)</h5>
                <div className="space-y-2 text-[9px] font-extrabold text-gray-600">
                  <div className="flex items-center gap-2.5">
                    <span className="w-3.5 h-3.5 bg-[#00C853] rounded border border-white shadow-sm"></span>
                    <span>0 – 50: Good</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="w-3.5 h-3.5 bg-[#FFD600] rounded border border-white shadow-sm"></span>
                    <span>51 – 100: Moderate</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="w-3.5 h-3.5 bg-[#FF9100] rounded border border-white shadow-sm"></span>
                    <span>101 – 150: Poor</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="w-3.5 h-3.5 bg-[#FF3D00] rounded border border-white shadow-sm"></span>
                    <span>151 – 200: Unhealthy</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="w-3.5 h-3.5 bg-[#D50000] rounded border border-white shadow-sm"></span>
                    <span>201 – 300: Very Poor</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="w-3.5 h-3.5 bg-[#8E24AA] rounded border border-white shadow-sm"></span>
                    <span>301 – 400: Severe</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="w-3.5 h-3.5 bg-[#4A148C] rounded border border-white shadow-sm"></span>
                    <span>401+: Hazardous</span>
                  </div>
                </div>
              </div>

            </div>
          </div>
        )}

      </main>

      {/* TRIP COMPLETED MODAL */}
      {showSummaryModal && routeCityData && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center z-[2000] p-4">
          <div className="bg-white rounded-3xl w-full max-w-[500px] overflow-hidden shadow-2xl border flex flex-col">
            
            <div className="bg-gradient-to-br from-emerald-600 to-teal-700 p-6 text-white text-center space-y-1 relative">
              <div className="mx-auto bg-white/20 w-12 h-12 rounded-full flex items-center justify-center text-white backdrop-blur mb-2 border border-white/10">
                <Icon name="shield" className="w-6 h-6" size={24} />
              </div>
              <h3 className="font-extrabold text-2xl tracking-tight">Trip Completed!</h3>
              <p className="text-emerald-100 text-xs font-semibold">Thank you for traveling cleaner with Vayusutra</p>
            </div>

            <div className="p-6 md:p-8 space-y-6 flex-1 max-h-[500px] overflow-y-auto">
              
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-slate-50 rounded-2xl border text-center space-y-1">
                  <div className="text-[10px] text-gray-400 font-extrabold uppercase">Distance</div>
                  <div className="text-xl font-extrabold text-gray-900">
                    {routeCityData.routes[selectedRouteKey].distance}
                  </div>
                </div>
                <div className="p-4 bg-slate-50 rounded-2xl border text-center space-y-1">
                  <div className="text-[10px] text-gray-400 font-extrabold uppercase">Time</div>
                  <div className="text-xl font-extrabold text-gray-900">
                    {routeCityData.routes[selectedRouteKey].duration}
                  </div>
                </div>
              </div>

              <div className="bg-emerald-50 border border-emerald-100 p-5 rounded-2xl flex items-center justify-between gap-4">
                <div className="space-y-1.5 flex-1">
                  <span className="text-[10px] text-emerald-800 font-bold uppercase tracking-wide bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/10">
                    Wow Outcomes
                  </span>
                  <h4 className="font-black text-gray-900 text-base">Cleaner Route Chosen</h4>
                  <p className="text-xs text-gray-600 leading-normal">
                    Estimated particulate PM2.5 exposure reduced significantly compared to the highway route.
                  </p>
                </div>
                
                <div className="text-center bg-white border border-emerald-200/50 p-4 rounded-xl shadow-sm min-w-[100px]">
                  <div className="text-[9px] text-gray-400 font-extrabold uppercase">Reduced</div>
                  <div className="text-3xl font-black text-emerald-600">41%</div>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="font-bold text-xs text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Icon name="brain" className="w-3.5 h-3.5" size={14} /> AI Health Assessment Tip
                </h4>
                <div className="p-4 bg-slate-900 text-slate-100 rounded-2xl leading-relaxed text-xs space-y-2 border">
                  <p className="font-semibold text-[#00C853] font-bold">Today's air quality was poor along some stretches.</p>
                  <p className="text-slate-300 leading-relaxed text-[11px]">
                    Avoid prolonged outdoor exercises like jogging this evening near heavy highway corridors. Consider staying closer to regional park areas where AQI levels remain stable below 70.
                  </p>
                </div>
              </div>

              <div className="bg-slate-50 border p-4 rounded-2xl text-[10px] text-slate-500 flex items-start gap-2.5 leading-normal">
                <span className="text-primary mt-0.5">
                  <Icon name="sparkles" className="w-4 h-4" size={16} />
                </span>
                <span>
                  Leverages directions and real-time overlays designed for <b>Google Maps API</b> and <b>Gemini Flash</b> to deliver safety navigation.
                </span>
              </div>
            </div>

            <div className="bg-slate-50 px-6 py-4 border-t flex justify-end">
              <button 
                onClick={() => setShowSummaryModal(false)}
                className="bg-primary hover:bg-primary-dark text-white font-bold text-sm px-6 py-2.5 rounded-xl transition-all shadow-md shadow-primary/10"
              >
                Close Report
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

// Render App
const rootElement = document.getElementById("root");
const root = ReactDOM.createRoot(rootElement);
root.render(<App />);
