import React, { useEffect, useState } from 'react';
import { PackageCheck, ThermometerSnowflake, AlertTriangle, ArrowLeftRight, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useI18n } from '../i18n/I18nContext';
import { apiRequest } from '../services/apiClient';

interface InventoryUnit {
  id: number;
  bagCode: string;
  qrPayload: string;
  bloodGroup: string;
  componentCode: string;
  unitsAvailable: number;
  status: string;
  expiresAt: string;
}

export const BloodBankDashboardPage: React.FC = () => {
  const { t } = useI18n();
  const [bank, setBank] = useState<Record<string, unknown> | null>(null);
  const [inventory, setInventory] = useState<InventoryUnit[]>([]);
  const [expiringSoon, setExpiringSoon] = useState<InventoryUnit[]>([]);
  const [coldLogs, setColdLogs] = useState<Array<{ id: number; storageUnitCode: string; temperatureCelsius: number; alertTriggered: boolean; recordedAt: string }>>([]);
  const [recalls, setRecalls] = useState<Array<{ id: number; bagCode: string; reason: string; recallStatus: string }>>([]);

  const [bagGroup, setBagGroup] = useState('O_POS');
  const [bagComponent, setBagComponent] = useState('WHOLE_BLOOD');
  const [bagUnits, setBagUnits] = useState(1);
  const [expiresAt, setExpiresAt] = useState(() => new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10));

  const [fridgeCode, setFridgeCode] = useState('FRIDGE-A1');
  const [tempC, setTempC] = useState('4.0');
  const [recallBag, setRecallBag] = useState('');
  const [recallReason, setRecallReason] = useState('');

  const [name, setName] = useState('');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [district, setDistrict] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [contactPhone, setContactPhone] = useState('');

  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const loadBank = async () => {
    try {
      const data = await apiRequest<{
        bloodBank: Record<string, unknown>;
        inventory: InventoryUnit[];
        expiringSoon: InventoryUnit[];
        coldChainLogs: typeof coldLogs;
        recalls: typeof recalls;
      }>('/blood-banks/me');
      setBank(data.bloodBank && Object.keys(data.bloodBank).length ? data.bloodBank : null);
      setInventory(data.inventory || []);
      setExpiringSoon(data.expiringSoon || []);
      setColdLogs(data.coldChainLogs || []);
      setRecalls(data.recalls || []);
    } catch {
      // handled gracefully
    }
  };

  useEffect(() => {
    void loadBank();
  }, []);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiRequest('/blood-banks/register', {
      method: 'POST',
      body: JSON.stringify({ name, licenseNumber, address, city, district, pinCode, contactPhone }),
    });
    setMsg('Blood Bank registered for Admin license verification.');
    await loadBank();
  };

  const handleAddUnit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    try {
      await apiRequest('/blood-banks/inventory', {
        method: 'POST',
        body: JSON.stringify({ bloodGroup: bagGroup, componentCode: bagComponent, unitsAvailable: bagUnits, expiresAt }),
      });
      setMsg('Confirmed blood unit added with QR traceability.');
      await loadBank();
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : 'Unable to add unit');
    }
  };

  const handleColdChain = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiRequest('/blood-banks/cold-chain', {
      method: 'POST',
      body: JSON.stringify({ storageUnitCode: fridgeCode, temperatureCelsius: Number(tempC) }),
    });
    await loadBank();
  };

  const handleRecall = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiRequest('/blood-banks/recalls', {
      method: 'POST',
      body: JSON.stringify({ bagCode: recallBag, reason: recallReason }),
    });
    setRecallBag('');
    setRecallReason('');
    await loadBank();
  };

  const handleReserve = async (bagCode: string) => {
    await apiRequest(`/blood-banks/inventory/${bagCode}/reserve`, { method: 'POST', body: JSON.stringify({}) });
    await loadBank();
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white flex items-center gap-2">
          <PackageCheck className="h-8 w-8 text-blood-600" />
          <span>{t('nav.bloodBank')} Dashboard</span>
        </h1>
        {bank && (
          <span className="rounded-full bg-blood-100 px-4 py-1.5 text-xs font-black text-blood-900">
            {String(bank.name)} • {String(bank.verificationStatus)}
          </span>
        )}
      </div>

      {msg && <div className="flex items-center gap-2 rounded-xl bg-emerald-100 p-3 font-bold text-emerald-900"><CheckCircle2 className="h-5 w-5" /><span>{msg}</span></div>}
      {err && <div className="flex items-center gap-2 rounded-xl bg-red-100 p-3 font-bold text-red-900"><AlertTriangle className="h-5 w-5" /><span>{err}</span></div>}

      {!bank ? (
        <form onSubmit={handleRegister} className="lb-card rounded-2xl border bg-white p-5 space-y-3 dark:border-slate-700 dark:bg-slate-900">
          <h2 className="text-lg font-black">Blood Bank License Registration</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Blood Bank Name" className="rounded-xl border p-2.5 dark:bg-slate-800" />
            <input required value={licenseNumber} onChange={(e) => setLicenseNumber(e.target.value)} placeholder="License Number" className="rounded-xl border p-2.5 dark:bg-slate-800" />
            <input required value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Address" className="rounded-xl border p-2.5 dark:bg-slate-800" />
            <input required value={city} onChange={(e) => setCity(e.target.value)} placeholder={t('request.city')} className="rounded-xl border p-2.5 dark:bg-slate-800" />
            <input required value={district} onChange={(e) => setDistrict(e.target.value)} placeholder={t('request.district')} className="rounded-xl border p-2.5 dark:bg-slate-800" />
            <input required value={pinCode} onChange={(e) => setPinCode(e.target.value)} placeholder="PIN Code" className="rounded-xl border p-2.5 dark:bg-slate-800" />
            <input required value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} placeholder="Contact Phone" className="rounded-xl border p-2.5 dark:bg-slate-800" />
          </div>
          <button type="submit" className="rounded-xl bg-blood-600 px-6 py-3 font-black text-white">Submit License</button>
        </form>
      ) : (
        <>
          {expiringSoon.length > 0 && (
            <div className="rounded-2xl border-2 border-amber-500 bg-amber-50 p-4 text-sm font-bold text-amber-950">
              Expiry Alert: {expiringSoon.length} blood unit(s) expire within 7 days!
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Add Confirmed Unit */}
            <form onSubmit={handleAddUnit} className="lb-card rounded-2xl border bg-white p-5 space-y-3 dark:border-slate-700 dark:bg-slate-900">
              <h2 className="text-lg font-black">Add Confirmed Blood Unit (Barcode/QR)</h2>
              <div className="grid grid-cols-2 gap-3">
                <select value={bagGroup} onChange={(e) => setBagGroup(e.target.value)} className="rounded-xl border p-2.5 dark:bg-slate-800">
                  {['O_POS', 'O_NEG', 'A_POS', 'A_NEG', 'B_POS', 'B_NEG', 'AB_POS', 'AB_NEG'].map((g) => (
                    <option key={g} value={g}>{g.replace('_POS', '+').replace('_NEG', '-')}</option>
                  ))}
                </select>
                <select value={bagComponent} onChange={(e) => setBagComponent(e.target.value)} className="rounded-xl border p-2.5 dark:bg-slate-800">
                  <option value="WHOLE_BLOOD">Whole Blood</option>
                  <option value="PRBC">Packed RBC</option>
                  <option value="PLATELETS">Platelets</option>
                  <option value="PLASMA">Plasma</option>
                </select>
                <input type="number" min={1} max={10} value={bagUnits} onChange={(e) => setBagUnits(Number(e.target.value))} className="rounded-xl border p-2.5 dark:bg-slate-800" />
                <input type="date" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} className="rounded-xl border p-2.5 dark:bg-slate-800" />
              </div>
              <button type="submit" className="w-full rounded-xl bg-blood-600 py-2.5 font-black text-white">Confirm Stock Unit</button>
            </form>

            {/* Cold Chain & Recall */}
            <div className="space-y-4">
              <form onSubmit={handleColdChain} className="lb-card rounded-2xl border bg-white p-5 space-y-3 dark:border-slate-700 dark:bg-slate-900">
                <h2 className="text-lg font-black flex items-center gap-2"><ThermometerSnowflake className="h-5 w-5 text-sky-600" />Cold-Chain Monitor (2°C – 6°C)</h2>
                <div className="flex gap-2">
                  <input value={fridgeCode} onChange={(e) => setFridgeCode(e.target.value)} className="flex-1 rounded-xl border p-2.5 dark:bg-slate-800" />
                  <input type="number" step="0.1" value={tempC} onChange={(e) => setTempC(e.target.value)} className="w-24 rounded-xl border p-2.5 dark:bg-slate-800" />
                  <button type="submit" className="rounded-xl bg-sky-700 px-4 font-bold text-white">Log °C</button>
                </div>
                <div className="text-xs space-y-1">
                  {coldLogs.slice(0, 3).map((l) => (
                    <p key={l.id} className={l.alertTriggered ? 'font-black text-red-600' : 'text-slate-600 dark:text-slate-300'}>
                      {l.storageUnitCode}: {l.temperatureCelsius}°C {l.alertTriggered ? '— COLD-CHAIN ALERT!' : '— Normal'}
                    </p>
                  ))}
                </div>
              </form>

              <form onSubmit={handleRecall} className="lb-card rounded-2xl border bg-white p-5 space-y-2 dark:border-slate-700 dark:bg-slate-900">
                <h2 className="text-base font-black flex items-center gap-2"><ShieldAlert className="h-5 w-5 text-red-600" />Initiate Blood Recall</h2>
                <div className="flex gap-2">
                  <input required value={recallBag} onChange={(e) => setRecallBag(e.target.value)} placeholder="Bag Code" className="w-36 rounded-xl border p-2 dark:bg-slate-800" />
                  <input required value={recallReason} onChange={(e) => setRecallReason(e.target.value)} placeholder="Recall Reason" className="flex-1 rounded-xl border p-2 dark:bg-slate-800" />
                  <button type="submit" className="rounded-xl bg-red-600 px-3 font-bold text-white">Recall</button>
                </div>
              </form>
            </div>
          </div>

          {/* Inventory & QR Traceability Table */}
          <section className="lb-card rounded-2xl border bg-white p-5 space-y-3 dark:border-slate-700 dark:bg-slate-900">
            <h2 className="text-xl font-black flex items-center gap-2"><ArrowLeftRight className="h-5 w-5 text-blood-600" />Blood Unit Traceability ({inventory.length})</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {inventory.map((u) => (
                <div key={u.id} className="flex items-center justify-between gap-3 rounded-xl border p-3 text-xs dark:border-slate-700">
                  <div className="flex items-center gap-3">
                    <QRCodeSVG value={u.qrPayload} size={48} />
                    <div>
                      <p className="font-black text-sm">{u.bagCode} — {u.bloodGroup.replace('_POS', '+').replace('_NEG', '-')}</p>
                      <p>{u.componentCode} • Units: {u.unitsAvailable} • Exp: {u.expiresAt}</p>
                      <p className="font-bold text-blood-700">Status: {u.status}</p>
                    </div>
                  </div>
                  {u.status === 'AVAILABLE' && (
                    <button type="button" onClick={() => void handleReserve(u.bagCode)} className="rounded-lg bg-slate-900 px-3 py-1.5 font-bold text-white">
                      Reserve
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
};
