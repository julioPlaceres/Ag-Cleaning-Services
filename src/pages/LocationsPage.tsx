import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { MapPin, Phone, Search, WifiOff, ArrowRight } from 'lucide-react';
import { getLocations, subscribeDataChanges } from '../services/dataService';
import { BUSINESS_INFO, SEED_LOCATIONS } from '../services/seedData';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

interface LocationItem {
  id: string;
  name: string;
  county?: string;
  zip?: string;
  lat: number;
  lng: number;
  notes?: string;
}

function createPinIcon(isActive: boolean) {
  const fill = isActive ? '#FF49B8' : '#38B6FF';
  const size = isActive ? 38 : 32;
  return L.divIcon({
    className: 'ag-map-pin',
    html: `<div style="display:flex;align-items:center;justify-content:center;width:${size}px;height:${size}px;">
      <svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${fill}" stroke="#0F172A" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" style="filter:drop-shadow(0 3px 5px rgba(15,23,42,0.28));">
        <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/>
        <circle cx="12" cy="10" r="3" fill="#FFFFFF" stroke="#0F172A" stroke-width="1.4"/>
      </svg>
    </div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size],
    popupAnchor: [0, -size + 4],
  });
}

const MapFocusController: React.FC<{
  selected: LocationItem | null;
  markerRefs: React.MutableRefObject<Record<string, L.Marker | null>>;
}> = ({ selected, markerRefs }) => {
  const map = useMap();

  useEffect(() => {
    if (!selected) return;
    map.flyTo([selected.lat, selected.lng], 12, { duration: 0.75 });
    const marker = markerRefs.current[selected.id];
    if (marker) {
      window.setTimeout(() => {
        marker.openPopup();
      }, 250);
    }
  }, [selected, map, markerRefs]);

  return null;
};

export const LocationsPage: React.FC = () => {
  const isOnline = useOnlineStatus();
  const [locations, setLocations] = useState<LocationItem[]>(SEED_LOCATIONS);
  const [selectedId, setSelectedId] = useState<string>(SEED_LOCATIONS[0]?.id || '');
  const [searchQuery, setSearchQuery] = useState('');
  const markerRefs = useRef<Record<string, L.Marker | null>>({});

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const data = await getLocations();
        if (mounted && Array.isArray(data)) {
          setLocations(data);
          setSelectedId((prev) =>
            data.length > 0 && !data.some((l: LocationItem) => l.id === prev)
              ? data[0].id
              : prev
          );
        }
      } catch (err) {
        console.error('Could not load locations:', err);
      }
    };
    load();
    const unsub = subscribeDataChanges((scope: string) => {
      if (scope === 'locations') load();
    });
    return () => {
      mounted = false;
      unsub();
    };
  }, []);

  const filteredLocations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return locations;
    return locations.filter(
      (loc) =>
        loc.name.toLowerCase().includes(q) ||
        (loc.county || '').toLowerCase().includes(q) ||
        (loc.zip || '').toLowerCase().includes(q)
    );
  }, [locations, searchQuery]);

  const selectedLocation =
    locations.find((l) => l.id === selectedId) || filteredLocations[0] || null;

  const syracuseCenter: [number, number] = [43.095, -76.125];

  return (
    <div className="mx-auto w-full max-w-6xl min-w-0 px-4 py-10 sm:px-6 lg:py-14">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="min-w-0 max-w-2xl">
          <p className="text-sm font-semibold text-[#0284C7]">Syracuse &amp; Upstate NY Coverage</p>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-[#111827] sm:text-4xl">
            Service Locations
          </h1>
          <p className="mt-2 text-base text-[#4B5563]">
            Select any town below to focus the interactive map and review local availability.
          </p>
        </div>
        <Link
          to="/calculator"
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#38B6FF] px-5 py-2.5 text-sm font-bold text-[#0F172A] hover:bg-[#22a8f5] transition-colors whitespace-nowrap shrink-0"
        >
          Get an Estimate
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      {/* Split-Screen Desktop / Stacked Mobile */}
      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        {/* Left Sidebar List */}
        <aside className="flex min-w-0 flex-col rounded-2xl border border-slate-200/80 bg-white shadow-xs lg:col-span-5 lg:max-h-[600px]">
          <div className="border-b border-slate-200 p-4">
            <label htmlFor="location-search" className="sr-only">
              Search service areas
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="location-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter by town, county, or ZIP..."
                className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] py-2.5 pl-10 pr-3.5 text-sm text-[#111827] focus:border-[#38B6FF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#38B6FF]/30"
              />
            </div>
            <p className="mt-2 text-xs text-[#4B5563]">
              Showing {filteredLocations.length} of {locations.length} active service areas
            </p>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 p-2">
            {filteredLocations.length === 0 ? (
              <p className="p-6 text-center text-sm text-[#4B5563]">
                No service areas match &ldquo;{searchQuery}&rdquo;. Call{' '}
                <a href={BUSINESS_INFO.phoneHref} className="font-semibold text-[#0284C7] underline">
                  {BUSINESS_INFO.phone}
                </a>{' '}
                to check custom travel availability.
              </p>
            ) : (
              filteredLocations.map((loc) => {
                const active = selectedLocation?.id === loc.id;
                return (
                  <button
                    key={loc.id}
                    type="button"
                    onClick={() => setSelectedId(loc.id)}
                    aria-pressed={active}
                    className={`w-full rounded-xl p-3.5 text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#38B6FF]/15 text-[#111827]'
                        : 'hover:bg-slate-50 text-[#111827]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                            active
                              ? 'bg-[#FF49B8] text-white'
                              : 'bg-[#38B6FF]/20 text-[#0284C7]'
                          }`}
                        >
                          <MapPin className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <p className="font-display text-base font-bold text-[#111827] break-words">
                            {loc.name}, NY
                          </p>
                          <p className="text-xs text-[#4B5563] break-words">
                            {[loc.county, loc.zip].filter(Boolean).join(' · ')}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 text-[11px] sm:text-xs font-medium text-[#4B5563] tabular-nums">
                        {loc.lat.toFixed(2)}, {loc.lng.toFixed(2)}
                      </span>
                    </div>
                    {loc.notes && (
                      <p className="mt-2 pl-10 text-xs leading-relaxed text-[#4B5563] break-words">
                        {loc.notes}
                      </p>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* Right Interactive Leaflet Map (with Graceful Offline Fallback) */}
        <div className="min-w-0 lg:col-span-7">
          {!isOnline ? (
            <div
              data-testid="offline-locations-fallback"
              className="flex h-full min-h-[420px] flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8"
            >
              <div>
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-800">
                  <WifiOff className="h-5 w-5" aria-hidden="true" />
                </div>
                <h2 className="mt-4 font-display text-2xl font-bold text-[#111827]">
                  Map tiles unavailable offline
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">
                  Your device is currently offline, so OpenStreetMap tiles cannot be loaded. Your full cached list of Syracuse &amp; Upstate NY service areas remains ready below:
                </p>

                <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {locations.map((loc) => (
                    <div
                      key={loc.id}
                      className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3"
                    >
                      <p className="font-display text-sm font-bold text-[#111827]">
                        {loc.name}, NY
                      </p>
                      <p className="mt-0.5 text-xs text-[#4B5563]">{loc.zip || loc.county}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-5">
                <a
                  href={BUSINESS_INFO.phoneHref}
                  className="inline-flex items-center gap-2 text-sm font-bold text-[#0284C7]"
                >
                  <Phone className="h-4 w-4 text-[#FF49B8]" aria-hidden="true" />
                  Call {BUSINESS_INFO.phone}
                </a>
                <Link
                  to="/calculator"
                  className="inline-flex min-h-[44px] items-center rounded-xl bg-[#38B6FF] px-4 py-2 text-sm font-bold text-[#0F172A]"
                >
                  Open Offline Calculator
                </Link>
              </div>
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
              <div className="h-[420px] w-full lg:h-[600px]" data-testid="locations-map">
                <MapContainer
                  center={syracuseCenter}
                  zoom={10}
                  scrollWheelZoom={true}
                  className="h-full w-full"
                >
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  <MapFocusController selected={selectedLocation} markerRefs={markerRefs} />
                  {locations.map((loc) => {
                    const active = selectedLocation?.id === loc.id;
                    return (
                      <Marker
                        key={loc.id}
                        position={[loc.lat, loc.lng]}
                        icon={createPinIcon(active)}
                        ref={(ref) => {
                          markerRefs.current[loc.id] = ref;
                        }}
                        eventHandlers={{
                          click: () => setSelectedId(loc.id),
                        }}
                      >
                        <Popup>
                          <div className="min-w-[180px] py-1">
                            <p className="font-display text-sm font-bold text-[#111827]">
                              {loc.name}, NY
                            </p>
                            <p className="mt-0.5 text-xs text-[#4B5563]">
                              {[loc.county, loc.zip].filter(Boolean).join(' · ')}
                            </p>
                            {loc.notes && (
                              <p className="mt-1.5 text-xs text-[#4B5563]">{loc.notes}</p>
                            )}
                            <Link
                              to="/calculator"
                              className="mt-2 inline-block text-xs font-bold text-[#0284C7] hover:underline"
                            >
                              Get an estimate in {loc.name} →
                            </Link>
                          </div>
                        </Popup>
                      </Marker>
                    );
                  })}
                </MapContainer>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
