import type { Field } from "./forms";
import { date, num, select, text } from "./calc-fields";

const today = new Date().toISOString().slice(0, 10);
const inDays = (days: number) =>
  new Date(Date.now() + days * 86400000).toISOString().slice(0, 10);

export const healthFields: Record<string, Field[]> = {
  bmi: [
    num("weight", "Weight", 70, { suffix: "kg" }),
    num("height", "Height", 175, { suffix: "cm" }),
  ],
  bmr: [
    select("sex", "Sex", "male", [
      { value: "male", label: "Male" },
      { value: "female", label: "Female" },
    ]),
    num("weight", "Weight", 70, { suffix: "kg" }),
    num("height", "Height", 175, { suffix: "cm" }),
    num("age", "Age", 30, { suffix: "years" }),
  ],
  tdee: [
    select("sex", "Sex", "male", [
      { value: "male", label: "Male" },
      { value: "female", label: "Female" },
    ]),
    num("weight", "Weight", 70, { suffix: "kg" }),
    num("height", "Height", 175, { suffix: "cm" }),
    num("age", "Age", 30),
    select("activity", "Activity", "moderate", [
      { value: "sedentary", label: "Sedentary" },
      { value: "light", label: "Lightly active" },
      { value: "moderate", label: "Moderately active" },
      { value: "active", label: "Very active" },
      { value: "athlete", label: "Athlete" },
    ]),
  ],
  "calories-burned": [
    num("weight", "Weight", 70, { suffix: "kg" }),
    num("minutes", "Duration", 30, { suffix: "min" }),
    select("activity", "Activity", "run", [
      { value: "walk", label: "Walking (4 km/h)" },
      { value: "run", label: "Running (9 km/h)" },
      { value: "cycle", label: "Cycling (moderate)" },
      { value: "swim", label: "Swimming" },
      { value: "weight", label: "Weight training" },
      { value: "yoga", label: "Yoga" },
    ]),
  ],
  "body-fat": [
    select("sex", "Sex", "male", [
      { value: "male", label: "Male" },
      { value: "female", label: "Female" },
    ]),
    num("waist", "Waist", 85, { suffix: "cm" }),
    num("neck", "Neck", 38, { suffix: "cm" }),
    num("height", "Height", 175, { suffix: "cm" }),
    num("hip", "Hip (women)", 95, { suffix: "cm" }),
  ],
  "ideal-weight": [
    num("height", "Height", 175, { suffix: "cm" }),
    select("sex", "Sex", "male", [
      { value: "male", label: "Male" },
      { value: "female", label: "Female" },
    ]),
  ],
  "water-intake": [
    num("weight", "Weight", 70, { suffix: "kg" }),
    num("exercise", "Exercise", 30, { suffix: "min" }),
    select("climate", "Climate", "temperate", [
      { value: "cool", label: "Cool" },
      { value: "temperate", label: "Temperate" },
      { value: "hot", label: "Hot" },
    ]),
  ],
  macros: [
    num("calories", "Daily calories", 2200),
    select("goal", "Goal", "balanced", [
      { value: "balanced", label: "Balanced" },
      { value: "high-protein", label: "High protein" },
      { value: "low-carb", label: "Lower carb" },
    ]),
  ],
  protein: [
    num("weight", "Weight", 70, { suffix: "kg" }),
    select("activity", "Activity", "moderate", [
      { value: "sedentary", label: "Sedentary" },
      { value: "moderate", label: "Moderately active" },
      { value: "strength", label: "Strength training" },
      { value: "endurance", label: "Endurance athlete" },
    ]),
  ],
  pace: [
    num("distance", "Distance", 10, { min: 0.01, suffix: "km" }),
    text("time", "Time", "50:00", { help: "hh:mm:ss or mm:ss" }),
  ],
  "finish-time": [
    num("distance", "Distance", 21.0975, { min: 0.01, suffix: "km" }),
    text("pace", "Pace", "5:30", { help: "min/km" }),
  ],
  "heart-zones": [
    num("age", "Age", 30),
    num("resting", "Resting heart rate", 60),
  ],
  "one-rep-max": [
    num("weight", "Weight lifted", 80),
    num("reps", "Reps", 5, { min: 1, max: 30 }),
  ],
  "due-date": [
    date("lmp", "First day of last period", {
      defaultValue: new Date().toISOString().slice(0, 10),
    }),
    num("cycle", "Cycle length", 28, { min: 20, max: 45 }),
  ],
  sleep: [
    select(
      "wake",
      "Wake-up time",
      "07:00",
      Array.from({ length: 24 }, (_, hour) => ({
        value: `${String(hour).padStart(2, "0")}:00`,
        label: `${String(hour).padStart(2, "0")}:00`,
      })),
    ),
  ],
  steps: [
    num("steps", "Steps", 10000, { min: 0 }),
    num("height", "Height", 175, { suffix: "cm" }),
    select("sex", "Sex", "male", [
      { value: "male", label: "Male" },
      { value: "female", label: "Female" },
    ]),
  ],
  "waist-hip": [
    num("waist", "Waist", 85, { suffix: "cm" }),
    num("hip", "Hip", 100, { suffix: "cm" }),
    select("sex", "Sex", "male", [
      { value: "male", label: "Male" },
      { value: "female", label: "Female" },
    ]),
  ],
  "lean-mass": [
    num("weight", "Weight", 70, { suffix: "kg" }),
    num("height", "Height", 175, { suffix: "cm" }),
    select("sex", "Sex", "male", [
      { value: "male", label: "Male" },
      { value: "female", label: "Female" },
    ]),
  ],
  bac: [
    num("drinks", "Standard drinks", 2, { min: 0 }),
    num("weight", "Weight", 70, { suffix: "kg" }),
    num("hours", "Hours since first drink", 1, { min: 0 }),
    select("sex", "Sex", "male", [
      { value: "male", label: "Male" },
      { value: "female", label: "Female" },
    ]),
  ],
  ovulation: [
    date("lmp", "First day of last period", {
      defaultValue: new Date().toISOString().slice(0, 10),
    }),
    num("cycle", "Cycle length", 28, { min: 20, max: 45 }),
  ],
};

export const timeFields: Record<string, Field[]> = {
  age: [
    date("birth", "Date of birth", { defaultValue: "1990-01-01" }),
    date("on", "Age at date", { defaultValue: today }),
  ],
  "date-diff": [
    date("start", "Start date", { defaultValue: today }),
    date("end", "End date", { defaultValue: inDays(30) }),
  ],
  "add-days": [
    date("date", "Start date", { defaultValue: today }),
    num("days", "Days to add", 30),
  ],
  "subtract-days": [
    date("date", "Start date", { defaultValue: today }),
    num("days", "Days to subtract", 30),
  ],
  countdown: [date("date", "Target date", { defaultValue: inDays(30) })],
  "days-until": [date("date", "Target date", { defaultValue: inDays(30) })],
  workdays: [
    date("start", "Start date", { defaultValue: today }),
    date("end", "End date", { defaultValue: inDays(30) }),
    text("holidays", "Holidays (YYYY-MM-DD, comma separated)", "", {
      full: true,
    }),
  ],
  epoch: [
    text("timestamp", "Unix timestamp", String(Math.floor(Date.now() / 1000)), {
      help: "Seconds or milliseconds. Pick a date instead if you prefer.",
    }),
    date("date", "Or pick a date"),
  ],
  timezone: [
    text("datetime", "Date & time", new Date().toISOString().slice(0, 16)),
    text("from", "From time zone", "UTC"),
    text("to", "To time zone", "America/New_York"),
  ],
  "week-number": [date("date", "Date", { defaultValue: today })],
  "day-of-year": [date("date", "Date", { defaultValue: today })],
  "leap-year": [num("year", "Year", new Date().getFullYear(), { min: 1 })],
  "date-format": [
    date("date", "Date", { defaultValue: today }),
    select("style", "Style", "long", [
      { value: "short", label: "Short" },
      { value: "medium", label: "Medium" },
      { value: "long", label: "Long" },
      { value: "full", label: "Full" },
      { value: "iso", label: "ISO" },
    ]),
  ],
  duration: [
    num("hours1", "Hours (first)", 1),
    num("minutes1", "Minutes (first)", 45),
    num("seconds1", "Seconds (first)", 30),
    num("hours2", "Hours (second)", 0),
    num("minutes2", "Minutes (second)", 30),
    num("seconds2", "Seconds (second)", 15),
  ],
  "time-card": [
    text("start", "Clock in", "09:00"),
    text("end", "Clock out", "17:30"),
    num("break", "Unpaid break", 30, { suffix: "min" }),
    num("rate", "Hourly rate", 25, { suffix: "$" }),
  ],
  "meeting-planner": [
    text("date", "Date", new Date().toISOString().slice(0, 10)),
    text(
      "zones",
      "Zones (comma separated)",
      "America/New_York, Europe/London, Asia/Kolkata",
      { full: true },
    ),
  ],
};
