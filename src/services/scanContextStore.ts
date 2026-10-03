/**
 * CropShield — Scan Context Store
 *
 * A lightweight singleton that holds the most recent disease/pest diagnosis
 * so it can be read by the AI Assistant immediately after the user navigates.
 *
 * This avoids prop-drilling through App.tsx and survives tab navigation
 * within the same session (does NOT survive a full page refresh — for that,
 * the context is also persisted to sessionStorage).
 */

import type { VisionPredictionResult } from './visionService';
import type { PestIdentificationResult } from './pestService';

export type ScanContextPayload =
  | { mode: 'disease'; result: VisionPredictionResult }
  | { mode: 'pest'; result: PestIdentificationResult };

class ScanContextStore {
  private _context: ScanContextPayload | null = null;
  private static readonly STORAGE_KEY = 'cropshield_scan_context';

  /** Store a diagnosis result to be consumed by AssistantView */
  set(payload: ScanContextPayload): void {
    this._context = payload;
    try {
      // Persist a lightweight version (no image blob) to sessionStorage
      const slim = { ...payload };
      if (slim.mode === 'disease') {
        // Replace large base64 imageUrl with a short placeholder so we don't
        // blow up sessionStorage, but keep everything else.
        slim.result = { ...slim.result, imageUrl: '', gradCamUrl: '' };
      }
      sessionStorage.setItem(ScanContextStore.STORAGE_KEY, JSON.stringify(slim));
    } catch (_) {
      // sessionStorage may be unavailable (private browsing, quota exceeded)
    }
  }

  /** Retrieve and immediately clear the stored context (one-shot read) */
  consume(): ScanContextPayload | null {
    const ctx = this._context ?? this._loadFromSession();
    this._context = null;
    try {
      sessionStorage.removeItem(ScanContextStore.STORAGE_KEY);
    } catch (_) {}
    return ctx;
  }

  /** Peek without clearing (for display purposes) */
  peek(): ScanContextPayload | null {
    return this._context ?? this._loadFromSession();
  }

  private _loadFromSession(): ScanContextPayload | null {
    try {
      const raw = sessionStorage.getItem(ScanContextStore.STORAGE_KEY);
      if (raw) return JSON.parse(raw) as ScanContextPayload;
    } catch (_) {}
    return null;
  }

  /** Build the contextual question string from a disease result */
  buildDiseaseQuestion(result: VisionPredictionResult): string {
    const status = result.status ?? 'success';
    const crop = result.cropName || 'the detected crop';
    const disease = result.diseaseName || 'the identified condition';
    const confidence = result.confidence != null ? `${result.confidence}%` : null;
    const severity = result.severity && result.severity !== 'Safe' ? result.severity : null;
    const isUncertain = status === 'uncertain' || (result.confidence != null && result.confidence < 65);
    const isUnsupported = status === 'unsupported_image';

    if (isUnsupported) {
      return `My crop scan returned an "unsupported image" result. The model described what it saw as: "${result.symptoms?.[0] ?? 'an unrecognized image'}". Can you explain why a crop image might not be recognized, what I should look for in a good diagnostic photo, and how I can retake the scan for a valid diagnosis?`;
    }

    const parts: string[] = [];
    parts.push(`Please explain the ${isUncertain ? 'uncertain ' : ''}${disease} ${isUncertain ? 'preliminary result' : 'diagnosis'} from my latest crop scan.`);

    const details: string[] = [];
    details.push(`Crop: ${crop}`);
    if (confidence) details.push(`Confidence: ${confidence}`);
    if (severity) details.push(`Severity: ${severity}`);
    if (result.severityPercent != null) details.push(`Canopy damage: ~${result.severityPercent}% leaf area`);
    if (details.length) parts.push(`(${details.join(', ')})`);

    parts.push(
      `What visible symptoms support this result?`,
      `What other conditions look similar and should I rule out?`,
      `What should I do right now to manage or contain this?`,
      `How can I prevent it from spreading to the rest of my field?`,
      `Are there any reliable agricultural sources such as ICAR, KVK, or State Agricultural Universities that provide guidance on treating ${disease}?`
    );

    if (isUncertain) {
      parts.push(
        `Since the confidence is lower, what additional observations or a clearer photo would help confirm the diagnosis?`
      );
    }

    return parts.join(' ');
  }

  /** Build a short context banner text for the AssistantView header */
  buildContextBanner(payload: ScanContextPayload): string {
    if (payload.mode === 'disease') {
      const r = payload.result;
      const conf = r.confidence != null ? ` • ${r.confidence}% confidence` : '';
      return `${r.cropName} — ${r.diseaseName}${conf}`;
    }
    const r = payload.result as PestIdentificationResult;
    const conf = (r as any).confidence != null ? ` • ${(r as any).confidence}% confidence` : '';
    return `${(r as any).hostCrop ?? 'Crop'} — ${(r as any).pestName ?? 'Pest Identified'}${conf}`;
  }
}

export const scanContextStore = new ScanContextStore();
