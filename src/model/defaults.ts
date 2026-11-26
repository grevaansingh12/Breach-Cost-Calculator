import type { Control, Triad, SimSettings } from './simulate'

/** Fictional company used across the GRC / crossover portfolio apps. */
export const COMPANY = {
  name: 'Harborline Financial',
  description: 'a fictional mid-size U.S. regional fintech',
}

/**
 * Material breaches per year. Assumption, not a benchmark: roughly one material
 * breach every four years, with a plausible spread.
 */
export const DEFAULT_FREQ: Triad = { min: 0.1, likely: 0.25, max: 0.6 }

/**
 * Cost of one breach, USD. Most likely = IBM 2026 financial-services average.
 * Min and max are assumptions; the max sits above the U.S. average ($11.5M)
 * to leave room for a severe event.
 */
export const DEFAULT_LOSS: Triad = { min: 1_200_000, likely: 6_300_000, max: 18_000_000 }

export const DEFAULT_SIM: SimSettings = { trials: 10_000, seed: 2026 }

/** Control costs and effect sizes are illustrative assumptions. Edit them. */
export const DEFAULT_CONTROLS: Control[] = [
  {
    id: 'mfa',
    name: 'Phishing-resistant MFA',
    annualCost: 150_000,
    freqCut: 0.3,
    lossCut: 0,
    enabled: true,
    rationale:
      'Hardware keys or passkeys for all staff. Phishing is the most common initial attack vector in IBM 2026, and stolen credentials stop working.',
  },
  {
    id: 'mdr',
    name: 'Endpoint detection + 24/7 monitoring',
    annualCost: 340_000,
    freqCut: 0.1,
    lossCut: 0.25,
    enabled: true,
    rationale:
      'EDR with a managed detection and response service. Stops some intrusions early and shortens the ones that get through.',
  },
  {
    id: 'ir',
    name: 'Incident response plan + tabletops',
    annualCost: 60_000,
    freqCut: 0,
    lossCut: 0.15,
    enabled: true,
    rationale:
      'A tested plan, retainer and quarterly exercises. Does not prevent breaches; cuts containment time and cost.',
  },
  {
    id: 'awareness',
    name: 'Security awareness + phishing drills',
    annualCost: 45_000,
    freqCut: 0.12,
    lossCut: 0,
    enabled: true,
    rationale: 'Monthly simulated phishing and short training. A modest drop in successful phishing.',
  },
  {
    id: 'backups',
    name: 'Immutable offsite backups',
    annualCost: 85_000,
    freqCut: 0,
    lossCut: 0.12,
    enabled: false,
    rationale: 'Backups ransomware cannot encrypt or delete. Cuts downtime and ransom pressure.',
  },
  {
    id: 'soar',
    name: 'Security AI + automation',
    annualCost: 700_000,
    freqCut: 0,
    lossCut: 0.3,
    enabled: false,
    rationale:
      'Automated triage and response, with the staff to run it. IBM 2026 found extensive users paid $1.93M less per breach; 30% here is a conservative reading, since that gap is a comparison, not a proven effect.',
  },
]

export const BENCHMARKS = [
  { label: 'Financial services avg.', value: 6_300_000, note: 'IBM 2026' },
  { label: 'Global avg.', value: 4_990_000, note: 'IBM 2026, record high' },
  { label: 'U.S. avg.', value: 11_500_000, note: 'IBM 2026' },
] as const

export const SOURCES = [
  {
    title: 'IBM, Cost of a Data Breach Report 2026',
    url: 'https://www.ibm.com/reports/data-breach',
  },
  {
    title: 'IBM newsroom, July 29, 2026 release',
    url: 'https://newsroom.ibm.com/2026-07-29-ibm-study-one-in-four-malicious-breaches-are-ai-enabled,-costing-companies-6-million-on-average',
  },
  {
    title: 'eSecurity Planet, IBM 2026 report key findings (U.S. average)',
    url: 'https://www.esecurityplanet.com/cybersecurity/ibm-2026-cost-of-a-data-breach-report-key-findings/',
  },
  {
    title: 'The FAIR Institute, Factor Analysis of Information Risk',
    url: 'https://www.fairinstitute.org/what-is-fair',
  },
] as const
