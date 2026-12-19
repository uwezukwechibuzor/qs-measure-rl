import { z } from 'zod';

export const RuleStatusSchema = z.enum(['draft', 'validated']);
export type RuleStatus = z.infer<typeof RuleStatusSchema>;

export const RuleSchema = z.object({
  id: z.string().min(1),
  sourceRef: z.string().min(1),
  status: RuleStatusSchema,
  validatedBy: z.string().nullable(),
  validatedOn: z.string().nullable(),
  params: z.record(z.unknown()),
});
export type Rule = z.infer<typeof RuleSchema>;

export const UnitSchema = z.enum(['m', 'm2', 'm3', 'nr', 't', 'kg', 'l', 'h', 'sum']);

export const ItemSchema = z.object({
  code: z.string().min(1),
  unit: UnitSchema,
  sourceRef: z.string().min(1),
  rules: z.array(z.string().min(1)),
});
export type Item = z.infer<typeof ItemSchema>;

export const RoundingSchema = z.object({
  mode: z.enum(['2dp-half-up', 'whole-half-up']),
  minimumOneUnit: z.boolean(),
  scope: z.literal('per-item'),
});
export type Rounding = z.infer<typeof RoundingSchema>;

export const DerivedFromSchema = z.object({
  standard: z.string().min(1),
  publisher: z.string().min(1),
  edition: z.string().min(1),
});

export const OncostSchema = z.object({
  id: z.string().min(1),
  sourceRef: z.string().min(1),
  order: z.number().int().min(1),
  basisPoints: z.number().int().min(0).max(100000),
  appliesTo: z.array(z.string().min(1)),
  status: RuleStatusSchema,
  validatedBy: z.string().nullable(),
  validatedOn: z.string().nullable(),
});
export type Oncost = z.infer<typeof OncostSchema>;

export const RulesetSchema = z.object({
  id: z.string().regex(/^qsrl-[a-z0-9]+$/, 'id must match qsrl-<name>'),
  version: z.string().regex(/^\d+\.\d+$/, 'version must be X.Y'),
  title: z.string().min(1),
  family: z.enum(['boq', 'area', 'costplan']),
  derivedFrom: DerivedFromSchema,
  extends: z.string().optional(),
  rounding: RoundingSchema,
  rules: z.array(RuleSchema),
  items: z.array(ItemSchema),
  oncosts: z.array(OncostSchema).optional().default([]),
});
export type Ruleset = z.infer<typeof RulesetSchema>;
