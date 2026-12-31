import { paths } from 'src/routes/paths';

// ----------------------------------------------------------------------
// Every back-office section, in menu order. The tabs at the top of each
// back-office page and the side menu both read this list, so a new page shows
// up in both or in neither. sections.test.js fails when a page folder under
// src/app/back-office has no entry here.
//
// The three judging tests each get their own tab: summary (لب مطلب), OCR
// (بازشناسی متن) and TTS (داوری شنیداری).

export const BACK_OFFICE_SECTIONS = [
  { path: paths.backOffice.root, label: 'خلاصه', navKey: 'backOfficeSummary' },
  { path: paths.backOffice.problems, label: 'مشکلات کاربران', navKey: 'backOfficeProblems' },
  { path: paths.backOffice.keyboardQuality, label: 'کیفیت کیبورد', navKey: 'backOfficeKeyboard' },
  { path: paths.backOffice.users, label: 'کاربران', navKey: 'backOfficeUsers' },
  { path: paths.backOffice.tasks, label: 'تسک‌ها', navKey: 'backOfficeTasks' },
  { path: paths.backOffice.benchmarks, label: 'بنچمارک‌ها', navKey: 'backOfficeBenchmarks' },
  { path: paths.backOffice.judgeGist, label: 'داوری لب مطلب', navKey: 'backOfficeJudgeGist' },
  { path: paths.backOffice.judgeOcr, label: 'داوری بازشناسی متن', navKey: 'backOfficeJudgeOcr' },
  { path: paths.backOffice.listening, label: 'داوری شنیداری', navKey: 'backOfficeListening' },
];

/** The section a back-office address belongs to; the summary when none matches. */
export function activeSection(pathname = '') {
  const clean = pathname.replace(/\/+$/, '');
  const match = BACK_OFFICE_SECTIONS.find(
    (s) => s.path !== paths.backOffice.root && (clean === s.path || clean.startsWith(`${s.path}/`))
  );
  return match ? match.path : paths.backOffice.root;
}
