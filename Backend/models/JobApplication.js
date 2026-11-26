import mongoose from 'mongoose';

const jobApplicationSchema = new mongoose.Schema(
  {
    applicantName: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
    contactNumber: { type: String, required: true, trim: true, maxlength: 25 },
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'JobUpdate',
      required: true,
      index: true,
    },
    jobTitle: { type: String, required: true, trim: true, maxlength: 200 },
  },
  { timestamps: true }
);

jobApplicationSchema.index({ createdAt: -1 });

export default mongoose.model('JobApplication', jobApplicationSchema);
