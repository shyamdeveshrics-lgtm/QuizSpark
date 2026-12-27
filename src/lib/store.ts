import fs from "fs";
import path from "path";
import crypto from "crypto";
import type {
  LeaderboardEntry,
  Player,
  Question,
  Quiz,
  Room,
  SafeQuestion,
} from "./types";

interface StoreData {
  quizzes: Quiz[];
  rooms: Room[];
}

const DATA_DIR = path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "quizspark-store.json");

function createId(prefix = "id"): string {
  return `${prefix}_${crypto.randomBytes(6).toString("hex")}`;
}

function createSeedQuizzes(): Quiz[] {
  const now = new Date().toISOString();
  return [
    {
      id: "quiz_web_basics",
      title: "Web & Real-Time Fundamentals",
      description:
        "Test your knowledge of HTTP, WebSockets, browsers, and modern frontend concepts.",
      category: "Technology",
      isPublic: true,
      createdAt: now,
      updatedAt: now,
      questions: [
        {
          id: "q_ws_1",
          prompt:
            "Which protocol enables full-duplex, real-time communication over a single TCP connection?",
          type: "multiple_choice",
          difficulty: "easy",
          timeLimit: 20,
          points: 1000,
          explanation:
            "WebSockets keep a persistent connection open so both client and server can push messages anytime.",
          options: [
            { id: "opt_1", label: "WebSocket", isCorrect: true },
            { id: "opt_2", label: "SMTP", isCorrect: false },
            { id: "opt_3", label: "FTP", isCorrect: false },
            { id: "opt_4", label: "DNS", isCorrect: false },
          ],
          createdAt: now,
        },
        {
          id: "q_http_2",
          prompt: "Which HTTP status code indicates a resource was not found?",
          type: "multiple_choice",
          difficulty: "easy",
          timeLimit: 15,
          points: 1000,
          explanation: "HTTP 404 Not Found means the server could not locate the requested route or resource.",
          options: [
            { id: "opt_1", label: "200 OK", isCorrect: false },
            { id: "opt_2", label: "301 Moved", isCorrect: false },
            { id: "opt_3", label: "404 Not Found", isCorrect: true },
            { id: "opt_4", label: "500 Server Error", isCorrect: false },
          ],
          createdAt: now,
        },
        {
          id: "q_tf_3",
          prompt: "True or False: JSON keys must be wrapped in double quotes.",
          type: "true_false",
          difficulty: "easy",
          timeLimit: 15,
          points: 800,
          explanation:
            "In valid JSON, all object property names (keys) must be double-quoted strings.",
          options: [
            { id: "opt_true", label: "True", isCorrect: true },
            { id: "opt_false", label: "False", isCorrect: false },
          ],
          createdAt: now,
        },
      ],
    },
    {
      id: "quiz_general_science",
      title: "Quick Science Challenge",
      description:
        "A fast-paced warm-up covering astronomy, physics, and biology essentials.",
      category: "Science",
      isPublic: true,
      createdAt: now,
      updatedAt: now,
      questions: [
        {
          id: "q_sci_1",
          prompt: "Which planet is known as the Red Planet?",
          type: "multiple_choice",
          difficulty: "easy",
          timeLimit: 15,
          points: 1000,
          explanation: "Mars gets its reddish color from iron oxide (rust) on its surface.",
          options: [
            { id: "opt_1", label: "Venus", isCorrect: false },
            { id: "opt_2", label: "Mars", isCorrect: true },
            { id: "opt_3", label: "Jupiter", isCorrect: false },
            { id: "opt_4", label: "Mercury", isCorrect: false },
          ],
          createdAt: now,
        },
        {
          id: "q_sci_2",
          prompt: "What is the chemical symbol for Gold?",
          type: "multiple_choice",
          difficulty: "medium",
          timeLimit: 20,
          points: 1000,
          explanation: "Au comes from the Latin word 'aurum', meaning gold.",
          options: [
            { id: "opt_1", label: "Ag", isCorrect: false },
            { id: "opt_2", label: "Gd", isCorrect: false },
            { id: "opt_3", label: "Au", isCorrect: true },
            { id: "opt_4", label: "Go", isCorrect: false },
          ],
          createdAt: now,
        },
        {
          id: "q_sci_3",
          prompt: "True or False: Sound travels faster in water than in air.",
          type: "true_false",
          difficulty: "medium",
          timeLimit: 15,
          points: 1000,
          explanation:
            "Water molecules are packed closer together than air molecules, allowing sound waves to propagate faster.",
          options: [
            { id: "opt_true", label: "True", isCorrect: true },
            { id: "opt_false", label: "False", isCorrect: false },
          ],
          createdAt: now,
        },
      ],
    },
  ];
}

declare global {
  var __quizsparkStore: StoreData | undefined;
}

function loadStore(): StoreData {
  if (globalThis.__quizsparkStore) {
    return globalThis.__quizsparkStore;
  }

  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, "utf-8");
      const parsed = JSON.parse(raw) as StoreData;
      if (Array.isArray(parsed.quizzes) && Array.isArray(parsed.rooms)) {
        globalThis.__quizsparkStore = parsed;
        return parsed;
      }
    }
  } catch {
    // Fall back to fresh seed store in memory.
  }

  const seeded: StoreData = {
    quizzes: createSeedQuizzes(),
    rooms: [],
  };
  globalThis.__quizsparkStore = seeded;
  persistStore(seeded);
  return seeded;
}

function persistStore(store: StoreData): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(store, null, 2), "utf-8");
  } catch {
    // Ignore write failures in read-only environments; in-memory store still works.
  }
}

export function generatePin(): string {
  const store = loadStore();
  let pin = "";
  let attempts = 0;
  do {
    pin = String(Math.floor(100000 + Math.random() * 900000));
    attempts++;
  } while (store.rooms.some((r) => r.pin === pin) && attempts < 100);
  return pin;
}

// ---------- Quizzes ----------

export function listQuizzes(): Quiz[] {
  return loadStore().quizzes;
}

export function getQuizById(id: string): Quiz | undefined {
  return loadStore().quizzes.find((q) => q.id === id);
}

export function createQuiz(input: {
  title: string;
  description?: string;
  category?: string;
  isPublic?: boolean;
}): Quiz {
  const store = loadStore();
  const now = new Date().toISOString();
  const quiz: Quiz = {
    id: createId("quiz"),
    title: input.title.trim(),
    description: input.description?.trim() ?? "",
    category: input.category?.trim() || "General",
    isPublic: input.isPublic ?? true,
    questions: [],
    createdAt: now,
    updatedAt: now,
  };
  store.quizzes.unshift(quiz);
  persistStore(store);
  return quiz;
}

export function addQuestionToQuiz(
  quizId: string,
  input: Omit<Question, "id" | "createdAt">
): Question | null {
  const store = loadStore();
  const quiz = store.quizzes.find((q) => q.id === quizId);
  if (!quiz) return null;

  const question: Question = {
    ...input,
    id: createId("q"),
    options: input.options.map((o, idx) => ({
      id: o.id || createId(`opt${idx}`),
      label: o.label.trim(),
      isCorrect: Boolean(o.isCorrect),
    })),
    createdAt: new Date().toISOString(),
  };

  quiz.questions.push(question);
  quiz.updatedAt = new Date().toISOString();
  persistStore(store);
  return question;
}

export function removeQuestionFromQuiz(quizId: string, questionId: string): boolean {
  const store = loadStore();
  const quiz = store.quizzes.find((q) => q.id === quizId);
  if (!quiz) return false;
  const before = quiz.questions.length;
  quiz.questions = quiz.questions.filter((q) => q.id !== questionId);
  if (quiz.questions.length === before) return false;
  quiz.updatedAt = new Date().toISOString();
  persistStore(store);
  return true;
}

export function deleteQuiz(quizId: string): boolean {
  const store = loadStore();
  const before = store.quizzes.length;
  store.quizzes = store.quizzes.filter((q) => q.id !== quizId);
  if (store.quizzes.length === before) return false;
  persistStore(store);
  return true;
}

// ---------- Rooms ----------

export function listRooms(): Room[] {
  return loadStore().rooms;
}

export function getRoomByPin(pin: string): Room | undefined {
  const cleaned = pin.replace(/\D/g, "");
  return loadStore().rooms.find((r) => r.pin === cleaned);
}

export function createRoom(input: {
  title: string;
  hostName?: string;
  quizId?: string;
  questions?: Question[];
}): Room {
  const store = loadStore();
  const now = new Date().toISOString();
  let assignedQuestions: Question[] = [];

  if (input.quizId) {
    const quiz = store.quizzes.find((q) => q.id === input.quizId);
    if (quiz) {
      assignedQuestions = quiz.questions.map((q) => ({
        ...q,
        options: q.options.map((o) => ({ ...o })),
      }));
    }
  } else if (input.questions?.length) {
    assignedQuestions = input.questions.map((q) => ({
      ...q,
      id: q.id || createId("q"),
      createdAt: q.createdAt || now,
      options: q.options.map((o, idx) => ({
        id: o.id || createId(`opt${idx}`),
        label: o.label.trim(),
        isCorrect: Boolean(o.isCorrect),
      })),
    }));
  }

  const room: Room = {
    pin: generatePin(),
    title: input.title.trim(),
    hostName: input.hostName?.trim() || "Host",
    status: "waiting",
    questions: assignedQuestions,
    currentQuestionIndex: -1,
    questionStartedAt: null,
    revealAnswer: false,
    players: [],
    createdAt: now,
    updatedAt: now,
  };

  store.rooms.unshift(room);
  persistStore(store);
  return room;
}

export function deleteRoom(pin: string): boolean {
  const store = loadStore();
  const cleaned = pin.replace(/\D/g, "");
  const before = store.rooms.length;
  store.rooms = store.rooms.filter((r) => r.pin !== cleaned);
  if (store.rooms.length === before) return false;
  persistStore(store);
  return true;
}

export function assignQuestionToRoom(
  pin: string,
  input: Omit<Question, "id" | "createdAt">
): Room | null {
  const store = loadStore();
  const room = store.rooms.find((r) => r.pin === pin.replace(/\D/g, ""));
  if (!room) return null;

  const question: Question = {
    ...input,
    id: createId("rq"),
    prompt: input.prompt.trim(),
    explanation: input.explanation?.trim() || undefined,
    options: input.options.map((o, idx) => ({
      id: o.id || createId(`opt${idx}`),
      label: o.label.trim(),
      isCorrect: Boolean(o.isCorrect),
    })),
    createdAt: new Date().toISOString(),
  };

  room.questions.push(question);
  room.updatedAt = new Date().toISOString();
  persistStore(store);
  return room;
}

export function assignQuizToRoom(pin: string, quizId: string): Room | null {
  const store = loadStore();
  const room = store.rooms.find((r) => r.pin === pin.replace(/\D/g, ""));
  const quiz = store.quizzes.find((q) => q.id === quizId);
  if (!room || !quiz) return null;

  const cloned = quiz.questions.map((q) => ({
    ...q,
    id: createId("rq"),
    options: q.options.map((o) => ({ ...o })),
  }));

  room.questions.push(...cloned);
  room.updatedAt = new Date().toISOString();
  persistStore(store);
  return room;
}

export function removeQuestionFromRoom(pin: string, questionId: string): Room | null {
  const store = loadStore();
  const room = store.rooms.find((r) => r.pin === pin.replace(/\D/g, ""));
  if (!room) return null;

  room.questions = room.questions.filter((q) => q.id !== questionId);
  if (room.currentQuestionIndex >= room.questions.length) {
    room.currentQuestionIndex = room.questions.length - 1;
  }
  room.updatedAt = new Date().toISOString();
  persistStore(store);
  return room;
}

export function updateRoomAction(
  pin: string,
  action: "start" | "next" | "reveal" | "finish" | "reset"
): Room | { error: string } | null {
  const store = loadStore();
  const room = store.rooms.find((r) => r.pin === pin.replace(/\D/g, ""));
  if (!room) return null;

  const now = new Date().toISOString();

  switch (action) {
    case "start": {
      if (room.questions.length === 0) {
        return { error: "Assign at least one question before starting the room." };
      }
      room.status = "active";
      room.currentQuestionIndex = 0;
      room.questionStartedAt = now;
      room.revealAnswer = false;
      break;
    }
    case "reveal": {
      if (room.status !== "active") {
        return { error: "Room is not active." };
      }
      room.revealAnswer = true;
      break;
    }
    case "next": {
      if (room.status !== "active") {
        return { error: "Room is not active." };
      }
      if (room.currentQuestionIndex + 1 < room.questions.length) {
        room.currentQuestionIndex += 1;
        room.questionStartedAt = now;
        room.revealAnswer = false;
      } else {
        room.status = "finished";
        room.revealAnswer = true;
      }
      break;
    }
    case "finish": {
      room.status = "finished";
      room.revealAnswer = true;
      break;
    }
    case "reset": {
      room.status = "waiting";
      room.currentQuestionIndex = -1;
      room.questionStartedAt = null;
      room.revealAnswer = false;
      room.players = room.players.map((p) => ({
        ...p,
        score: 0,
        streak: 0,
        answers: [],
      }));
      break;
    }
  }

  room.updatedAt = now;
  persistStore(store);
  return room;
}

export function joinRoom(
  pin: string,
  nickname: string
): { room: Room; player: Player } | null {
  const store = loadStore();
  const room = store.rooms.find((r) => r.pin === pin.replace(/\D/g, ""));
  if (!room) return null;

  const cleanName = nickname.trim().slice(0, 32);
  let player = room.players.find(
    (p) => p.nickname.toLowerCase() === cleanName.toLowerCase()
  );

  if (!player) {
    player = {
      id: createId("pl"),
      nickname: cleanName,
      score: 0,
      streak: 0,
      answers: [],
      joinedAt: new Date().toISOString(),
    };
    room.players.push(player);
    room.updatedAt = new Date().toISOString();
    persistStore(store);
  }

  return { room, player };
}

export function submitAnswer(input: {
  pin: string;
  playerId: string;
  questionId: string;
  optionId: string;
}):
  | {
      isCorrect: boolean;
      correctOptionId: string | null;
      explanation?: string;
      pointsAwarded: number;
      totalScore: number;
      streak: number;
      alreadyAnswered: boolean;
    }
  | { error: string } {
  const store = loadStore();
  const room = store.rooms.find((r) => r.pin === input.pin.replace(/\D/g, ""));
  if (!room) return { error: "Room not found." };

  const player = room.players.find((p) => p.id === input.playerId);
  if (!player) return { error: "Player not found in this room." };

  const question = room.questions.find((q) => q.id === input.questionId);
  if (!question) return { error: "Question not found." };

  const existing = player.answers.find((a) => a.questionId === input.questionId);
  const correctOpt = question.options.find((o) => o.isCorrect) ?? null;

  if (existing) {
    return {
      isCorrect: existing.isCorrect,
      correctOptionId: correctOpt?.id ?? null,
      explanation: question.explanation,
      pointsAwarded: existing.pointsAwarded,
      totalScore: player.score,
      streak: player.streak,
      alreadyAnswered: true,
    };
  }

  const chosen = question.options.find((o) => o.id === input.optionId);
  if (!chosen) return { error: "Invalid answer option." };

  const isCorrect = chosen.isCorrect;
  let pointsAwarded = 0;

  if (isCorrect) {
    const startedMs = room.questionStartedAt
      ? new Date(room.questionStartedAt).getTime()
      : Date.now();
    const elapsedSec = Math.max(0, (Date.now() - startedMs) / 1000);
    const ratio = Math.max(0, Math.min(1, 1 - elapsedSec / question.timeLimit));
    // Base 50% + up to 50% speed bonus
    pointsAwarded = Math.round(question.points * (0.5 + 0.5 * ratio));
    player.streak += 1;
    player.score += pointsAwarded;
  } else {
    player.streak = 0;
  }

  player.answers.push({
    questionId: question.id,
    optionId: chosen.id,
    isCorrect,
    pointsAwarded,
    answeredAt: new Date().toISOString(),
  });

  room.updatedAt = new Date().toISOString();
  persistStore(store);

  return {
    isCorrect,
    correctOptionId: correctOpt?.id ?? null,
    explanation: question.explanation,
    pointsAwarded,
    totalScore: player.score,
    streak: player.streak,
    alreadyAnswered: false,
  };
}

export function buildLeaderboard(room: Room): LeaderboardEntry[] {
  return [...room.players]
    .sort((a, b) => b.score - a.score || a.joinedAt.localeCompare(b.joinedAt))
    .map((player, index) => ({
      id: player.id,
      nickname: player.nickname,
      score: player.score,
      streak: player.streak,
      correctCount: player.answers.filter((a) => a.isCorrect).length,
      rank: index + 1,
    }));
}

export function toSafeQuestion(question: Question | null): SafeQuestion | null {
  if (!question) return null;
  return {
    id: question.id,
    prompt: question.prompt,
    type: question.type,
    difficulty: question.difficulty,
    timeLimit: question.timeLimit,
    points: question.points,
    options: question.options.map((o) => ({ id: o.id, label: o.label })),
  };
}
