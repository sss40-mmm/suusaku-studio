import { TestDocument } from '../types/test';
import { createStarterExamDocument } from '../engine/mathGenerator';

const STORAGE_KEY = 'suusaku_studio_tests_v1';
const ACTIVE_ID_KEY = 'suusaku_studio_active_test_id_v1';

export function loadAllTests(): TestDocument[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const starter = createStarterExamDocument();
      saveAllTests([starter]);
      return [starter];
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      const starter = createStarterExamDocument();
      saveAllTests([starter]);
      return [starter];
    }
    return parsed as TestDocument[];
  } catch {
    const starter = createStarterExamDocument();
    return [starter];
  }
}

export function saveAllTests(tests: TestDocument[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tests));
  } catch (err) {
    console.error('Failed to persist tests to localStorage:', err);
  }
}

export function loadActiveTestId(fallbackId: string): string {
  try {
    return localStorage.getItem(ACTIVE_ID_KEY) || fallbackId;
  } catch {
    return fallbackId;
  }
}

export function saveActiveTestId(id: string): void {
  try {
    localStorage.setItem(ACTIVE_ID_KEY, id);
  } catch {
    // ignore storage quota error
  }
}

export function exportTestAsJsonFile(doc: TestDocument): void {
  const blob = new Blob([JSON.stringify(doc, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const safeName = doc.title.replace(/[\\/:*?"<>|]/g, '_') || 'math_test';
  a.href = url;
  a.download = `${safeName}.suusaku.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
