import type { CommissionStatus } from "@/db/schema";
import { COMMISSION_STATUSES } from "@/db/schema";

export const STATUS_LABELS: Record<CommissionStatus, string> = {
  received: "Received",
  failed: "Failed",
  photos_reviewed: "Photos reviewed",
  scheduled: "Scheduled",
  deposit_paid: "Deposit paid",
  in_progress: "In progress",
  balance_paid: "Balance paid",
  revisions: "Revisions",
  handed_over: "Handed over",
};

export const STATUS_LABELS_ZH: Record<CommissionStatus, string> = {
  received: "已收到申請",
  failed: "未完成申請",
  photos_reviewed: "照片已審閱",
  scheduled: "已排定檔期",
  deposit_paid: "已付訂金",
  in_progress: "製作中",
  balance_paid: "已付尾款",
  revisions: "修改中",
  handed_over: "已完成交收",
};

/** Artist workflow order (failed kept at end for filters). */
export const STATUS_WORKFLOW: CommissionStatus[] = [
  "received",
  "photos_reviewed",
  "scheduled",
  "deposit_paid",
  "in_progress",
  "balance_paid",
  "revisions",
  "handed_over",
  "failed",
];

export function isCommissionStatus(value: string): value is CommissionStatus {
  return (COMMISSION_STATUSES as readonly string[]).includes(value);
}

export function statusLabel(status: CommissionStatus, locale?: string) {
  if (locale === "zh-Hant") {
    return STATUS_LABELS_ZH[status] ?? STATUS_LABELS[status];
  }
  return STATUS_LABELS[status];
}
