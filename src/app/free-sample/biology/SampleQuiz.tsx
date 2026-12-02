'use client';

import { useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import type { SampleQuestion } from "@/lib/freeSample";

// Instant-marking multiple choice for the free sample. Nothing is saved — it's a taster.
export default function SampleQuiz({ questions }: { questions: SampleQuestion[] }) {
    const [picked, setPicked] = useState<Record<string, string>>({});
    if (questions.length === 0) return null;

    const answered = Object.keys(picked).length;
    const score = questions.filter((q) => picked[q.id] === q.correctKey).length;

    return (
        <div className="mt-8 rounded-2xl border border-sky-100 bg-sky-50/60 p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-3">
                <h3 className="text-lg font-bold text-slate-900">Quick quiz</h3>
                <span className="text-sm font-semibold text-sky-700">{answered === questions.length ? `Score: ${score}/${questions.length}` : `${answered}/${questions.length} answered`}</span>
            </div>
            <ol className="list-none space-y-5 pl-0">
                {questions.map((q, n) => {
                    const choice = picked[q.id];
                    const done = choice !== undefined;
                    return (
                        <li key={q.id}>
                            <p className="font-semibold text-slate-900">{n + 1}. {q.question}</p>
                            <div className="mt-2 grid gap-2">
                                {q.options.map((o) => {
                                    const isCorrect = o.key === q.correctKey;
                                    const isChosen = choice === o.key;
                                    const style = !done
                                        ? "border-slate-200 bg-white hover:border-sky-300 hover:bg-sky-50"
                                        : isCorrect
                                            ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                                            : isChosen
                                                ? "border-rose-300 bg-rose-50 text-rose-900"
                                                : "border-slate-200 bg-white opacity-70";
                                    return (
                                        <button
                                            key={o.key}
                                            type="button"
                                            disabled={done}
                                            onClick={() => setPicked((p) => ({ ...p, [q.id]: o.key }))}
                                            className={`flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left text-sm transition ${style}`}
                                        >
                                            <span className="font-bold">{o.key}.</span>
                                            <span className="flex-1">{o.text}</span>
                                            {done && isCorrect && <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />}
                                            {done && isChosen && !isCorrect && <XCircle className="h-5 w-5 shrink-0 text-rose-600" />}
                                        </button>
                                    );
                                })}
                            </div>
                            {done && q.explanation && <p className="mt-2 rounded-lg bg-white p-3 text-sm text-slate-600">{q.explanation}</p>}
                        </li>
                    );
                })}
            </ol>
        </div>
    );
}
