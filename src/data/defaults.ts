import type { AppState, HabitTemplate } from "../types";

/**
 * A sentinel "beginning of time" so the seeded habits apply to every tracked
 * day (no retroactive streak breaks from a late createdAt).
 */
const EPOCH = "2000-01-01";

export const DEFAULT_TEMPLATES: HabitTemplate[] = [
  // ── Morning ────────────────────────────────────────────────────────────
  {
    id: "m_natural_light",
    type: "morning",
    title: "Natural Light Capture",
    description:
      "Look outside through the window for 5-10 minutes within the first half-hour of waking up to anchor your biological clock.",
    order: 0,
    createdAt: EPOCH,
  },
  {
    id: "m_mindset_reset",
    type: "morning",
    title: "5-Minute Mindset Reset",
    description:
      "Spend 5 minutes on quiet breathing or mindfulness before diving into your phone or emails.",
    order: 1,
    createdAt: EPOCH,
  },
  {
    id: "m_mobility",
    type: "morning",
    title: "20-Minute Mobility Stretch",
    description:
      "Complete a full-body stretching routine to release tension and wake up your muscles.",
    order: 2,
    createdAt: EPOCH,
  },
  {
    id: "m_oral_hygiene",
    type: "morning",
    title: "Upgraded Oral Hygiene",
    description:
      "Brush your teeth and tongue to keep your mouth clean, fresh, and bacteria-free for the day ahead.",
    order: 3,
    createdAt: EPOCH,
  },
  {
    id: "m_skin_shield",
    type: "morning",
    title: "Simple Skin Shield",
    description:
      "Cleanse, and moisturize your face to protect your skin barrier.",
    order: 4,
    createdAt: EPOCH,
  },

  // ── Evening ────────────────────────────────────────────────────────────
  {
    id: "e_food_cutoff",
    type: "evening",
    title: "7:00 PM Hard Food Cutoff",
    description:
      "Stop eating all meals and snacks to give your digestive system a full 3.5-hour rest before sleep.",
    order: 0,
    createdAt: EPOCH,
  },
  {
    id: "e_ambient_transition",
    type: "evening",
    title: "The Ambient Transition",
    description:
      "Turn off bright overhead lights by 8:30 PM; switch to soft, dim bedside lamps or warm ambient lighting.",
    order: 1,
    createdAt: EPOCH,
  },
  {
    id: "e_digital_sunset",
    type: "evening",
    title: "9:30 PM 60-Minute Digital Sunset",
    description:
      "Put away all phones, tablets, and laptops to let your mind wind down.",
    order: 2,
    createdAt: EPOCH,
  },
  {
    id: "e_cool_room",
    type: "evening",
    title: "Cool Room Prep",
    description:
      "Lower the thermostat or crack a window to drop your bedroom temperature to a cool 65-68°F (18-20°C).",
    order: 3,
    createdAt: EPOCH,
  },
  {
    id: "e_bedtime_anchor",
    type: "evening",
    title: "10:30 PM Bedtime Anchor",
    description:
      "Lights out to protect your sleep window and train your body's natural internal clock.",
    order: 4,
    createdAt: EPOCH,
  },
];

export function createInitialState(): AppState {
  return {
    templates: DEFAULT_TEMPLATES.map((t) => ({ ...t })),
    days: {},
    version: 1,
  };
}
