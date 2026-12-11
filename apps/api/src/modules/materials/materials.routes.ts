import { Router } from 'express';
import multer from 'multer';
import { z } from 'zod';
import {
  ConceptExtractionOutputSchema,
  PrerequisiteIdentificationOutputSchema,
  validateAndSortGraph,
} from '@oryn/shared';
import { prisma } from '../../config/prisma.js';
import { requireAuth, requireWorkspaceOwnership } from '../../middleware/auth.js';
import { asyncHandler, BadRequestError, NotFoundError } from '../../utils/errors.js';
import {
  cleanEducationalText,
  extractTextFromPdfBuffer,
  MAX_PDF_SIZE_BYTES,
  validatePdfFile,
} from '../../services/pdf/pdfExtractor.js';
import { callGeminiStructured, isGeminiConfigured } from '../../services/gemini/geminiClient.js';
import {
  buildConceptExtractionPrompt,
  buildPrerequisitePrompt,
} from '../../prompts/templates.js';
import {
  DEMO_CONCEPTS,
  DEMO_GRADIENT_DESCENT_MATERIAL,
  DEMO_PREREQUISITES,
} from '../../services/demo/gradientDescentDemo.js';

export const materialsRouter = Router();
materialsRouter.use(requireAuth);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_PDF_SIZE_BYTES },
});

const TextMaterialSchema = z.object({
  title: z.string().trim().min(2).max(120).optional(),
  sourceType: z.enum(['TEXT', 'TOPIC', 'DEMO']).default('TEXT'),
  content: z.string().trim().optional(),
});

materialsRouter.post(
  '/workspaces/:id/materials',
  upload.single('file'),
  asyncHandler(async (req, res) => {
    const workspaceId = String(req.params.id);
    const workspace = await requireWorkspaceOwnership(workspaceId, req.user!.userId);

    if (req.file) {
      validatePdfFile(req.file);
      const extracted = await extractTextFromPdfBuffer(req.file.buffer);
      const material = await prisma.material.create({
        data: {
          workspaceId,
          title: req.file.originalname.replace(/\.pdf$/i, ''),
          sourceType: 'PDF',
          rawText: extracted,
          cleanedText: extracted,
          fileName: req.file.originalname,
          mimeType: req.file.mimetype,
          fileSizeBytes: req.file.size,
          status: 'PROCESSED',
        },
      });

      res.status(201).json({ success: true, data: { material } });
      return;
    }

    const body = TextMaterialSchema.parse(req.body);

    if (body.sourceType === 'DEMO') {
      await prisma.workspace.update({
        where: { id: workspaceId },
        data: { isDemo: true },
      });

      const material = await prisma.material.create({
        data: {
          workspaceId,
          title: 'Understanding Gradient Descent (Demonstration Material)',
          sourceType: 'DEMO',
          rawText: DEMO_GRADIENT_DESCENT_MATERIAL,
          cleanedText: DEMO_GRADIENT_DESCENT_MATERIAL,
          status: 'PROCESSED',
        },
      });

      res.status(201).json({ success: true, data: { material } });
      return;
    }

    const rawContent =
      body.sourceType === 'TOPIC'
        ? `Target learning topic: ${body.content || workspace.targetTopic} in ${workspace.subject}. ${workspace.description ?? ''}`
        : body.content ?? '';

    const cleaned = cleanEducationalText(rawContent);
    if (cleaned.length < 15) {
      throw new BadRequestError('Please provide at least 15 characters of learning material or topic details.');
    }

    const material = await prisma.material.create({
      data: {
        workspaceId,
        title: body.title ?? `${workspace.targetTopic} Notes`,
        sourceType: body.sourceType,
        rawText: rawContent,
        cleanedText: cleaned,
        status: 'PROCESSED',
      },
    });

    res.status(201).json({ success: true, data: { material } });
  })
);

materialsRouter.get(
  '/materials/:id/status',
  asyncHandler(async (req, res) => {
    const material = await prisma.material.findUnique({
      where: { id: String(req.params.id) },
      include: { workspace: { select: { ownerId: true } } },
    });

    if (!material) {
      throw new NotFoundError('Material not found');
    }
    if (material.workspace.ownerId !== req.user!.userId) {
      throw new NotFoundError('Material not found');
    }

    res.json({
      success: true,
      data: {
        id: material.id,
        status: material.status,
        errorMessage: material.errorMessage,
        characterCount: material.cleanedText.length,
      },
    });
  })
);

materialsRouter.post(
  '/workspaces/:id/extract-concepts',
  asyncHandler(async (req, res) => {
    const workspaceId = String(req.params.id);
    const workspace = await requireWorkspaceOwnership(workspaceId, req.user!.userId);
    const useDemoDataset = Boolean(req.body?.useDemoDataset);

    const materials = await prisma.material.findMany({
      where: { workspaceId, status: 'PROCESSED' },
      orderBy: { createdAt: 'desc' },
    });

    const combinedText =
      materials.map((m) => m.cleanedText).join('\n\n') ||
      `Topic: ${workspace.targetTopic} (${workspace.subject})`;

    const shouldUseDemo =
      useDemoDataset ||
      (workspace.isDemo && !isGeminiConfigured()) ||
      (materials.some((m) => m.sourceType === 'DEMO') && !isGeminiConfigured());

    let extractedConcepts = DEMO_CONCEPTS;
    let extractedPrereqs = DEMO_PREREQUISITES;
    let sourceLabel: 'GEMINI' | 'DEMONSTRATION_DATASET' = 'DEMONSTRATION_DATASET';

    if (!shouldUseDemo) {
      sourceLabel = 'GEMINI';
      const conceptPrompt = buildConceptExtractionPrompt(
        workspace.subject,
        workspace.targetTopic,
        combinedText
      );
      const conceptResult = await callGeminiStructured(
        conceptPrompt.system,
        conceptPrompt.user,
        ConceptExtractionOutputSchema
      );
      extractedConcepts = conceptResult.concepts;

      const prereqPrompt = buildPrerequisitePrompt(
        workspace.targetTopic,
        extractedConcepts.map((c) => ({
          title: c.title,
          description: c.description,
          difficulty: c.difficulty,
        }))
      );
      const prereqResult = await callGeminiStructured(
        prereqPrompt.system,
        prereqPrompt.user,
        PrerequisiteIdentificationOutputSchema
      );
      extractedPrereqs = prereqResult.prerequisites;
    }

    // Replace existing concepts in this workspace with newly extracted ones
    await prisma.concept.deleteMany({ where: { workspaceId } });

    const createdConcepts = [];
    for (const c of extractedConcepts) {
      const created = await prisma.concept.create({
        data: {
          workspaceId,
          title: c.title,
          description: c.description,
          learningObjective: c.learningObjective,
          difficulty: c.difficulty,
          sourceEvidence: c.sourceEvidence,
          isValidated: true,
        },
      });
      createdConcepts.push(created);
    }

    const titleToId = new Map(
      createdConcepts.map((c) => [c.title.toLowerCase(), c.id])
    );

    const candidateEdges: Array<{
      prerequisiteId: string;
      dependentId: string;
      relationshipReason: string;
      confidence: number;
    }> = [];

    for (const edge of extractedPrereqs) {
      const prereqId = titleToId.get(edge.prerequisiteTitle.toLowerCase());
      const depId = titleToId.get(edge.dependentTitle.toLowerCase());
      if (!prereqId || !depId || prereqId === depId) continue;
      candidateEdges.push({
        prerequisiteId: prereqId,
        dependentId: depId,
        relationshipReason: edge.relationshipReason,
        confidence: edge.confidence,
      });
    }

    // Incrementally add edges only if they keep the graph acyclic
    const acceptedEdges: typeof candidateEdges = [];
    const nodes = createdConcepts.map((c) => ({ id: c.id, title: c.title }));

    for (const edge of candidateEdges) {
      const testEdges = [...acceptedEdges, edge];
      const check = validateAndSortGraph(nodes, testEdges);
      if (check.valid) {
        acceptedEdges.push(edge);
      }
    }

    for (const edge of acceptedEdges) {
      await prisma.conceptPrerequisite.create({
        data: {
          prerequisiteId: edge.prerequisiteId,
          dependentId: edge.dependentId,
          relationshipReason: edge.relationshipReason,
          confidence: edge.confidence,
          isValidated: true,
        },
      });
    }

    const graphValidation = validateAndSortGraph(nodes, acceptedEdges);

    res.status(201).json({
      success: true,
      data: {
        source: sourceLabel,
        concepts: createdConcepts,
        prerequisitesCount: acceptedEdges.length,
        graphValidation,
      },
    });
  })
);
