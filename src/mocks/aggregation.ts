import type { AdoptionPanelData } from '../types';

/**
 * Mock for the S3-DASH-015 aggregation endpoint.
 * Connection point: replace getAdoptionPanelData with the real
 * aggregation service client once S3-DASH-015 is integrated (see README).
 */

const MOCK_PANEL: AdoptionPanelData = {
  threshold: 0.3,
  functions: [
    {
      id: 'ai-summary',
      name: 'AI 摘要',
      outputCount: 182,
      adoptionRate: 0.62,
      threshold: 0.3,
      lowAdoption: false,
      revisionCount: 23,
      mainRejectionReasons: [
        { reason: '要点遗漏', count: 9 },
        { reason: '术语不准确', count: 5 },
      ],
    },
    {
      id: 'ai-polish',
      name: 'AI 润色',
      outputCount: 141,
      adoptionRate: 0.55,
      threshold: 0.3,
      lowAdoption: false,
      revisionCount: 31,
      mainRejectionReasons: [
        { reason: '语气不当', count: 12 },
        { reason: '格式错误', count: 6 },
      ],
    },
    {
      id: 'ai-translate',
      name: 'AI 翻译',
      outputCount: 96,
      adoptionRate: 0.48,
      threshold: 0.3,
      lowAdoption: false,
      revisionCount: 12,
      mainRejectionReasons: [{ reason: '术语不准确', count: 7 }],
    },
    {
      id: 'ai-ocr',
      name: 'AI 识图',
      outputCount: 54,
      adoptionRate: 0.22,
      threshold: 0.3,
      lowAdoption: true,
      revisionCount: 8,
      mainRejectionReasons: [{ reason: '识别错误', count: 15 }],
    },
    {
      id: 'ai-tagline',
      name: 'AI 标语',
      outputCount: 31,
      adoptionRate: 0.18,
      threshold: 0.3,
      lowAdoption: true,
      revisionCount: 4,
      mainRejectionReasons: [{ reason: '创意不符', count: 6 }],
    },
    {
      id: 'ai-rewrite',
      name: 'AI 改写',
      outputCount: 27,
      adoptionRate: 0.41,
      threshold: 0.3,
      lowAdoption: false,
      revisionCount: 3,
      mainRejectionReasons: [{ reason: '语义偏差', count: 4 }],
    },
    {
      id: 'ai-outline',
      name: 'AI 提纲',
      outputCount: 19,
      adoptionRate: 0.35,
      threshold: 0.3,
      lowAdoption: false,
      revisionCount: 2,
      mainRejectionReasons: [{ reason: '结构混乱', count: 3 }],
    },
    {
      id: 'ai-caption',
      name: 'AI 配文',
      outputCount: 11,
      adoptionRate: 0.27,
      threshold: 0.3,
      lowAdoption: false,
      revisionCount: 1,
      mainRejectionReasons: [{ reason: '长度不符', count: 2 }],
    },
  ],
  trends: [
    {
      id: 'ai-summary',
      name: 'AI 摘要',
      monthly: [
        { month: '2026-06', adoptionRate: 0.58, outputCount: 160 },
        { month: '2026-07', adoptionRate: 0.61, outputCount: 172 },
        { month: '2026-08', adoptionRate: 0.62, outputCount: 182 },
      ],
    },
    {
      id: 'ai-polish',
      name: 'AI 润色',
      monthly: [
        { month: '2026-06', adoptionRate: 0.52, outputCount: 130 },
        { month: '2026-07', adoptionRate: 0.54, outputCount: 135 },
        { month: '2026-08', adoptionRate: 0.55, outputCount: 141 },
      ],
    },
    {
      id: 'ai-translate',
      name: 'AI 翻译',
      monthly: [
        { month: '2026-06', adoptionRate: 0.46, outputCount: 90 },
        { month: '2026-07', adoptionRate: 0.47, outputCount: 93 },
        { month: '2026-08', adoptionRate: 0.48, outputCount: 96 },
      ],
    },
    {
      id: 'ai-ocr',
      name: 'AI 识图',
      monthly: [
        { month: '2026-06', adoptionRate: 0.26, outputCount: 50 },
        { month: '2026-07', adoptionRate: 0.24, outputCount: 52 },
        { month: '2026-08', adoptionRate: 0.22, outputCount: 54 },
      ],
    },
    {
      id: 'ai-tagline',
      name: 'AI 标语',
      monthly: [
        { month: '2026-06', adoptionRate: 0.2, outputCount: 33 },
        { month: '2026-07', adoptionRate: 0.19, outputCount: 32 },
        { month: '2026-08', adoptionRate: 0.18, outputCount: 31 },
      ],
    },
    {
      id: 'ai-rewrite',
      name: 'AI 改写',
      monthly: [
        { month: '2026-06', adoptionRate: 0.39, outputCount: 25 },
        { month: '2026-07', adoptionRate: 0.4, outputCount: 26 },
        { month: '2026-08', adoptionRate: 0.41, outputCount: 27 },
      ],
    },
    {
      id: 'ai-outline',
      name: 'AI 提纲',
      monthly: [
        { month: '2026-06', adoptionRate: 0.33, outputCount: 18 },
        { month: '2026-07', adoptionRate: 0.34, outputCount: 19 },
        { month: '2026-08', adoptionRate: 0.35, outputCount: 19 },
      ],
    },
    {
      id: 'ai-caption',
      name: 'AI 配文',
      monthly: [
        { month: '2026-06', adoptionRate: 0.29, outputCount: 12 },
        { month: '2026-07', adoptionRate: 0.28, outputCount: 11 },
        { month: '2026-08', adoptionRate: 0.27, outputCount: 11 },
      ],
    },
  ],
};

/** Simulates the S3-DASH-015 aggregation response. */
export function getAdoptionPanelData(): Promise<AdoptionPanelData> {
  return Promise.resolve(JSON.parse(JSON.stringify(MOCK_PANEL)) as AdoptionPanelData);
}

/** Simulates a panel data fetch failure (used by the error-state demo/tests). */
export function getAdoptionPanelDataFailing(): Promise<AdoptionPanelData> {
  return Promise.reject(new Error('aggregation endpoint unavailable'));
}
