// Building and reading the files the user downloads.

import api from "../api/axios";
import { coverOf } from "./covers";

const day = (date = new Date()) => {
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

const download = (content, type, name) => {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  // Some browsers start reading the file only after this function returns
  setTimeout(() => URL.revokeObjectURL(url), 60000);
};

const toDataUrl = (blob) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });

// Returns how many of the user's own covers couldn't be included
export const downloadBackup = async () => {
  const { data } = await api.get("/backup");
  let missing = 0;
  for (const item of data.library) {
    if (item.customCover) {
      try {
        const response = await fetch(coverOf(item));
        if (!response.ok) throw new Error(response.statusText);
        item.cover = await toDataUrl(await response.blob());
      } catch {
        missing += 1;
      }
    }
    delete item.customCover;
  }
  download(JSON.stringify(data), "application/json", `hwalog-backup-${day()}.json`);
  return missing;
};

export const readBackup = async (file) => {
  let data;
  try {
    data = JSON.parse(await file.text());
  } catch {
    data = null;
  }
  const lists = [data?.library, data?.moments, data?.history];
  if (data?.app !== "HwaLog" || !lists.every(Array.isArray)) {
    throw new Error("That file isn't a HwaLog backup. Choose one named hwalog-backup, ending in .json.");
  }
  return data;
};

export const restoreBackup = async ({ library, ...rest }) => {
  const covers = new Map();
  const titles = library.map((item) => {
    const { cover, ...fields } = item ?? {};
    if (typeof cover === "string" && cover.startsWith("data:image/")) covers.set(fields.mangaId, cover);
    return fields;
  });

  const { data } = await api.post("/backup", { ...rest, library: titles });

  let missing = 0;
  for (const { _id, mangaId } of data.titles) {
    if (!covers.has(mangaId)) continue;
    try {
      const image = await (await fetch(covers.get(mangaId))).blob();
      await api.put(`/list/${_id}/cover`, image, { headers: { "Content-Type": image.type } });
    } catch {
      missing += 1;
    }
  }
  return { ...data, titles: data.titles.length, missingCovers: missing };
};

const COLUMNS = [
  ["Title", (i) => i.title],
  ["Status", (i) => i.status],
  ["Chapters read", (i) => i.chaptersRead],
  ["Total chapters", (i) => i.totalChapters],
  ["Rating", (i) => i.userRating],
  ["Type", (i) => i.type],
  ["Genres", (i) => i.genres.join(", ")],
  ["Link", (i) => i.readLink],
  ["Notes", (i) => i.notes],
  ["Added", (i) => day(new Date(i.addedAt))],
  ["Last updated", (i) => day(new Date(i.updatedAt))],
];

const cell = (value) => {
  let text = String(value ?? "");
  // Spreadsheets run text starting with these as a formula
  if (typeof value === "string" && /^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
};

export const downloadSpreadsheet = (items) => {
  const rows = [COLUMNS.map(([name]) => name), ...items.map((i) => COLUMNS.map(([, get]) => get(i)))];
  const csv = rows.map((row) => row.map(cell).join(",")).join("\r\n");
  // The leading mark makes Excel read accents and Korean correctly
  download(`\uFEFF${csv}`, "text/csv;charset=utf-8", `hwalog-library-${day()}.csv`);
};
