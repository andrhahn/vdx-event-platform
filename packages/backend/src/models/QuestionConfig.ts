import mongoose, { Schema, Document } from 'mongoose';
import type {
  QuestionConfigDocument,
  QuestionConfig,
  QuestionOption,
  RangeConfig,
} from '@vdx/shared';

export interface QuestionConfigDoc extends QuestionConfigDocument, Document {}
const QuestionOptionSchema = new Schema<QuestionOption>(
  {
    value: { type: String, required: true },
    label: { type: String, required: true },
    ticketmasterParam: { type: String, required: true },
    scoreWeight: { type: Number, required: false },
  },
  { _id: false }
);

const RangeConfigSchema = new Schema<RangeConfig>(
  {
    min: { type: Number, required: true },
    max: { type: Number, required: true },
    unit: { type: String, required: true },
    field: { type: String, required: true },
  },
  { _id: false }
);

const QuestionSchema = new Schema<QuestionConfig>(
  {
    id: { type: String, required: true },
    order: { type: Number, required: true },
    type: {
      type: String,
      required: true,
      enum: ['single_select', 'multi_select', 'range', 'text'],
    },
    label: { type: String, required: true },
    required: { type: Boolean, required: true },
    options: { type: [QuestionOptionSchema], required: false },
    rangeConfig: { type: RangeConfigSchema, required: false },
    scoringField: { type: String, required: false, default: '' },
    pattern: { type: String, required: false },
    inputMode: { type: String, required: false },
    placeholder: { type: String, required: false },
    maxLength: { type: Number, required: false },
    scoreWeight: { type: Number, required: false },
  },
  { _id: false }
);

const QuestionConfigSchema = new Schema<QuestionConfigDoc>(
  {
    version: { type: Number, required: true, default: 1 },
    questions: {
      type: [QuestionSchema],
      required: true,
      validate: {
        validator: (qs: QuestionConfig[]) => qs.length >= 3 && qs.length <= 5,
        message: 'Questions must have between 3 and 5 items',
      },
    },
  },
  { timestamps: true }
);

export const QuestionConfigModel = mongoose.model<QuestionConfigDoc>(
  'QuestionConfig',
  QuestionConfigSchema
);
