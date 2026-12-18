import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPin, Search, List, Map as MapIcon, Navigation, Building2, Droplet, ShieldCheck } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { apiRequest } from '../services/apiClient';
import { offlineCache } from '../services/offlineCache';

interface HospitalMarker {
  id: number;
  name: string;
  city: string;
  district: string;
  pinCode: string;
  emergencyPhone: string;
  government: boolean;
  verificationStatus: string;
  latitude?: number;
  longitude?: number;
  distanceKm?: number;
  lastUpdatedAt: string;
}

interface BloodBankMarker {
  id: number;
  name: string;
  city: string;
  district: string;
  pinCode: string;
  contactPhone: string;
  government: boolean;
  verificationStatus: string;
  latitude?: number;
  longitude?: number;
  distanceKm?: number;
  lastStockConfirmedAt?: string;
  confirmedAvailableUnits?: Record<string, number>;
}

export const BloodLocatorPage: React.FC = () => {
  const { t, formatDateTime } = useI18n();
  const [query, setQuery] = useState('');
  const [viewMode, setViewMode] = useState<'BOTH' | 'MAP' | 'LIST'>('BOTH');
  const [hospitals, setHospitals] = useState<HospitalMarker[]>([]);
  const [bloodBanks, setBloodBanks] = useState<BloodBankMarker[]>([]);
  const [donorSummary, setDonorSummary] = useState<Record<string, number>>({});
  const [userCoords, setUserCoords] = useState<{ lat: number; lon: number } | null>(null);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);

  const fetchLocatorData = async (q = query, coords = userCoords) => {
    if (!navigator.onLine) {
      setHospitals(offlineCache.getCachedHospitals().items as HospitalMarker[]);
      return;
    }
    const qs = new URLSearchParams();
    if (q.trim()) qs.set('query', q.trim());
    if (coords) {
      qs.set('lat', String(coords.lat));
      qs.set('lon', String(coords.lon));
    }
    try {
      const [h, b, d] = await Promise.all([
        apiRequest<HospitalMarker[]>(`/locator/hospitals?${qs.toString()}`),
        apiRequest<BloodBankMarker[]>(`/locator/blood-banks?${qs.toString()}`),
        apiRequest<{ verifiedAvailableByBloodGroup: Record<string, number> }>('/locator/verified-donors-summary'),
      ]);
      setHospitals(h);
      setBloodBanks(b);
      setDonorSummary(d.verifiedAvailableByBloodGroup || {});
      offlineCache.saveHospitals(h);
    } catch {
      setHospitals(offlineCache.getCachedHospitals().items as HospitalMarker[]);
    }
  };

  useEffect(() => {
    void fetchLocatorData('', null);
  }, []);

  useEffect(() => {
    if (!mapContainerRef.current || viewMode === 'LIST') return;
    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current).setView([17.385, 78.4867], 11);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
      }).addTo(map);
      markersLayerRef.current = L.layerGroup().addTo(map);
      mapInstanceRef.current = map;
    }

    const layer = markersLayerRef.current;
    if (!layer) return;
    layer.clearLayers();

    hospitals.forEach((h) => {
      if (h.latitude && h.longitude) {
        L.circleMarker([h.latitude, h.longitude], {
          radius: 9,
          color: '#0284c7',
          fillColor: '#0284c7',
          fillOpacity: 0.85,
        })
          .bindPopup(`<strong>${h.name}</strong><br/>${h.city}, ${h.district}<br/>Tel: ${h.emergencyPhone}`)
          .addTo(layer);
      }
    });

    bloodBanks.forEach((b) => {
      if (b.latitude && b.longitude) {
        L.circleMarker([b.latitude, b.longitude], {
          radius: 9,
          color: '#c8102e',
          fillColor: '#c8102e',
          fillOpacity: 0.85,
        })
          .bindPopup(`<strong>${b.name}</strong><br/>${b.city}, ${b.district}<br/>Tel: ${b.contactPhone}`)
          .addTo(layer);
      }
    });
  }, [hospitals, bloodBanks, viewMode]);

  const handleUseLocation = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition((pos) => {
      const coords = { lat: pos.coords.latitude, lon: pos.coords.longitude };
      setUserCoords(coords);
      mapInstanceRef.current?.setView([coords.lat, coords.lon], 12);
      void fetchLocatorData(query, coords);
    });
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white flex items-center gap-2">
          <MapPin className="h-8 w-8 text-blood-600" />
          <span>{t('nav.locator')}</span>
        </h1>
        <div className="flex gap-2">
          <button type="button" onClick={() => setViewMode('BOTH')} className={`rounded-xl px-3 py-2 text-xs font-bold ${viewMode === 'BOTH' ? 'bg-blood-600 text-white' : 'border'}`}>Map + List</button>
          <button type="button" onClick={() => setViewMode('MAP')} className={`inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-bold ${viewMode === 'MAP' ? 'bg-blood-600 text-white' : 'border'}`}><MapIcon className="h-4 w-4" />Map</button>
          <button type="button" onClick={() => setViewMode('LIST')} className={`inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-bold ${viewMode === 'LIST' ? 'bg-blood-600 text-white' : 'border'}`}><List className="h-4 w-4" />List</button>
        </div>
      </div>

      {/* Search by City / District / PIN + GPS Consent */}
      <div className="lb-card rounded-2xl border border-slate-200 bg-white p-4 flex flex-wrap gap-3 dark:border-slate-700 dark:bg-slate-900">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by City, District, Hospital, or PIN code..."
          className="flex-1 min-w-[220px] rounded-xl border p-3 dark:bg-slate-800"
        />
        <button type="button" onClick={() => void fetchLocatorData(query, userCoords)} className="lb-touch-target inline-flex items-center gap-2 rounded-xl bg-blood-600 px-5 py-3 font-bold text-white">
          <Search className="h-5 w-5" />
          <span>{t('common.search')}</span>
        </button>
        <button type="button" onClick={handleUseLocation} className="lb-touch-target inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-3 font-bold text-white">
          <Navigation className="h-4 w-4" />
          <span>Near Me</span>
        </button>
      </div>

      {/* Verified Donor Summary (No Fabricated Locations or Exposed Phones) */}
      <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-4 text-xs font-bold text-emerald-950 dark:bg-emerald-950/30 dark:text-emerald-100">
        <div className="flex flex-wrap items-center gap-3">
          <ShieldCheck className="h-5 w-5 text-humanity-600 shrink-0" />
          <span>Verified Available Donors (Privacy Protected):</span>
          {Object.entries(donorSummary).length === 0 ? (
            <span>0 verified available donors currently listed.</span>
          ) : (
            Object.entries(donorSummary).map(([bg, count]) => (
              <span key={bg} className="rounded-full bg-white px-2.5 py-0.5 text-blood-700 shadow-sm">
                {bg.replace('_POS', '+').replace('_NEG', '-')}: {count}
              </span>
            ))
          )}
        </div>
      </div>

      {/* OpenStreetMap Leaflet Container */}
      {viewMode !== 'LIST' && (
        <div className="overflow-hidden rounded-3xl border-2 border-slate-300 shadow-md dark:border-slate-700">
          <div ref={mapContainerRef} className="h-80 w-full bg-slate-100" aria-label="OpenStreetMap Verified Blood Locator" />
        </div>
      )}

      {/* List View: Verified Hospitals & Licensed Blood Banks */}
      {viewMode !== 'MAP' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <section className="lb-card rounded-2xl border border-slate-200 bg-white p-5 space-y-3 dark:border-slate-700 dark:bg-slate-900">
            <h2 className="text-lg font-black flex items-center gap-2">
              <Building2 className="h-5 w-5 text-sky-600" />
              <span>Verified Hospitals ({hospitals.length})</span>
            </h2>
            {hospitals.map((h) => (
              <div key={h.id} className="rounded-xl border border-slate-200 p-3.5 text-sm dark:border-slate-700">
                <div className="flex justify-between gap-2 font-black">
                  <span>{h.name}</span>
                  {h.distanceKm != null && <span className="text-sky-700">{h.distanceKm} km</span>}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300">{h.city}, {h.district} - {h.pinCode} • Tel: {h.emergencyPhone}</p>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                  <span>{h.verificationStatus} • Updated {formatDateTime(h.lastUpdatedAt)}</span>
                  {h.latitude && h.longitude && (
                    <a
                      href={`https://www.openstreetmap.org/directions?to=${h.latitude}%2C${h.longitude}`}
                      target="_blank"
                      rel="noreferrer"
                      className="font-bold text-sky-700 underline"
                    >
                      OSM Directions
                    </a>
                  )}
                </div>
              </div>
            ))}
          </section>

          <section className="lb-card rounded-2xl border border-slate-200 bg-white p-5 space-y-3 dark:border-slate-700 dark:bg-slate-900">
            <h2 className="text-lg font-black flex items-center gap-2">
              <Droplet className="h-5 w-5 text-blood-600" />
              <span>Licensed Blood Banks ({bloodBanks.length})</span>
            </h2>
            {bloodBanks.map((b) => (
              <div key={b.id} className="rounded-xl border border-slate-200 p-3.5 text-sm dark:border-slate-700">
                <div className="flex justify-between gap-2 font-black">
                  <span>{b.name}</span>
                  {b.distanceKm != null && <span className="text-blood-700">{b.distanceKm} km</span>}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300">{b.city}, {b.district} - {b.pinCode} • Tel: {b.contactPhone}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {b.confirmedAvailableUnits &&
                    Object.entries(b.confirmedAvailableUnits).map(([bg, u]) => (
                      <span key={bg} className="rounded-md bg-blood-50 px-2 py-0.5 text-xs font-black text-blood-800">
                        {bg.replace('_POS', '+').replace('_NEG', '-')}: {u} unit(s)
                      </span>
                    ))}
                </div>
                <p className="mt-1.5 text-[11px] text-slate-500">
                  {b.verificationStatus} • Stock Confirmed: {b.lastStockConfirmedAt ? formatDateTime(b.lastStockConfirmedAt) : 'Not yet confirmed'}
                </p>
              </div>
            ))}
          </section>
        </div>
      )}
    </div>
  );
};
