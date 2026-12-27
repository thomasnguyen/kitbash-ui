import type { Status, Tone } from "@/core";

export type Phase = "building" | "verifying" | "updating" | "ready" | "question" | "review";
export type ShotKind = "search" | "captions" | "sort" | "resume" | "progress" | "dark" | "trash";
export interface Pr {
  id: number;
  title: string;
  stack?: "uploads" | "search";
  phase: Phase;
  reviewer?: string;
  summary: string;
  shot?: ShotKind;
  before?: string;
  after?: string;
  steps: string[];
  judges: [string, string, string];
  ready: string;
}
// Six Kitbash statuses, mapped once. Yellow only ever means "you"; blue means a teammate has it.
export const PHASE: Record<Phase, { status: Status; label: string; tone: Tone }> = {
  building: { status: "running", label: "Building", tone: "signal" },
  verifying: { status: "running", label: "Verifying", tone: "signal" },
  updating: { status: "running", label: "Updating", tone: "signal" },
  ready: { status: "blocked", label: "Ready for you", tone: "warn" },
  question: { status: "blocked", label: "Question", tone: "warn" },
  review: { status: "queued", label: "In review", tone: "info" },
};
export const STACKS = [
  { id: "uploads", title: "Resumable uploads" },
  { id: "search", title: "Faster search" },
] as const;

// Base first, as the crates are piled.
export const START: Pr[] = [
  {
    id: 412,
    title: "Save upload progress",
    stack: "uploads",
    phase: "review",
    reviewer: "Mina",
    summary: "Uploads remember how far they got, so a dropped connection no longer starts them over.",
    shot: "resume",
    before: "Connection drops, upload restarts",
    after: "Upload continues from 64%",
    steps: [
      "Started the app",
      "Uploaded a 240 MB album",
      "Cut the connection at 64%",
      "Reconnected and finished",
      "Compared every file",
    ],
    judges: [
      "The upload finishes with every file intact.",
      "Progress stays at 64% after reconnecting.",
      "Progress is saved once per file, as planned.",
    ],
    ready: "The change matches the request and every file arrived.",
  },
  {
    id: 413,
    title: "Resume after reconnecting",
    stack: "uploads",
    phase: "review",
    reviewer: "Mina",
    summary: "Paused uploads pick themselves up as soon as the connection returns.",
    shot: "resume",
    before: "Waits for someone to press Retry",
    after: "Resumes by itself",
    steps: [
      "Started the app",
      "Paused three uploads",
      "Went offline for a minute",
      "Reconnected",
      "Waited for all three",
    ],
    judges: [
      "All three uploads resumed without a click.",
      "The Retry button is gone, as intended.",
      "Listeners are removed when the page closes.",
    ],
    ready: "It works on top of #412 and nothing else changed.",
  },
  {
    id: 414,
    title: "Show upload progress",
    stack: "uploads",
    phase: "verifying",
    summary: "One bar for the whole album, with the number of files left.",
    shot: "progress",
    before: "A spinner with no detail",
    after: "One bar and the files left",
    steps: [
      "Started the app",
      "Uploaded 84 photos",
      "Checked the count at each step",
      "Repeated on a phone-size screen",
      "Compared the final count",
    ],
    judges: [
      "The count reaches zero when the album is done.",
      "The bar is clear at both screen sizes.",
      "It reads the progress saved in #412.",
    ],
    ready: "The count is right at both screen sizes.",
  },
  {
    id: 415,
    title: "Upload several albums",
    stack: "uploads",
    phase: "building",
    summary: "Drop several albums at once. Each one gets its own progress bar.",
    steps: ["Start the app", "Drop three albums", "Cancel the second", "Finish the others"],
    judges: ["", "", ""],
    ready: "",
  },
  {
    id: 408,
    title: "Index photo captions",
    stack: "search",
    phase: "review",
    reviewer: "Jo",
    summary: "Search looks at captions as well as album names.",
    shot: "captions",
    before: "“Heron” finds nothing",
    after: "“Heron” finds three photos",
    steps: ["Started the app", "Indexed 4,000 captions", "Searched for “heron”", "Edited a caption and searched again"],
    judges: [
      "New and edited captions both appear.",
      "Three results, each with its caption.",
      "The index updates without a full rebuild.",
    ],
    ready: "Results match the captions in the test library.",
  },
  {
    id: 409,
    title: "Search as you type",
    stack: "search",
    phase: "ready",
    reviewer: "Jo",
    summary: "Albums appear while you type, so you can open one without leaving the page.",
    shot: "search",
    before: "Type, press Search, wait",
    after: "Matching albums appear as you type",
    steps: [
      "Started the app",
      "Typed “lake” one letter at a time",
      "Opened a result with the keyboard",
      "Searched for a word with no match",
      "Repeated on a phone-size screen",
    ],
    judges: [
      "The right albums appear after two letters.",
      "The list lines up with the field on both screens.",
      "Old requests are cancelled as you type.",
    ],
    ready: "It does what you asked, the proof is current, and the change is small enough to review in one sitting.",
  },
  {
    id: 410,
    title: "Highlight matching words",
    stack: "search",
    phase: "verifying",
    summary: "The letters you typed stand out in each result.",
    shot: "search",
    before: "Plain results",
    after: "Matching letters in bold",
    steps: ["Started the app", "Typed “lake”", "Checked accents and capitals", "Repeated on a phone-size screen"],
    judges: [
      "Matches are marked in every result.",
      "Bold text does not shift the list.",
      "Captions are escaped before marking.",
    ],
    ready: "Matches are marked correctly, accents included.",
  },
  {
    id: 405,
    title: "Fix album sort order",
    phase: "ready",
    reviewer: "Mina",
    summary: "Newest albums come first again. The sort was comparing dates as text.",
    shot: "sort",
    before: "Sorted by the date’s first digit",
    after: "Newest first",
    steps: [
      "Started the app",
      "Opened a library with 40 albums",
      "Sorted by newest, then oldest",
      "Added an album and sorted again",
    ],
    judges: [
      "The order is right in both directions.",
      "The new album lands at the top.",
      "Dates are compared as dates.",
    ],
    ready: "The bug is gone, and a new test fails without the fix.",
  },
  {
    id: 411,
    title: "Add a photo trash",
    phase: "question",
    reviewer: "Jo",
    summary: "This changes what people expect when they delete a photo, so it needs your call before work continues.",
    shot: "trash",
    before: "Delete after 30 days",
    after: "Keep until emptied",
    steps: [],
    judges: ["", "", ""],
    ready: "",
  },
  {
    id: 407,
    title: "Dark album page",
    phase: "review",
    reviewer: "Jo",
    summary: "The album page follows the system theme.",
    shot: "dark",
    before: "Always light",
    after: "Follows the system",
    steps: ["Started the app", "Switched the system theme", "Opened four albums", "Repeated on a phone-size screen"],
    judges: [
      "The theme changes without a reload.",
      "Text is easy to read in all four albums.",
      "Colours come from the shared theme.",
    ],
    ready: "Both themes look right on both screen sizes.",
  },
];
