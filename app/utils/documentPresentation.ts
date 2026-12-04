import { computeDocumentExpiry, type DocumentExpiryStatus } from '~/composables/useDocumentExpiry'
import type { DocumentRecord } from '~/types'

/**
 * Compliance urgency sort priority: expired first, expiring soon second, valid last.
 */
export const URGENCY_RANK: Record<DocumentExpiryStatus, number> = {
  expired: 0,
  soon: 1,
  safe: 2,
}

/**
 * Strip redundant trailing "Exp. Date" suffix while preserving meaningful
 * "Date" titles (e.g. "Next Recurrent Date" stays "Next Recurrent Date",
 * "PPC Exp. Date" -> "PPC", "Indonesian License Exp. Date" -> "Indonesian License").
 */
export function cleanDocumentTitle(label: string): string {
  return label.trim().replace(/\s+Exp\.\s*Date$/i, '').trim()
}

export interface DocumentWithStatus extends DocumentRecord {
  status: DocumentExpiryStatus
}

export interface PresentDocumentsOptions {
  today: string
  warningDays: number
}

function hasExpiryStatus(doc: DocumentRecord): doc is DocumentWithStatus {
  return (
    'status' in doc &&
    typeof doc.status === 'string' &&
    doc.status in URGENCY_RANK
  )
}

/**
 * Sort compliance documents by urgency (expired -> soon -> safe), breaking ties
 * by ascending ISO expiry date, and normalize display labels.
 *
 * Uses each document's existing `status` when present, otherwise computes
 * expiry status from `options`.
 */
export function sortAndPresentDocuments<T extends DocumentRecord>(
  documents: readonly T[],
  options?: PresentDocumentsOptions,
): T[] {
  const ranked = documents.map((doc) => {
    const status: DocumentExpiryStatus = hasExpiryStatus(doc)
      ? doc.status
      : computeDocumentExpiry({
          expiryDate: doc.expiryDate,
          today: options?.today,
          warningDays: options?.warningDays,
        }).status
    return { doc, status }
  })

  return ranked
    .sort(
      (a, b) =>
        URGENCY_RANK[a.status] - URGENCY_RANK[b.status] ||
        a.doc.expiryDate.localeCompare(b.doc.expiryDate),
    )
    .map(({ doc }) => ({
      ...doc,
      label: cleanDocumentTitle(doc.label),
    }))
}
