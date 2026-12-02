// Public "try it free" sample: ONE subject, a few notes + their quiz questions, visible without login.
// Change what is shared by editing FREE_SAMPLE below — nothing else is exposed.

import { adminDb } from "@/lib/firebaseAdmin";

export const FREE_SAMPLE = {
    slug: "biology",
    // Used only to LOOK UP the content. The exam board is never shown on the page.
    examBoard: "AQA",
    subject: "Biology",
    levelLabel: "GCSE",
    // Optional: list the exact study_materials document ids to share (recommended — you choose the best ones).
    // Leave empty to share the first `maxNotes` approved materials, in title order.
    materialIds: [] as string[],
    maxNotes: 10,
    maxQuestionsPerNote: 5,
};

export type SampleQuestion = {
    id: string;
    question: string;
    options: { key: string; text: string }[];
    correctKey: string;
    explanation: string;
};

export type SampleNote = {
    id: string;
    title: string;
    topic: string;
    content: string;
    questions: SampleQuestion[];
};

// The sample shows the SUBJECT only. This removes the board name if it appears inside the text itself.
export function hideBoard(text: string): string {
    const board = FREE_SAMPLE.examBoard.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return text
        .replace(new RegExp(`\\s*\\(\\s*${board}\\s*\\)`, "gi"), "")
        .replace(new RegExp(`\\b${board}\\s+`, "gi"), "")
        .replace(new RegExp(`\\b${board}\\b`, "gi"), "")
        .replace(/[ \t]{2,}/g, " ");
}

function toOptions(raw: unknown): { key: string; text: string }[] {
    if (Array.isArray(raw)) {
        return raw.map((text, i) => ({ key: String.fromCharCode(65 + i), text: String(text ?? "") }));
    }
    if (raw && typeof raw === "object") {
        return Object.entries(raw as Record<string, unknown>)
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([key, text]) => ({ key, text: String(text ?? "") }));
    }
    return [];
}

function toQuestion(id: string, d: Record<string, any>): SampleQuestion | null {
    // Same fail-open rule the dashboard uses: only skip if explicitly NOT approved.
    if (d.moderation_status && d.moderation_status !== "approved") return null;
    const question = String(d.question ?? d.questionText ?? "").trim();
    const options = toOptions(d.options);
    let correctKey = String(d.correctAnswer ?? d.answer ?? "").trim();
    // correctAnswer may hold the option text instead of its letter.
    if (!options.some((o) => o.key === correctKey)) {
        correctKey = options.find((o) => o.text.trim() === correctKey)?.key ?? "";
    }
    if (!question || options.length < 2 || !correctKey) return null;
    return {
        id,
        question: hideBoard(question),
        options: options.map((o) => ({ key: o.key, text: hideBoard(o.text) })),
        correctKey,
        explanation: hideBoard(String(d.explanation ?? "")),
    };
}

export async function getFreeSample(): Promise<SampleNote[]> {
    const { examBoard, subject, materialIds, maxNotes, maxQuestionsPerNote } = FREE_SAMPLE;
    const db = adminDb;

    let materialDocs: { id: string; data: Record<string, any> }[];
    if (materialIds.length > 0) {
        const snaps = await Promise.all(materialIds.map((id) => db.collection("study_materials").doc(id).get()));
        materialDocs = snaps.filter((s) => s.exists).map((s) => ({ id: s.id, data: s.data()! }));
    } else {
        // Same query (and so the same Firestore index) the dashboard already uses.
        const snap = await db
            .collection("study_materials")
            .where("exam_board", "==", examBoard)
            .where("moderation_status", "==", "approved")
            .where("subject", "==", subject)
            .orderBy("title")
            .limit(maxNotes)
            .get();
        materialDocs = snap.docs.map((d) => ({ id: d.id, data: d.data() }));
    }

    // Safety net: whatever was configured, only ever share approved content of THIS subject and board.
    materialDocs = materialDocs
        .filter(({ data }) => data.exam_board === examBoard && data.subject === subject && data.moderation_status === "approved")
        .slice(0, maxNotes);

    const notes: SampleNote[] = [];
    for (const { id, data } of materialDocs) {
        const refs: { id: string }[] = Array.isArray(data.questions) ? data.questions.filter((q: any) => q?.id) : [];
        const wanted = refs.slice(0, maxQuestionsPerNote * 2); // read a few extra in case some are unusable
        const questions: SampleQuestion[] = [];
        if (wanted.length > 0) {
            const snaps = await db.getAll(...wanted.map((q) => db.collection("questions").doc(q.id)));
            for (const s of snaps) {
                if (!s.exists) continue;
                const q = toQuestion(s.id, s.data()!);
                if (q) questions.push(q);
                if (questions.length >= maxQuestionsPerNote) break;
            }
        }
        notes.push({
            id,
            title: hideBoard(String(data.title ?? "Untitled")),
            topic: hideBoard(String(data.topic ?? "")),
            content: hideBoard(String(data.content ?? "")),
            questions,
        });
    }
    return notes;
}
