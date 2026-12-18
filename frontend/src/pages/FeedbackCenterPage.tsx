import React, { useEffect, useState } from 'react';
import { MessageSquareHeart, Star, Mic, AlertOctagon, CheckCircle2 } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/apiClient';
import { speechService } from '../services/speechService';
import { offlineCache } from '../services/offlineCache';
import { DocumentUploadBox } from '../components/DocumentUploadBox';

export const FeedbackCenterPage: React.FC = () => {
  const { t, languageMeta } = useI18n();
  const { isAuthenticated } = useAuth();

  const [category, setCategory] = useState('DONOR');
  const [rating, setRating] = useState(5);
  const [message, setMessage] = useState('');
  const [voiceTranscript, setVoiceTranscript] = useState('');
  const [attachmentDocId, setAttachmentDocId] = useState<number | undefined>();
  const [anonymous, setAnonymous] = useState(false);
  const [suggestion, setSuggestion] = useState(false);

  const [compTargetType, setCompTargetType] = useState('HOSPITAL');
  const [compSubject, setCompSubject] = useState('');
  const [compDesc, setCompDesc] = useState('');
  const [compAnon, setCompAnon] = useState(false);

  const [myFeedback, setMyFeedback] = useState<Array<{ id: number; category: string; rating: number; message: string; status: string; adminReply?: string }>>([]);
  const [myComplaints, setMyComplaints] = useState<Array<{ id: number; subject: string; status: string; adminReply?: string }>>([]);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const loadMine = async () => {
    if (!isAuthenticated || !navigator.onLine) return;
    try {
      const [fb, comp] = await Promise.all([
        apiRequest<typeof myFeedback>('/feedback/mine'),
        apiRequest<typeof myComplaints>('/complaints/mine'),
      ]);
      setMyFeedback(fb);
      setMyComplaints(comp);
    } catch {
      // handled gracefully
    }
  };

  useEffect(() => {
    void loadMine();
  }, [isAuthenticated]);

  const handleVoiceCapture = async () => {
    if (!speechService.isSttSupported()) {
      setStatusMsg(t('voice.micUnavailable'));
      return;
    }
    try {
      const res = await speechService.listenOnce(languageMeta.bcp47);
      setVoiceTranscript(res.transcript);
      setMessage((prev) => (prev ? `${prev} ${res.transcript}` : res.transcript));
    } catch {
      setStatusMsg(t('voice.errorExplain'));
    }
  };

  const handleFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { category, rating, message, voiceTranscript, attachmentDocId, anonymous, suggestion };
    if (!navigator.onLine) {
      offlineCache.enqueueAction({ endpoint: '/feedback', method: 'POST', payload });
      setStatusMsg('Saved offline. Will sync automatically when internet reconnects.');
      return;
    }
    await apiRequest('/feedback', { method: 'POST', body: JSON.stringify(payload) });
    setMessage('');
    setVoiceTranscript('');
    setStatusMsg('Feedback submitted! Thank you.');
    await loadMine();
  };

  const handleComplaintSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiRequest('/complaints', {
      method: 'POST',
      body: JSON.stringify({ targetType: compTargetType, subject: compSubject, description: compDesc, anonymous: compAnon }),
    });
    setCompSubject('');
    setCompDesc('');
    setStatusMsg('Complaint registered for Admin/Moderator review.');
    await loadMine();
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 space-y-6">
      <h1 className="text-2xl sm:text-3xl font-black flex items-center gap-2">
        <MessageSquareHeart className="h-8 w-8 text-blood-600" />
        <span>{t('feedback.title')}</span>
      </h1>

      {statusMsg && (
        <div role="status" className="flex items-center gap-2 rounded-xl bg-emerald-100 p-3 font-bold text-emerald-900">
          <CheckCircle2 className="h-5 w-5" />
          <span>{statusMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Feedback & Suggestion Box */}
        <form onSubmit={handleFeedbackSubmit} className="lb-card rounded-2xl border bg-white p-5 space-y-4 dark:border-slate-700 dark:bg-slate-900">
          <h2 className="text-lg font-black">Share Feedback or Suggestion</h2>
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full rounded-xl border p-2.5 dark:bg-slate-800">
            <option value="DONOR">Donor Experience</option>
            <option value="PATIENT">Patient / Caregiver Experience</option>
            <option value="HOSPITAL">Hospital Experience</option>
            <option value="BLOOD_BANK">Blood Bank Experience</option>
            <option value="VOLUNTEER">Volunteer Experience</option>
            <option value="APP_EXPERIENCE">App Usability & Accessibility</option>
          </select>

          <div className="flex items-center gap-2" role="radiogroup" aria-label={t('feedback.rating')}>
            {[1, 2, 3, 4, 5].map((s) => (
              <button key={s} type="button" onClick={() => setRating(s)} aria-label={`${s} stars`} className={`p-1.5 rounded-lg ${s <= rating ? 'text-amber-500' : 'text-slate-300'}`}>
                <Star className={`h-7 w-7 ${s <= rating ? 'fill-current' : ''}`} />
              </button>
            ))}
          </div>

          <button type="button" onClick={() => void handleVoiceCapture()} className="inline-flex items-center gap-2 rounded-xl bg-indigo-700 px-4 py-2 text-xs font-bold text-white">
            <Mic className="h-4 w-4" />
            <span>{t('voice.tapToSpeak')}</span>
          </button>

          <textarea rows={3} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Write feedback or suggestion..." className="w-full rounded-xl border p-3 dark:bg-slate-800" />
          {isAuthenticated && <DocumentUploadBox documentType="FEEDBACK_IMAGE" onUploaded={setAttachmentDocId} />}

          <div className="flex flex-wrap gap-4 text-xs font-bold">
            <label className="flex items-center gap-1.5">
              <input type="checkbox" checked={anonymous} onChange={(e) => setAnonymous(e.target.checked)} />
              <span>{t('feedback.anonymous')}</span>
            </label>
            <label className="flex items-center gap-1.5">
              <input type="checkbox" checked={suggestion} onChange={(e) => setSuggestion(e.target.checked)} />
              <span>Suggestion Box Item</span>
            </label>
          </div>

          <button type="submit" className="w-full rounded-xl bg-humanity-600 py-3 font-black text-white">{t('common.submit')}</button>
        </form>

        {/* Complaint Submission & Tracking */}
        <div className="space-y-4">
          <form onSubmit={handleComplaintSubmit} className="lb-card rounded-2xl border bg-white p-5 space-y-3 dark:border-slate-700 dark:bg-slate-900">
            <h2 className="text-lg font-black flex items-center gap-2"><AlertOctagon className="h-5 w-5 text-red-600" />Submit & Track Complaint</h2>
            {!isAuthenticated ? (
              <p className="text-xs text-slate-500">Sign in to file and track formal complaints, or submit anonymous feedback on the left.</p>
            ) : (
              <>
                <select value={compTargetType} onChange={(e) => setCompTargetType(e.target.value)} className="w-full rounded-xl border p-2.5 dark:bg-slate-800">
                  <option value="HOSPITAL">Hospital</option>
                  <option value="BLOOD_BANK">Blood Bank</option>
                  <option value="DONOR_ABUSE">Report Abuse / Misconduct</option>
                  <option value="MONEY_DEMAND_VIOLATION">Zero-Money Policy Violation</option>
                  <option value="GENERAL">General Platform Issue</option>
                </select>
                <input required value={compSubject} onChange={(e) => setCompSubject(e.target.value)} placeholder="Subject" className="w-full rounded-xl border p-2.5 dark:bg-slate-800" />
                <textarea required rows={3} value={compDesc} onChange={(e) => setCompDesc(e.target.value)} placeholder="Describe the issue..." className="w-full rounded-xl border p-2.5 dark:bg-slate-800" />
                <label className="flex items-center gap-1.5 text-xs font-bold">
                  <input type="checkbox" checked={compAnon} onChange={(e) => setCompAnon(e.target.checked)} />
                  <span>{t('feedback.anonymous')}</span>
                </label>
                <button type="submit" className="w-full rounded-xl bg-red-600 py-2.5 font-black text-white">File Complaint</button>
              </>
            )}
          </form>

          {isAuthenticated && (
            <div className="lb-card rounded-2xl border bg-white p-4 space-y-2 text-xs dark:border-slate-700 dark:bg-slate-900">
              <h3 className="font-black text-sm">My Submissions Status</h3>
              {myFeedback.map((f) => (
                <div key={f.id} className="rounded-lg bg-slate-50 p-2 dark:bg-slate-800">
                  <span className="font-bold">[{f.status}] {f.category} ({f.rating}★):</span> {f.message}
                  {f.adminReply && <p className="text-emerald-700 font-bold mt-0.5">Reply: {f.adminReply}</p>}
                </div>
              ))}
              {myComplaints.map((c) => (
                <div key={c.id} className="rounded-lg bg-red-50 p-2 dark:bg-red-950/30">
                  <span className="font-bold">[{c.status}] {c.subject}</span>
                  {c.adminReply && <p className="text-emerald-700 font-bold mt-0.5">Reply: {c.adminReply}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
