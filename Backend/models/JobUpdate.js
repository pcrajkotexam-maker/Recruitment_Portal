import mongoose from 'mongoose';

const colors = [
  'header-rrb',
  'header-result',
  'header-call',
  'header-gsssb',
  'header-ojas',
  'header-pink',
  'header-red',
  'header-teal',
  'header-light-blue',
  'header-purple',
  'header-bmc',
];

const jobUpdateSchema = new mongoose.Schema(
  {
    category: { type: String, required: true, trim: true, maxlength: 80 },
    action: { type: String, required: true, trim: true, maxlength: 30 },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    details: { type: String, trim: true, maxlength: 2000, default: '' },
    color: { type: String, required: true, enum: colors },
    link: { type: String, required: true, trim: true, maxlength: 500 },
    publishedAt: { type: Date, required: true },
  },
  { timestamps: true }
);

export default mongoose.model('JobUpdate', jobUpdateSchema);
