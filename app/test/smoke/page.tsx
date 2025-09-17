// app/test/smoke/page.tsx
'use client';

import { useState } from 'react';
import { db } from '@/lib/firebase';
import { addDoc, collection, doc, getDoc, serverTimestamp } from 'firebase/firestore';

export default function SmokePage() {
  const [log, setLog] = useState<string[]>([]);
  const [firestoreDocId, setFirestoreDocId] = useState<string | null>(null);
  const [geminiOut, setGeminiOut] = useState<any>(null);
  const [busy, setBusy] = useState(false);

  async function run() {
    setBusy(true);
    setLog([]);
    setGeminiOut(null);
    setFirestoreDocId(null);

    try {
      // 1) Write sample doc
      pushLog('Writing sample Firestore doc…');
      const col = collection(db, 'smokeTests');
      const sample = {
        title: 'WetPaws Smoke Test',
        createdAt: new Date().toISOString(),
        ts: serverTimestamp(),
      };
      const ref = await addDoc(col, sample as any);
      setFirestoreDocId(ref.id);
      pushLog(`Doc written with id=${ref.id}`);

      // 2) Read it back
      pushLog('Reading document back…');
      const snap = await getDoc(doc(db, 'smokeTests', ref.id));
      if (!snap.exists()) throw new Error('Read-back failed: not found');
      const readBack = { id: ref.id, ...(snap.data() as any) };
      pushLog('Read-back OK.');

      // 3) Call Gemini via API route
      pushLog('Calling /api/gemini…');
      const res = await fetch('/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: 'Count the words in the title and echo it back.',
          sample: {
            id: readBack.id,
            title: readBack.title,
            createdAt: readBack.createdAt,
          },
        }),
      });

      const json = await res.json();
      if (!res.ok) throw new Error(`Gemini error: ${JSON.stringify(json)}`);
      setGeminiOut(json);
      pushLog('Gemini JSON received.');
    } catch (e: any) {
      pushLog(`ERROR: ${e?.message ?? e}`);
    } finally {
      setBusy(false);
    }
  }

  function pushLog(line: string) {
    setLog((prev) => [...prev, `${new Date().toLocaleTimeString()} — ${line}`]);
  }

  return (
    <main className="mx-auto max-w-2xl p-6 space-y-6">
      <h1 className="text-2xl font-bold">Gemini ↔ Firebase Smoke Test</h1>
      <p className="text-sm opacity-80">
        This runs a full round‑trip: Firestore write → read → Gemini JSON.
      </p>

      <button
        onClick={run}
        disabled={busy}
        className="rounded-2xl px-4 py-2 shadow border hover:shadow-md disabled:opacity-50"
      >
        {busy ? 'Running…' : 'Run Smoke Test'}
      </button>

      {firestoreDocId && (
        <div className="text-sm">
          <strong>Firestore doc id:</strong> {firestoreDocId}
        </div>
      )}

      <section className="bg-gray-50 rounded-2xl p-4">
        <h2 className="font-semibold">Log</h2>
        <ul className="list-disc pl-5 text-sm whitespace-pre-wrap">
          {log.map((l, i) => (
            <li key={i}>{l}</li>
          ))}T
        </ul>
      </section>

      {geminiOut && (
        <section className="rounded-2xl p-4 border">
          <h2 className="font-semibold mb-2">Gemini Output (validated)</h2>
          <pre className="text-sm overflow-auto">{JSON.stringify(geminiOut, null, 2)}</pre>
        </section>
      )}
    </main>
  );
}
