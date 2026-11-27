import { TestDocument } from '../types/test';

export type CheckSeverity = 'error' | 'warning' | 'info';

export interface ExportCheckItem {
  id: string;
  severity: CheckSeverity;
  title: string;
  detail: string;
  canAutoFixPoints?: boolean;
}

/**
 * Runs pre-print / pre-Word-export quality checks to catch common exam authoring mistakes
 * before printing for students.
 */
export function runPreExportChecks(doc: TestDocument): ExportCheckItem[] {
  const issues: ExportCheckItem[] = [];

  let totalPoints = 0;
  let knowledgePoints = 0;
  let thinkingPoints = 0;
  let totalQuestions = 0;

  if (doc.sections.length === 0) {
    issues.push({
      id: 'no-sections',
      severity: 'error',
      title: '大問が1つもありません',
      detail: '「大問を追加」または「30秒自動テスト作成」から問題を追加してください。',
    });
    return issues;
  }

  doc.sections.forEach((sec, sIdx) => {
    const secLabel = `【問 ${sIdx + 1}】`;
    if (sec.questions.length === 0) {
      issues.push({
        id: `empty-sec-${sec.id}`,
        severity: 'warning',
        title: `${secLabel} に小問がありません`,
        detail: '不要な大問は削除するか、小問を追加してください。',
      });
    }

    sec.questions.forEach((q, qIdx) => {
      totalQuestions++;
      totalPoints += q.points;
      if (q.category === 'knowledge') knowledgePoints += q.points;
      else thinkingPoints += q.points;

      const qTag = `${secLabel}(${qIdx + 1})`;

      if (!q.prompt.trim() || q.prompt.includes('新しい問題文を入力してください')) {
        issues.push({
          id: `placeholder-prompt-${q.id}`,
          severity: 'warning',
          title: `${qTag} の問題文が未編集のままです`,
          detail: 'サンプル文が残っているか空欄になっています。印刷前にご確認ください。',
        });
      }

      if (!q.answer.trim()) {
        issues.push({
          id: `empty-ans-${q.id}`,
          severity: 'warning',
          title: `${qTag} の模範解答が未入力です`,
          detail: '教師用模範解答が空欄になります。',
        });
      }

      if (q.points <= 0) {
        issues.push({
          id: `zero-pts-${q.id}`,
          severity: 'error',
          title: `${qTag} の配点が0点になっています`,
          detail: '1点以上の配点を設定してください。',
        });
      }

      // Check figure/table reference consistency
      const mentionsFigure = /[図表]/.test(q.prompt);
      if (!q.diagram && mentionsFigure) {
        issues.push({
          id: `missing-diagram-${q.id}`,
          severity: 'info',
          title: `${qTag} の本文に「図・表」の記述がありますが図表が未設定です`,
          detail: '図表を添付するか、本文の表現をご確認ください。',
        });
      }
    });
  });

  if (totalQuestions > 0 && totalPoints !== 100 && totalPoints !== 50) {
    issues.push({
      id: 'points-not-100',
      severity: 'warning',
      title: `合計配点が ${totalPoints} 点です（100点満点ではありません）`,
      detail: '定期テスト（100点）にする場合は、下のボタンから1クリックで自動調整できます。',
      canAutoFixPoints: true,
    });
  }

  if (totalPoints > 0 && (knowledgePoints === 0 || thinkingPoints === 0)) {
    issues.push({
      id: 'perspective-skew',
      severity: 'info',
      title: '評価の観点が片方に偏っています',
      detail: `現在「知識・技能 ${knowledgePoints}点 ／ 思考・判断・表現 ${thinkingPoints}点」です。単元小テストであれば問題ありません。`,
    });
  }

  return issues;
}
