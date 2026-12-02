'use client';

import { useEffect, useMemo, useState } from "react";
import { BookOpen, ChevronDown, ChevronRight, FileText } from "lucide-react";
import { MarkdownContent } from "@/app/components/Markdown";
import type { SampleNote } from "@/lib/freeSample";
import SampleQuiz from "./SampleQuiz";

// Same layout as the dashboard's study materials: topics (collapsible) with their notes in a left
// list, the selected note on the right. Every note is in the page HTML (the others are just hidden),
// so search engines can read all of them.
export default function SampleViewer({ notes, subject }: { notes: SampleNote[]; subject: string }) {
    const [selectedId, setSelectedId] = useState<string>(notes[0]?.id ?? "");
    const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

    // Topics in the order they first appear.
    const topics = useMemo(() => {
        const map = new Map<string, SampleNote[]>();
        notes.forEach((n) => {
            const key = n.topic || "General";
            if (!map.has(key)) map.set(key, []);
            map.get(key)!.push(n);
        });
        return Array.from(map.entries());
    }, [notes]);

    // A shared link like /free-sample/biology#<id> opens that note.
    useEffect(() => {
        const fromHash = window.location.hash.replace("#", "");
        if (fromHash && notes.some((n) => n.id === fromHash)) setSelectedId(fromHash);
    }, [notes]);

    const select = (id: string) => {
        setSelectedId(id);
        try { window.history.replaceState(null, "", `#${id}`); } catch { /* not important */ }
        if (window.innerWidth < 1024) document.getElementById("sample-content")?.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    const index = notes.findIndex((n) => n.id === selectedId);
    const next = index >= 0 ? notes[index + 1] : undefined;

    return (
        <div className="lg:flex lg:items-start">
            {/* Left: topics and notes */}
            <aside className="flex-shrink-0 border-gray-200 bg-white p-10 shadow-sm lg:sticky lg:top-[3.75rem] lg:h-[calc(100vh-3.75rem)] lg:w-80 lg:overflow-y-auto lg:border-r">
                <div className="flex items-center gap-3 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 p-5 text-white">
                    <BookOpen className="h-6 w-6" />
                    <h2 className="text-xl font-semibold">{subject}</h2>
                </div>
                <nav aria-label={`${subject} topics`} className="mt-4 max-h-80 space-y-1 overflow-y-auto lg:max-h-none">
                    {topics.map(([topic, items]) => {
                        const isCollapsed = collapsed[topic];
                        return (
                            <div key={topic} className="overflow-hidden rounded-lg border border-gray-100">
                                <button
                                    type="button"
                                    onClick={() => setCollapsed((c) => ({ ...c, [topic]: !c[topic] }))}
                                    aria-expanded={!isCollapsed}
                                    className="flex w-full items-center justify-between bg-gray-50 px-4 py-3 text-left transition-colors hover:bg-gray-100"
                                >
                                    <span className="flex min-w-0 items-center gap-2">
                                        <span className="h-4 w-4 flex-shrink-0 rounded-full border-2 border-indigo-400" />
                                        <span className="truncate text-sm font-semibold text-gray-800">{topic}</span>
                                    </span>
                                    <span className="ml-2 flex flex-shrink-0 items-center gap-2">
                                        <span className="rounded-full border border-gray-200 bg-white px-2 py-0.5 text-xs text-gray-500">{items.length}</span>
                                        <ChevronDown className={`h-4 w-4 text-gray-500 transition-transform duration-200 ${isCollapsed ? "-rotate-90" : ""}`} />
                                    </span>
                                </button>
                                {!isCollapsed && (
                                    <div className="divide-y divide-gray-50 bg-white">
                                        {items.map((n) => {
                                            const active = n.id === selectedId;
                                            return (
                                                <button
                                                    key={n.id}
                                                    type="button"
                                                    onClick={() => select(n.id)}
                                                    className={`flex w-full items-center gap-3 px-4 py-3 text-left transition-all duration-150 ${active ? "bg-gradient-to-r from-indigo-500 to-purple-500 text-white" : "text-gray-700 hover:bg-indigo-50"}`}
                                                >
                                                    <span className={`h-4 w-4 flex-shrink-0 rounded-full border-2 ${active ? "border-white" : "border-gray-300"}`} />
                                                    <span className="min-w-0 flex-1">
                                                        <span className="line-clamp-2 block text-sm font-medium leading-snug">{n.title}</span>
                                                        {n.questions.length > 0 && (
                                                            <span className={`mt-0.5 inline-block text-[10px] font-semibold ${active ? "text-white/80" : "text-blue-600"}`}>
                                                                🧠 {n.questions.length} quiz Q{n.questions.length > 1 ? "s" : ""}
                                                            </span>
                                                        )}
                                                    </span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </nav>
            </aside>

            {/* Right: the selected note */}
            <section id="sample-content" className="min-w-0 flex-1 scroll-mt-16 p-4 sm:p-8">
                <div className="mx-auto max-w-5xl">
                    {notes.length === 0 && (
                        <div className="py-20 text-center">
                            <FileText className="mx-auto mb-3 h-12 w-12 text-gray-400" />
                            <p className="text-gray-600">The free sample is being updated. Please check back soon.</p>
                        </div>
                    )}
                    {notes.map((n) => (
                        <article key={n.id} id={n.id} hidden={n.id !== selectedId} aria-label={n.title}>
                            <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-lg sm:p-8">
                                <h2 className="mb-1 text-2xl font-bold text-slate-900">{n.title}</h2>
                                {n.topic && <p className="mb-5 text-sm font-medium text-indigo-600">{n.topic}</p>}
                                <div className="study-content">
                                    <MarkdownContent content={n.content} />
                                </div>
                                <SampleQuiz questions={n.questions} />
                            </div>
                            {next && (
                                <div className="mt-4 flex justify-end">
                                    <button
                                        type="button"
                                        onClick={() => select(next.id)}
                                        className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700"
                                    >
                                        Next: {next.title} <ChevronRight className="h-4 w-4" />
                                    </button>
                                </div>
                            )}
                        </article>
                    ))}
                </div>
            </section>
        </div>
    );
}
