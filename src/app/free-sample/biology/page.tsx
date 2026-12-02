import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/app/components/seo/JsonLd";
import { FREE_SAMPLE, getFreeSample } from "@/lib/freeSample";
import { SITE_URL } from "@/lib/seo";
import SampleViewer from "./SampleViewer";

// Rebuilt at most once an hour. If Firestore can't be read, the last good page keeps being served.
export const revalidate = 3600;

const TITLE = `Free ${FREE_SAMPLE.subject} Revision Notes & Quiz – ${FREE_SAMPLE.levelLabel} Sample`;
const DESCRIPTION = `Try StudyCedo free: real ${FREE_SAMPLE.levelLabel} ${FREE_SAMPLE.subject} revision notes and exam-style quiz questions with instant marking. No sign-up needed.`;

export const metadata: Metadata = {
    title: TITLE,
    description: DESCRIPTION,
    alternates: { canonical: `/free-sample/${FREE_SAMPLE.slug}` },
    openGraph: { title: TITLE, description: DESCRIPTION, url: `/free-sample/${FREE_SAMPLE.slug}` },
};

export default async function FreeBiologySamplePage() {
    const notes = await getFreeSample();

    return (
        <main className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
            <JsonLd
                data={{
                    "@context": "https://schema.org",
                    "@type": "LearningResource",
                    name: TITLE,
                    description: DESCRIPTION,
                    url: `${SITE_URL}/free-sample/${FREE_SAMPLE.slug}`,
                    isAccessibleForFree: true,
                    educationalLevel: FREE_SAMPLE.levelLabel,
                    teaches: FREE_SAMPLE.subject,
                    learningResourceType: ["revision notes", "quiz"],
                    inLanguage: "en-GB",
                    provider: { "@type": "Organization", name: "StudyCedo", url: SITE_URL },
                }}
            />

            <header className="border-b border-sky-100 bg-white/80 px-5 py-6 sm:px-8">
                <div className="mx-auto flex max-w-6xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <p className="text-sm font-semibold uppercase tracking-wide text-purple-600">Free sample · no sign-up needed</p>
                        <h1 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                            {FREE_SAMPLE.levelLabel} {FREE_SAMPLE.subject} revision – try it free
                        </h1>
                        <p className="mt-1 text-slate-600">Read real StudyCedo revision notes by topic, then test yourself with exam-style questions.</p>
                    </div>
                    <Link href="/auth/register" className="shrink-0 rounded-full bg-purple-600 px-6 py-3 text-center font-semibold text-white shadow hover:bg-purple-700">Start my free study plan</Link>
                </div>
            </header>

            <SampleViewer notes={notes} subject={FREE_SAMPLE.subject} />

            <section className="mx-auto my-10 max-w-4xl px-5 sm:px-6">
                <div className="rounded-2xl bg-gradient-to-br from-purple-600 to-blue-600 p-6 text-center text-white sm:p-10">
                    <h2 className="text-2xl font-extrabold sm:text-3xl">Like what you see?</h2>
                    <p className="mx-auto mt-3 max-w-xl text-purple-50">
                        Get a free personalised study plan built around your exam date and weak topics, with notes, quizzes, mocks and an AI tutor across more subjects.
                    </p>
                    <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                        <Link href="/auth/register" className="rounded-full bg-white px-7 py-3 font-bold text-purple-700 hover:bg-purple-50">Start my free study plan</Link>
                        <Link href="/subscribe" className="rounded-full border-2 border-white/60 px-7 py-3 font-bold text-white hover:bg-white/10">See Pro plans</Link>
                    </div>
                </div>
            </section>
        </main>
    );
}
