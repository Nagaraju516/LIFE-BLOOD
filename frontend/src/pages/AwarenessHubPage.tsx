import React, { useEffect, useState } from 'react';
import { BookOpen, Calendar, Award, HelpCircle, Gamepad2, PhoneCall, CheckCircle2, XCircle, PlayCircle } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { apiRequest } from '../services/apiClient';
import { EasyVisualProcessGuide } from '../components/EasyVisualProcessGuide';

interface QuizItem {
  id: number;
  question: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctOption: string;
  explanation: string;
}

const BLOOD_COMPATIBILITY_GAME = [
  { recipient: 'O-', answer: 'O-', hint: 'O- receives safely only from O- red cells.' },
  { recipient: 'AB+', answer: 'Any ABO/Rh', hint: 'AB+ is the universal red-cell recipient (confirmed via lab cross-match).' },
  { recipient: 'A+', answer: 'A+, A-, O+, O-', hint: 'A+ can accept A or O red cells.' },
];

export const AwarenessHubPage: React.FC = () => {
  const { t } = useI18n();
  const [content, setContent] = useState<Array<{ id: number; contentType: string; title: string; summary: string; body: string; eventDate?: string }>>([]);
  const [quizzes, setQuizzes] = useState<QuizItem[]>([]);
  const [helplines, setHelplines] = useState<Array<{ id: number; title: string; phoneNumber: string; category: string }>>([]);
  const [wall, setWall] = useState<Array<{ id: number; donorDisplayName: string; district: string; storyTitle: string; storyText: string }>>([]);
  const [govtBanks, setGovtBanks] = useState<Array<{ id: number; name: string; city: string; district: string; contactPhone: string; government: boolean }>>([]);

  const [quizAnswers, setQuizAnswers] = useState<Record<number, string>>({});
  const [gameIndex, setGameIndex] = useState(0);
  const [gameGuess, setGameGuess] = useState<string | null>(null);

  useEffect(() => {
    apiRequest<{
      content: typeof content;
      quizzes: QuizItem[];
      helplines: typeof helplines;
      appreciationWall: typeof wall;
    }>('/awareness/hub')
      .then((d) => {
        setContent(d.content || []);
        setQuizzes(d.quizzes || []);
        setHelplines(d.helplines || []);
        setWall(d.appreciationWall || []);
      })
      .catch(() => {});

    apiRequest<typeof govtBanks>('/locator/blood-banks')
      .then((b) => setGovtBanks(b || []))
      .catch(() => {});
  }, []);

  const gameItem = BLOOD_COMPATIBILITY_GAME[gameIndex];

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 space-y-6">
      <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white flex items-center gap-2">
        <BookOpen className="h-8 w-8 text-blood-600" />
        <span>{t('nav.awareness')} & Education Center</span>
      </h1>

      {/* Picture-Based Tutorial */}
      <EasyVisualProcessGuide />

      {/* Awareness Calendar & Reminders */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="lb-card rounded-2xl border bg-white p-5 space-y-3 dark:border-slate-700 dark:bg-slate-900">
          <h2 className="text-lg font-black flex items-center gap-2"><Calendar className="h-5 w-5 text-blood-600" />Awareness Calendar & Myths vs Facts</h2>
          <div className="rounded-xl bg-rose-50 p-3 text-xs font-bold text-rose-900 dark:bg-rose-950/30 dark:text-rose-200">
            Upcoming Reminder: October 1 — National Voluntary Blood Donation Day • June 14 — World Blood Donor Day
          </div>
          {content.map((c) => (
            <div key={c.id} className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
              <p className="font-black text-sm">{c.title}</p>
              <p className="text-xs font-semibold text-blood-700 mt-0.5">{c.summary}</p>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{c.body}</p>
            </div>
          ))}
        </section>

        {/* First-Time Donor Guidance, Medical FAQ & Public Health Videos */}
        <section className="lb-card rounded-2xl border bg-white p-5 space-y-3 dark:border-slate-700 dark:bg-slate-900">
          <h2 className="text-lg font-black flex items-center gap-2"><HelpCircle className="h-5 w-5 text-sky-600" />First-Time Donor Guidance & Medical FAQ</h2>
          <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-200">
            <li className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
              <strong>Before Donating:</strong> Eat a light, iron-rich meal, drink plenty of water, and bring government ID.
            </li>
            <li className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
              <strong>Medical Screening:</strong> Qualified medical staff check hemoglobin, blood pressure, weight, and health history before every donation.
            </li>
            <li className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800 flex items-center gap-2">
              <PlayCircle className="h-5 w-5 text-blood-600 shrink-0" />
              <span><strong>Public Health Audio/Visual Guide:</strong> Safe Voluntary Donation Walkthrough (Works offline with Easy Mode audio narration).</span>
            </li>
          </ul>
        </section>
      </div>

      {/* Educational Quiz & Interactive Matching Game */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="lb-card rounded-2xl border bg-white p-5 space-y-3 dark:border-slate-700 dark:bg-slate-900">
          <h2 className="text-lg font-black">Educational Medical Awareness Quiz</h2>
          {quizzes.map((q) => {
            const picked = quizAnswers[q.id];
            const isCorrect = picked === q.correctOption;
            return (
              <div key={q.id} className="rounded-xl border p-4 space-y-2 dark:border-slate-700">
                <p className="font-bold text-sm">{q.question}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {(['A', 'B', 'C', 'D'] as const).map((opt) => {
                    const text = opt === 'A' ? q.optionA : opt === 'B' ? q.optionB : opt === 'C' ? q.optionC : q.optionD;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setQuizAnswers({ ...quizAnswers, [q.id]: opt })}
                        className={`rounded-lg border p-2 text-start font-semibold ${picked === opt ? 'border-blood-600 bg-blood-50' : ''}`}
                      >
                        {opt}. {text}
                      </button>
                    );
                  })}
                </div>
                {picked && (
                  <p className={`flex items-center gap-1.5 text-xs font-bold ${isCorrect ? 'text-emerald-700' : 'text-red-700'}`}>
                    {isCorrect ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                    <span>{q.explanation}</span>
                  </p>
                )}
              </div>
            );
          })}
        </section>

        <section className="lb-card rounded-2xl border bg-white p-5 space-y-3 dark:border-slate-700 dark:bg-slate-900">
          <h2 className="text-lg font-black flex items-center gap-2"><Gamepad2 className="h-5 w-5 text-indigo-600" />Blood Compatibility Learning Game</h2>
          <p className="text-sm font-bold">
            Question {gameIndex + 1}/{BLOOD_COMPATIBILITY_GAME.length}: Which red-cell group matches recipient <span className="text-blood-600">{gameItem.recipient}</span>?
          </p>
          <div className="flex flex-wrap gap-2">
            {['O-', 'Any ABO/Rh', 'A+, A-, O+, O-'].map((opt) => (
              <button key={opt} type="button" onClick={() => setGameGuess(opt)} className="rounded-xl border-2 px-4 py-2 text-xs font-black">
                {opt}
              </button>
            ))}
          </div>
          {gameGuess && (
            <div className={`rounded-xl p-3 text-xs font-bold ${gameGuess === gameItem.answer ? 'bg-emerald-100 text-emerald-900' : 'bg-amber-100 text-amber-900'}`}>
              {gameGuess === gameItem.answer ? 'Correct! ' : 'Try learning: '}
              {gameItem.hint}
            </div>
          )}
          <button
            type="button"
            onClick={() => {
              setGameGuess(null);
              setGameIndex((i) => (i + 1) % BLOOD_COMPATIBILITY_GAME.length);
            }}
            className="rounded-xl bg-indigo-700 px-4 py-2 text-xs font-bold text-white"
          >
            Next Round
          </button>
        </section>
      </div>

      {/* Helplines, Blood Banks & Donor Appreciation Wall */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="lb-card rounded-2xl border bg-white p-5 space-y-3 dark:border-slate-700 dark:bg-slate-900">
          <h2 className="text-lg font-black flex items-center gap-2"><PhoneCall className="h-5 w-5 text-blood-600" />Helplines & Blood Bank Directory</h2>
          {helplines.map((h) => (
            <div key={h.id} className="flex justify-between rounded-lg bg-slate-50 p-2.5 text-xs font-bold dark:bg-slate-800">
              <span>{h.title}</span>
              <span className="text-blood-600">{h.phoneNumber}</span>
            </div>
          ))}
          {govtBanks.map((b) => (
            <div key={b.id} className="rounded-lg border p-2.5 text-xs dark:border-slate-700">
              <strong>{b.name}</strong> ({b.city}, {b.district}) • {b.contactPhone}
            </div>
          ))}
        </section>

        <section className="lb-card rounded-2xl border bg-white p-5 space-y-3 dark:border-slate-700 dark:bg-slate-900">
          <h2 className="text-lg font-black flex items-center gap-2"><Award className="h-5 w-5 text-amber-500" />Donor Appreciation Wall & Stories</h2>
          {wall.map((w) => (
            <div key={w.id} className="rounded-xl bg-amber-50 p-3 text-xs dark:bg-amber-950/30">
              <p className="font-black text-amber-950 dark:text-amber-100">{w.storyTitle} — {w.donorDisplayName} ({w.district})</p>
              <p className="mt-1 text-slate-700 dark:text-slate-200">{w.storyText}</p>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
};
