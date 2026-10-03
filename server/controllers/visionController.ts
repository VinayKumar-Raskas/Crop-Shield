import { Request, Response } from 'express';
import crypto from 'crypto';

// Supported live Gemini multimodal vision models in order of priority
const VISION_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-3.5-flash',
  'gemini-2.5-flash',
  'gemini-flash-latest',
];

export interface RealVisionPredictionContract {
  scan_id: string;
  image_id: string;
  crop: string;
  crop_scientific_name: string | null;
  predicted_condition: string;
  pathogen_scientific_name: string | null;
  pathogen_type: 'FUNGAL' | 'BACTERIAL' | 'VIRAL' | 'PEST' | 'NUTRITIONAL' | 'HEALTHY' | 'UNKNOWN';
  confidence: number | null; // 0 to 100 or null if non-crop
  severity: 'Safe' | 'Mild' | 'Moderate' | 'High' | 'Critical' | 'unknown';
  severity_percent: number | null;
  visible_symptoms: string[];
  possible_causes: string[];
  recommended_next_steps: string[];
  prevention: string[];
  organic_remedies: string[];
  chemical_guidance: string[];
  authoritative_sources: string[];
  model_name: string;
  is_demo: boolean;
  status: 'success' | 'uncertain' | 'unsupported_image' | 'error';
  has_grad_cam: boolean;
  grad_cam_notice: string;
  created_at: string;
}

export async function predictDiseaseWithVision(req: Request, res: Response): Promise<void> {
  const scanId = `scan-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;

  try {
    const { image, cropHint } = req.body;

    if (!image || typeof image !== 'string') {
      res.status(400).json({
        success: false,
        scan_id: scanId,
        status: 'error',
        error: 'Image data is required (base64 string or data URL).',
      });
      return;
    }

    // Clean and validate base64
    let cleanBase64 = image;
    let mimeType = 'image/jpeg';

    if (image.startsWith('data:')) {
      const parts = image.split(';base64,');
      if (parts.length < 2) {
        res.status(400).json({
          success: false,
          scan_id: scanId,
          status: 'error',
          error: 'Malformed image data URL format.',
        });
        return;
      }
      mimeType = parts[0].replace('data:', '').trim().toLowerCase();
      cleanBase64 = parts[1].trim();
    }

    // Normalize mime types for vision API
    if (mimeType.includes('png')) mimeType = 'image/png';
    else if (mimeType.includes('webp')) mimeType = 'image/webp';
    else if (mimeType.includes('heic') || mimeType.includes('heif')) mimeType = 'image/heic';
    else mimeType = 'image/jpeg';

    if (cleanBase64.length < 16) {
      res.status(400).json({
        success: false,
        scan_id: scanId,
        status: 'error',
        error: 'Uploaded image file is empty or corrupted.',
      });
      return;
    }

    const imageId = `img-${crypto.createHash('md5').update(cleanBase64.slice(0, 1000)).digest('hex').substring(0, 12)}`;

    const geminiKey = process.env.GEMINI_API_KEY;
    if (!geminiKey) {
      res.status(503).json({
        success: false,
        scan_id: scanId,
        image_id: imageId,
        status: 'error',
        error: 'Vision AI service is not configured. Please configure GEMINI_API_KEY in server environment.',
        is_demo: false,
      });
      return;
    }

    const diagnosticSystemPrompt = `You are CropShield AI, an authoritative agricultural plant pathologist and computer vision diagnostic system.
Analyze the provided photograph with extreme precision.

DIAGNOSTIC PROTOCOL:
1. DETERMINE IF IT IS A CROP/PLANT:
   - If the image does NOT contain a crop leaf, plant foliage, or agricultural plant part (e.g., human face, animal, room interior, vehicle, household object, solid color block, graphic placeholder):
     Set "is_crop_leaf": false, "status": "unsupported_image", "crop": "Non-Crop / Unidentified", "crop_scientific_name": null, "predicted_condition": "Non-Crop or Unidentifiable Image", "confidence": null, "severity": "unknown", "severity_percent": null.
     In "visible_symptoms", describe honestly what is actually visible in the photo.
     In "possible_causes", explain why this image cannot be evaluated as crop foliage.
     In "recommended_next_steps", advise capturing a clear close-up of a diseased or suspect crop leaf.
   - If the image IS too blurry, out of focus, or obstructed to diagnose:
     Set "is_crop_leaf": false, "status": "unsupported_image", "crop": "Unidentifiable", "predicted_condition": "Image Too Blurry for Reliable Diagnosis".

2. IF IT IS A CROP LEAF OR PLANT:
   - Identify the crop (e.g., Tomato, Paddy Rice, Cotton, Potato, Maize/Corn, Chilli, Wheat, Groundnut, Sugarcane, Soybean, Onion, Apple, Grape, or specific crop if identifiable; or "Unknown Plant" if uncertain).
   - Identify the condition: whether it is healthy, or affected by a specific fungal, bacterial, viral, pest, or nutritional disorder.
   - Provide an honest confidence score between 0.0 and 1.0 (or percentage 0 to 100). Do NOT inflate confidence if symptoms are ambiguous.
   - List alternative lookalikes or differential diagnoses in "possible_causes".
   - Describe ONLY the visible symptoms actually observed in this specific image in "visible_symptoms".
   - Assess severity: "Safe" (if healthy), "Mild", "Moderate", "High", or "Critical", with estimated leaf area affected percentage (0-100) or null.
   - Provide practical, evidence-based cultural, organic, and integrated management steps (aligned with ICAR, KVK, and State Agricultural Universities extension protocols).
   - If chemical treatments are mentioned, state active ingredients with cautious guidance to verify label rates with local KVK agronomists.
   - Set "status": "success" (or "uncertain" if confidence < 0.65).

Respond in STRICT JSON format matching this exact schema:
{
  "is_crop_leaf": boolean,
  "status": "success" | "uncertain" | "unsupported_image",
  "crop": string,
  "crop_scientific_name": string | null,
  "predicted_condition": string,
  "pathogen_scientific_name": string | null,
  "pathogen_type": "FUNGAL" | "BACTERIAL" | "VIRAL" | "PEST" | "NUTRITIONAL" | "HEALTHY" | "UNKNOWN",
  "confidence": number | null,
  "severity": "Safe" | "Mild" | "Moderate" | "High" | "Critical" | "unknown",
  "severity_percent": number | null,
  "visible_symptoms": string[],
  "possible_causes": string[],
  "recommended_next_steps": string[],
  "prevention": string[],
  "organic_remedies": string[],
  "chemical_guidance": string[],
  "authoritative_sources": string[]
}`;

    const promptText = cropHint
      ? `${diagnosticSystemPrompt}\n\n[Farmer Context Note: Field crop reported as ${cropHint}. Verify if the image matches this crop or if a different plant/condition is present.]`
      : diagnosticSystemPrompt;

    let modelSuccess = false;
    let lastError = '';
    let parsedResult: any = null;
    let usedModelName = '';

    // Model cascade: try available multimodal models
    for (const model of VISION_MODELS) {
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${geminiKey}`;
        const response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [
              {
                role: 'user',
                parts: [
                  { text: promptText },
                  {
                    inline_data: {
                      mime_type: mimeType,
                      data: cleanBase64,
                    },
                  },
                ],
              },
            ],
            generationConfig: {
              temperature: 0.1,
              response_mime_type: 'application/json',
            },
          }),
        });

        if (response.ok) {
          const geminiData = await response.json();
          const jsonText = geminiData.candidates?.[0]?.content?.parts?.[0]?.text;
          if (jsonText) {
            parsedResult = JSON.parse(jsonText);
            usedModelName = `Google Gemini (${model})`;
            modelSuccess = true;
            break;
          }
        } else {
          const errText = await response.text();
          console.warn(`[Vision Controller] Model ${model} returned HTTP ${response.status}: ${errText.slice(0, 100)}`);
          lastError = `HTTP ${response.status}: ${errText.slice(0, 120)}`;
        }
      } catch (modelErr: any) {
        console.warn(`[Vision Controller] Exception calling ${model}:`, modelErr?.message || modelErr);
        lastError = modelErr?.message || 'Network error';
      }
    }

    if (!modelSuccess || !parsedResult) {
      console.error('[Vision Controller] All vision models in cascade failed. Last error:', lastError);
      res.status(503).json({
        success: false,
        scan_id: scanId,
        image_id: imageId,
        status: 'error',
        error: `Vision diagnosis service is temporarily unavailable. (${lastError || 'Please try again in a few moments.'})`,
        is_demo: false,
      });
      return;
    }

    // Calibrate confidence representation (normalize to 0 - 100 integer if decimal)
    let normalizedConfidence: number | null = null;
    if (typeof parsedResult.confidence === 'number') {
      normalizedConfidence = parsedResult.confidence <= 1.0
        ? Math.round(parsedResult.confidence * 100)
        : Math.round(parsedResult.confidence);
    }

    // Default authoritative agricultural sources if none provided
    const authoritativeSources = Array.isArray(parsedResult.authoritative_sources) && parsedResult.authoritative_sources.length > 0
      ? parsedResult.authoritative_sources
      : [
          'ICAR (Indian Council of Agricultural Research) Plant Protection Directorate',
          'National Institute of Plant Health Management (NIPHM)',
          'Krishi Vigyan Kendra (KVK) Extension Agronomy Manual',
        ];

    const responsePayload: RealVisionPredictionContract = {
      scan_id: scanId,
      image_id: imageId,
      crop: parsedResult.crop || 'Unknown Plant',
      crop_scientific_name: parsedResult.crop_scientific_name || null,
      predicted_condition: parsedResult.predicted_condition || 'Condition Unestablished',
      pathogen_scientific_name: parsedResult.pathogen_scientific_name || null,
      pathogen_type: parsedResult.pathogen_type || 'UNKNOWN',
      confidence: normalizedConfidence,
      severity: parsedResult.severity || 'unknown',
      severity_percent: typeof parsedResult.severity_percent === 'number' ? parsedResult.severity_percent : null,
      visible_symptoms: Array.isArray(parsedResult.visible_symptoms) ? parsedResult.visible_symptoms : [],
      possible_causes: Array.isArray(parsedResult.possible_causes) ? parsedResult.possible_causes : [],
      recommended_next_steps: Array.isArray(parsedResult.recommended_next_steps) ? parsedResult.recommended_next_steps : [],
      prevention: Array.isArray(parsedResult.prevention) ? parsedResult.prevention : [],
      organic_remedies: Array.isArray(parsedResult.organic_remedies) ? parsedResult.organic_remedies : [],
      chemical_guidance: Array.isArray(parsedResult.chemical_guidance) ? parsedResult.chemical_guidance : [],
      authoritative_sources: authoritativeSources,
      model_name: usedModelName,
      is_demo: false,
      status: parsedResult.status || (parsedResult.is_crop_leaf === false ? 'unsupported_image' : 'success'),
      has_grad_cam: false,
      grad_cam_notice: 'Grad-CAM convolutional saliency map is not applicable to transformer/multimodal vision token attention. The diagnosis is directly grounded on visible leaf symptoms described above.',
      created_at: new Date().toISOString(),
    };

    res.json({
      success: true,
      ...responsePayload,
    });
  } catch (error: any) {
    console.error('Vision prediction fatal error:', error);
    res.status(500).json({
      success: false,
      scan_id: scanId,
      status: 'error',
      error: `Internal diagnostic processing error: ${error?.message || 'Unknown error'}`,
      is_demo: false,
    });
  }
}
