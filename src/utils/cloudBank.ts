import { User, signInWithPopup, signOut } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  Unsubscribe,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  allowedEmailDomain,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  isFirebaseConfigured,
  OperationType,
} from '../firebase';
import {
  AssessmentCategory,
  Difficulty,
  GradeLevel,
  QuestionItem,
  TestDocument,
  TestSection,
} from '../types/test';
import { createId } from '../engine/mathGenerator';

export interface TeacherProfile {
  uid: string;
  displayName: string;
  schoolName: string;
  email: string;
}

export interface SharedQuestionRecord {
  id: string;
  authorUid: string;
  authorDisplayName: string;
  schoolName: string;
  grade: GradeLevel;
  unitName: string;
  category: AssessmentCategory;
  difficulty: Difficulty;
  points: number;
  promptSummary: string;
  question: QuestionItem;
  useCount: number;
  createdAtMs: number;
}

export interface CloudTestSummary {
  id: string;
  title: string;
  subtitle: string;
  grade: GradeLevel;
  layout: 'A4_PORTRAIT' | 'A3_PORTRAIT';
  questionCount: number;
  totalPoints: number;
  updatedAtMs: number;
  doc: TestDocument;
}

function sanitizeDocId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
  return cleaned.length > 0 ? cleaned : createId('doc');
}

/** Recursively strips undefined properties so Firestore native maps never fail. */
function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value
      .filter((item) => item !== undefined)
      .map((item) => stripUndefined(item)) as unknown as T;
  }
  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefined(v);
      }
    }
    return out as T;
  }
  return value;
}

function sanitizeQuestionForFirestore(q: QuestionItem): QuestionItem {
  const base: QuestionItem = {
    id: sanitizeDocId(q.id || createId('q')),
    recipeId: q.recipeId || 'custom',
    grade: q.grade === 1 || q.grade === 2 || q.grade === 3 ? q.grade : 1,
    unitName: (q.unitName || '数学').slice(0, 60),
    category: q.category === 'thinking' ? 'thinking' : 'knowledge',
    difficulty:
      q.difficulty === 'basic' || q.difficulty === 'advanced' ? q.difficulty : 'standard',
    points: Math.max(1, Math.min(50, Math.round(q.points || 4))),
    prompt: (q.prompt || '次の問いに答えなさい。').slice(0, 4000),
    answer: (q.answer || '').slice(0, 2000),
    explanation: (q.explanation || '').slice(0, 4000),
    answerBoxSize: q.answerBoxSize || 'medium',
  };
  if (q.diagram) base.diagram = stripUndefined(q.diagram);
  if (q.diagramLabel) base.diagramLabel = q.diagramLabel.slice(0, 60);
  if (q.boxedBlock) base.boxedBlock = stripUndefined(q.boxedBlock);
  if (q.choices && q.choices.length > 0) {
    base.choices = stripUndefined(q.choices.slice(0, 10));
  }
  if (q.choicesLayout) base.choicesLayout = q.choicesLayout;
  if (q.generatorOptions) base.generatorOptions = stripUndefined(q.generatorOptions);
  return base;
}

function summarizePrompt(prompt: string): string {
  const stripped = prompt
    .replace(/\$\$/g, '')
    .replace(/\$/g, '')
    .replace(/\[\[blank:([^\]]+)\]\]/g, '[$1]')
    .replace(/\[\[u:([^\]]+)\]\]/g, '$1')
    .replace(/\*\*/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return (stripped || '数学問題').slice(0, 230);
}

function toMillis(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (typeof val === 'number') return val;
  return Date.now();
}

export async function signInWithTeacherGoogle(): Promise<User> {
  if (!isFirebaseConfigured) {
    throw new Error('Firebaseの設定が見つかりません。');
  }
  const result = await signInWithPopup(auth, googleProvider);
  const user = result.user;

  if (!user.email || !user.emailVerified) {
    await signOut(auth);
    throw new Error('メール認証済みのGoogleアカウントでログインしてください。');
  }

  if (allowedEmailDomain) {
    const emailLower = user.email.toLowerCase();
    if (!emailLower.endsWith(`@${allowedEmailDomain}`)) {
      await signOut(auth);
      throw new Error(
        `このアプリは @${allowedEmailDomain} のアカウント専用に設定されています。`
      );
    }
  }

  return user;
}

export async function signOutTeacher(): Promise<void> {
  await signOut(auth);
}

export async function loadOrInitTeacherProfile(user: User): Promise<TeacherProfile> {
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data();
      return {
        uid: user.uid,
        displayName: String(data.displayName || user.displayName || '数学担当'),
        schoolName: String(data.schoolName || ''),
        email: String(data.email || user.email || ''),
      };
    }

    const initial: TeacherProfile = {
      uid: user.uid,
      displayName: (user.displayName || '数学担当').slice(0, 60),
      schoolName: '',
      email: user.email || '',
    };
    await setDoc(ref, {
      uid: initial.uid,
      displayName: initial.displayName,
      schoolName: initial.schoolName,
      email: initial.email,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return initial;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveTeacherProfile(
  uid: string,
  displayName: string,
  schoolName: string
): Promise<void> {
  const trimmedName = displayName.trim().slice(0, 60);
  if (!trimmedName) {
    throw new Error('表示名を入力してください。');
  }
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      displayName: trimmedName,
      schoolName: schoolName.trim().slice(0, 80),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribeCityQuestions(
  onUpdate: (items: SharedQuestionRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const colPath = 'shared_questions';
  const q = query(collection(db, colPath), where('visibility', '==', 'city'));

  return onSnapshot(
    q,
    (snapshot) => {
      const items: SharedQuestionRecord[] = [];
      snapshot.forEach((docSnap) => {
        const d = docSnap.data();
        const qData = d.question as QuestionItem | undefined;
        if (!qData || typeof qData !== 'object') return;
        items.push({
          id: docSnap.id,
          authorUid: String(d.authorUid ?? ''),
          authorDisplayName: String(d.authorDisplayName ?? '数学担当'),
          schoolName: String(d.schoolName ?? ''),
          grade: (Number(d.grade) as GradeLevel) || 1,
          unitName: String(d.unitName ?? qData.unitName ?? '単元未設定'),
          category: d.category === 'thinking' ? 'thinking' : 'knowledge',
          difficulty:
            d.difficulty === 'basic' || d.difficulty === 'advanced'
              ? d.difficulty
              : 'standard',
          points: Number(d.points) || qData.points || 4,
          promptSummary: String(d.promptSummary ?? ''),
          question: qData,
          useCount: Number(d.useCount) || 0,
          createdAtMs: toMillis(d.createdAt),
        });
      });
      items.sort((a, b) => b.createdAtMs - a.createdAtMs);
      onUpdate(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, colPath);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}

export async function publishQuestionToCityBank(
  question: QuestionItem,
  profile: TeacherProfile
): Promise<string> {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('市内共有バンクに投稿するにはGoogleアカウントでログインしてください。');
  }
  await loadOrInitTeacherProfile(currentUser);

  const sanitizedQuestion = sanitizeQuestionForFirestore(question);
  const docId = sanitizeDocId(createId('sq'));
  const path = `shared_questions/${docId}`;
  try {
    await setDoc(doc(db, 'shared_questions', docId), {
      authorUid: currentUser.uid,
      authorDisplayName: (profile.displayName || '数学担当').slice(0, 60),
      schoolName: (profile.schoolName || '').slice(0, 80),
      grade: sanitizedQuestion.grade,
      unitName: sanitizedQuestion.unitName,
      category: sanitizedQuestion.category,
      difficulty: sanitizedQuestion.difficulty,
      points: sanitizedQuestion.points,
      promptSummary: summarizePrompt(sanitizedQuestion.prompt),
      question: sanitizedQuestion,
      useCount: 0,
      visibility: 'city',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function incrementSharedQuestionUseCount(
  questionId: string,
  currentUseCount: number
): Promise<void> {
  if (!auth.currentUser) return;
  const path = `shared_questions/${questionId}`;
  try {
    await updateDoc(doc(db, 'shared_questions', questionId), {
      useCount: currentUseCount + 1,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteOwnCityQuestion(questionId: string): Promise<void> {
  if (!auth.currentUser) return;
  const path = `shared_questions/${questionId}`;
  try {
    await deleteDoc(doc(db, 'shared_questions', questionId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function syncTestToCloud(testDoc: TestDocument): Promise<void> {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('クラウド保存するにはログインしてください。');
  }
  await loadOrInitTeacherProfile(currentUser);

  const uid = currentUser.uid;
  const safeId = sanitizeDocId(testDoc.id);
  const sanitizedSections: TestSection[] = testDoc.sections.slice(0, 20).map((sec) => ({
    id: sanitizeDocId(sec.id || createId('sec')),
    titlePrefix: (sec.titlePrefix || '').slice(0, 40),
    leadText: (sec.leadText || '').slice(0, 400),
    questions: sec.questions.map((q) => sanitizeQuestionForFirestore(q)),
  }));

  let questionCount = 0;
  let totalPoints = 0;
  for (const s of sanitizedSections) {
    for (const q of s.questions) {
      questionCount++;
      totalPoints += q.points;
    }
  }

  const path = `users/${uid}/tests/${safeId}`;
  const ref = doc(db, 'users', uid, 'tests', safeId);
  const mutablePayload = {
    title: (testDoc.title || '無題のテスト').slice(0, 160),
    subtitle: (testDoc.subtitle || '').slice(0, 160),
    grade: testDoc.grade === 1 || testDoc.grade === 2 || testDoc.grade === 3 ? testDoc.grade : 1,
    durationMinutes: Math.max(5, Math.min(180, Math.round(testDoc.durationMinutes || 50))),
    layout: testDoc.layout === 'A3_PORTRAIT' ? 'A3_PORTRAIT' : 'A4_PORTRAIT',
    includeCoverPage: Boolean(testDoc.includeCoverPage),
    showStudentHeader: Boolean(testDoc.showStudentHeader),
    sections: stripUndefined(sanitizedSections),
    questionCount: Math.min(200, questionCount),
    totalPoints: Math.min(1000, totalPoints),
    updatedAt: serverTimestamp(),
  };

  try {
    const existing = await getDoc(ref);
    if (existing.exists()) {
      await updateDoc(ref, mutablePayload);
    } else {
      await setDoc(ref, {
        id: safeId,
        ownerUid: uid,
        ...mutablePayload,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadCloudTests(uid: string): Promise<CloudTestSummary[]> {
  const colPath = `users/${uid}/tests`;
  try {
    const q = query(
      collection(db, 'users', uid, 'tests'),
      where('ownerUid', '==', uid)
    );
    const snap = await getDocs(q);
    const list: CloudTestSummary[] = [];
    snap.forEach((docSnap) => {
      const d = docSnap.data();
      const updatedMs = toMillis(d.updatedAt);
      const createdMs = toMillis(d.createdAt);
      const restored: TestDocument = {
        id: docSnap.id,
        title: String(d.title ?? '無題のテスト'),
        subtitle: String(d.subtitle ?? ''),
        grade: (Number(d.grade) as GradeLevel) || 1,
        durationMinutes: Number(d.durationMinutes) || 50,
        layout: d.layout === 'A3_PORTRAIT' ? 'A3_PORTRAIT' : 'A4_PORTRAIT',
        includeCoverPage: Boolean(d.includeCoverPage),
        showStudentHeader: Boolean(d.showStudentHeader),
        sections: Array.isArray(d.sections) ? (d.sections as TestSection[]) : [],
        createdAt: new Date(createdMs).toISOString(),
        updatedAt: new Date(updatedMs).toISOString(),
      };
      list.push({
        id: docSnap.id,
        title: restored.title,
        subtitle: restored.subtitle,
        grade: restored.grade,
        layout: restored.layout,
        questionCount: Number(d.questionCount) || 0,
        totalPoints: Number(d.totalPoints) || 0,
        updatedAtMs: updatedMs,
        doc: restored,
      });
    });
    list.sort((a, b) => b.updatedAtMs - a.updatedAtMs);
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, colPath);
  }
}

export async function deleteCloudTest(uid: string, testId: string): Promise<void> {
  const safeId = sanitizeDocId(testId);
  const path = `users/${uid}/tests/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'tests', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
