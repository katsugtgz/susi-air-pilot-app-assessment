import { describe, it, expect } from 'vitest'
import {
  URGENCY_RANK,
  cleanDocumentTitle,
  sortAndPresentDocuments,
  type DocumentWithStatus,
} from './documentPresentation'
import type { DocumentRecord } from '~/types'

describe('documentPresentation', () => {
  describe('cleanDocumentTitle', () => {
    it('strips trailing "Exp. Date" suffix case-insensitively', () => {
      expect(cleanDocumentTitle('PPC Exp. Date')).toBe('PPC')
      expect(cleanDocumentTitle('Indonesian License Exp. Date')).toBe('Indonesian License')
      expect(cleanDocumentTitle('Indonesian Medical Exp.Date')).toBe('Indonesian Medical')
      expect(cleanDocumentTitle('Security Clearance exp. date  ')).toBe('Security Clearance')
    })

    it('preserves meaningful "Date" titles like "Next Recurrent Date"', () => {
      expect(cleanDocumentTitle('Next Recurrent Date')).toBe('Next Recurrent Date')
      expect(cleanDocumentTitle('Line Check Date')).toBe('Line Check Date')
    })

    it('trims surrounding whitespace and leaves plain labels unchanged', () => {
      expect(cleanDocumentTitle('  Crew ID  ')).toBe('Crew ID')
      expect(cleanDocumentTitle('Exp. Date')).toBe('Exp. Date')
    })
  })

  describe('URGENCY_RANK', () => {
    it('orders expired before soon before safe', () => {
      expect(URGENCY_RANK.expired).toBeLessThan(URGENCY_RANK.soon)
      expect(URGENCY_RANK.soon).toBeLessThan(URGENCY_RANK.safe)
    })
  })

  describe('sortAndPresentDocuments', () => {
    it('sorts pre-classified documents by urgency then earliest expiryDate and cleans titles', () => {
      const docs: DocumentWithStatus[] = [
        { id: 'ppc', label: 'PPC Exp. Date', expiryDate: '2026-12-25', status: 'safe' },
        { id: 'recurrent', label: 'Next Recurrent Date', expiryDate: '2026-10-14', status: 'safe' },
        { id: 'medical', label: 'Indonesian Medical Exp. Date', expiryDate: '2026-06-11', status: 'soon' },
        { id: 'license', label: 'Indonesian License Exp. Date', expiryDate: '2026-05-29', status: 'expired' },
        { id: 'security', label: 'Security Clearance Exp. Date', expiryDate: '2026-05-01', status: 'expired' },
      ]
      const snapshot = docs.map((d) => ({ ...d }))

      const presented = sortAndPresentDocuments(docs)

      expect(presented.map((d) => d.id)).toEqual([
        'security',
        'license',
        'medical',
        'recurrent',
        'ppc',
      ])
      expect(presented.map((d) => d.label)).toEqual([
        'Security Clearance',
        'Indonesian License',
        'Indonesian Medical',
        'Next Recurrent Date',
        'PPC',
      ])
      // Non-mutating
      expect(docs).toEqual(snapshot)
    })

    it('computes expiry status from options when raw DocumentRecord items are passed', () => {
      const rawDocs: DocumentRecord[] = [
        { id: 'recurrent', label: 'Next Recurrent Date', expiryDate: '2026-10-14' },
        { id: 'ppc', label: 'PPC Exp. Date', expiryDate: '2026-12-25' },
        { id: 'license', label: 'Indonesian License Exp. Date', expiryDate: '2026-05-29' },
        { id: 'medical', label: 'Indonesian Medical Exp. Date', expiryDate: '2026-06-11' },
        { id: 'security', label: 'Security Clearance Exp. Date', expiryDate: '2026-05-01' },
      ]

      const presented = sortAndPresentDocuments(rawDocs, {
        today: '2026-05-31',
        warningDays: 30,
      })

      expect(presented.map((d) => d.id)).toEqual([
        'security',
        'license',
        'medical',
        'recurrent',
        'ppc',
      ])
      expect(presented.find((d) => d.id === 'recurrent')?.label).toBe('Next Recurrent Date')
      expect(presented.find((d) => d.id === 'ppc')?.label).toBe('PPC')
    })
  })
})
