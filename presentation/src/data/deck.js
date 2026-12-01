import {
  FullER,
  ApiReference,
  AccessDetail,
  Release,
} from "../slides/Reference";
import { modules } from "./api";
import { Title, Problem, Features, Technology } from "../slides/Intro";
import { Architecture, Database, Auth, Api } from "../slides/Engineering";
import { Savings, Balance, Demo, Conclusion, Closing } from "../slides/Finance";
export const sections = [
  "Introduction",
  "Backend Implementation",
  "Business Logic & Demonstration",
  "Conclusion",
];
const mainSlides = [
  [
    Title,
    "MoneyWise — Personal Financial Tracker Backend",
    0,
    "0:20",
    "Introduce yourself and the project. Ask the audience to think of a purchase they are saving for.",
  ],
  [
    Problem,
    "Problem Statement & Project Objectives",
    0,
    "0:45",
    "Use rent and a laptop fund as two different commitments. Ask what the account holder can spend today.",
  ],
  [
    Features,
    "Core Features & Functionalities",
    0,
    "0:55",
    "Follow one salary entry from category selection to the balance. Mention avatar management briefly, then focus on the financial features.",
  ],
  [
    Technology,
    "Technology Stack & Development Tools",
    1,
    "0:40",
    "Explain the role of the MySQL driver and its promise interface. OpenAPI is a contract reference. The backend package test script is a placeholder.",
  ],
  [
    Architecture,
    "Backend Architecture & Request Flow",
    1,
    "1:00",
    "Trace a protected balance read. Middleware loads the account, then the balance controller passes its ID and the pool to readBalance. Malformed JSON receives 400 and oversized JSON receives 413.",
  ],
  [
    Database,
    "Database Design & Entity Relationships",
    1,
    "1:00",
    "Follow users → savings_goals → savings_allocations. Explain that shared categories have a null owner and that the two token tables use binary hashes as their primary keys. Money columns use DECIMAL(10,2).",
  ],
  [
    Auth,
    "Authentication, Authorization & API Security",
    1,
    "1:00",
    "Registration returns a user. Login creates the session. The refresh cookie is restricted to /api/auth and marked Secure in production. Refresh rotates a hash under a row lock. Distinguish verifying identity from checking record ownership.",
  ],
  [
    Api,
    "RESTful API Design & Endpoint Structure",
    1,
    "0:50",
    "Introduce the /api prefix. Read the PATCH body and its error field aloud. A profile avatar uses multipart upload while the allocation uses JSON.",
  ],
  [
    Savings,
    "Savings Goals & Fund Allocation Logic",
    2,
    "1:15",
    "Trace a $500 goal with $200 reserved ($300 remaining gap) inside one transaction: (1) validate positive 2-decimal amount, (2) lock user row and load goal, (3) Limit 1: active and ≤ $300 gap or 400 rollback, (4) Limit 2: readBalance check ≤ available_balance or 400 rollback, (5) insert allocation, compare integer cents to mark completed on exact fill, and commit.",
  ],
  [
    Balance,
    "Available Balance Calculation & Business Rules",
    2,
    "1:00",
    "Read the formula aloud. Goal creation alone does not reserve money. A completed goal stays in the SQL sum until released.",
  ],
  [
    Demo,
    "Live API Demonstration & Testing",
    2,
    "2:30",
    "Click the monitor to open MoneyWise. Show an income, an expense, and a savings contribution. Point out the available balance, then return to the presentation.",
  ],
  [
    Conclusion,
    "Challenges, Future Improvements & Conclusion",
    3,
    "0:25",
    "Explain why the team needed one shared database. Describe the proposed admin role for viewing registered accounts.",
  ],
].map(([Component, title, section, time, notes], index) => ({
  topic: index + 1,
  headline: title,
  part: 1,
  id: "slide-" + (index + 1),
  Component,
  title,
  section: sections[section],
  time,
  notes,
}));

function ref(topic, part, Component, title, notes, props = {}, time = "0:25") {
  return {
    topic,
    part,
    Component,
    title,
    notes,
    props,
    time,
    headline: mainSlides[topic - 1].title,
    section: mainSlides[topic - 1].section,
    id: "ref-" + topic + "-" + part,
    reference: true,
  };
}
export const slides = [
  ...mainSlides,
  {
    ...mainSlides[11],
    part: 2,
    id: "slide-24",
    Component: Closing,
    title: "Thank you / Q&A",
    time: "0:05",
    notes: "Thank the audience and invite questions.",
  },
  ref(
    6,
    2,
    FullER,
    "Full attribute ERD",
    "Trace users.id to categories.user_id. The nullable foreign key allows shared categories. Follow the goal-to-allocation branch next.",
  ),
  ref(
    7,
    2,
    AccessDetail,
    "Resource authorization",
    "Trace the authenticated user ID into the ownership predicate, then compare the two income lists.",
  ),
  ...modules.map((m, i) =>
    ref(8, i + 2, ApiReference, m.title, m.caption, { module: m }, "0:30"),
  ),
  ref(
    9,
    2,
    Release,
    "Release and deletion",
    "Contrast the 409 confirmation response with a confirmed deletion. The cascade changes the next computed balance.",
  ),
].sort((a, b) => a.topic - b.topic || a.part - b.part);
export const topicCode = (s) => String(s.topic).padStart(2, "0") + "." + s.part;
