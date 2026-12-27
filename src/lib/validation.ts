import { z } from "zod";

export const questionOptionSchema = z.object({
  id: z.string().optional(),
  label: z.string().trim().min(1, "Option text is required").max(200),
  isCorrect: z.boolean(),
});

export const questionInputSchema = z
  .object({
    prompt: z.string().trim().min(3, "Question prompt must be at least 3 characters").max(500),
    type: z.enum(["multiple_choice", "true_false"]).default("multiple_choice"),
    difficulty: z.enum(["easy", "medium", "hard"]).default("medium"),
    timeLimit: z.coerce.number().int().min(5).max(180).default(20),
    points: z.coerce.number().int().min(100).max(5000).default(1000),
    explanation: z.string().trim().max(500).optional(),
    options: z.array(questionOptionSchema).min(2, "Provide at least 2 options").max(6),
  })
  .refine((data) => data.options.some((opt) => opt.isCorrect), {
    message: "Mark at least one option as correct.",
    path: ["options"],
  });

export const createQuizSchema = z.object({
  title: z.string().trim().min(2, "Quiz title is required").max(120),
  description: z.string().trim().max(400).optional(),
  category: z.string().trim().max(60).optional(),
  isPublic: z.boolean().optional(),
});

export const createRoomSchema = z.object({
  title: z.string().trim().min(2, "Room title is required").max(120),
  hostName: z.string().trim().max(60).optional(),
  quizId: z.string().trim().optional(),
});

export const roomActionSchema = z.object({
  action: z.enum(["start", "next", "reveal", "finish", "reset"]),
});

export const joinRoomSchema = z.object({
  nickname: z.string().trim().min(1, "Nickname is required").max(32),
});

export const submitAnswerSchema = z.object({
  playerId: z.string().min(1),
  questionId: z.string().min(1),
  optionId: z.string().min(1),
});
