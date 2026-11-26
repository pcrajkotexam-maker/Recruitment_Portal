import mongoose from 'mongoose';
import JobApplication from '../models/JobApplication.js';
import JobUpdate from '../models/JobUpdate.js';

function validateApplication(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return 'Request body must be an object.';
  }

  const { applicantName, email, contactNumber, jobId } = body;
  if ([applicantName, email, contactNumber, jobId].some((value) => typeof value !== 'string')) {
    return 'Name, email, contact number, and job ID are required.';
  }

  const name = applicantName.trim();
  const normalizedEmail = email.trim();
  const phone = contactNumber.trim();

  if (!name || name.length > 120) {
    return 'Name is required and must be 120 characters or fewer.';
  }
  if (normalizedEmail.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    return 'Enter a valid email address.';
  }
  if (phone.length > 25 || !/^\+?[\d\s().-]+$/.test(phone) ||
      (phone.match(/\d/g) || []).length < 7 ||
      (phone.match(/\d/g) || []).length > 15) {
    return 'Enter a valid contact number with 7 to 15 digits.';
  }
  if (!mongoose.isValidObjectId(jobId)) {
    return 'Choose a valid job.';
  }

  return '';
}

function toApplicationResponse(application) {
  return {
    id: application._id.toString(),
    applicantName: application.applicantName,
    email: application.email,
    contactNumber: application.contactNumber,
    jobId: application.jobId?._id
      ? application.jobId._id.toString()
      : application.jobId?.toString() || '',
    jobTitle: application.jobId?.title || application.jobTitle,
    appliedAt: application.createdAt,
  };
}

export async function createApplication(request, response, next) {
  const validationError = validateApplication(request.body);
  if (validationError) return response.status(400).json({ message: validationError });

  try {
    const job = await JobUpdate.findById(request.body.jobId).select('title action');
    if (!job || job.action.trim().toLowerCase() !== 'apply') {
      return response.status(404).json({ message: 'The selected job is not accepting applications.' });
    }

    const application = await JobApplication.create({
      applicantName: request.body.applicantName.trim(),
      email: request.body.email.trim().toLowerCase(),
      contactNumber: request.body.contactNumber.trim(),
      jobId: job._id,
      jobTitle: job.title,
    });

    return response.status(201).json({
      message: 'Your application has been submitted.',
      application: toApplicationResponse(application),
    });
  } catch (error) {
    return next(error);
  }
}

export async function listApplications(request, response, next) {
  const { jobId } = request.query;
  if (jobId && !mongoose.isValidObjectId(jobId)) {
    return response.status(400).json({ message: 'Invalid job filter.' });
  }

  try {
    const filter = jobId ? { jobId } : {};
    const applications = await JobApplication.find(filter)
      .populate('jobId', 'title')
      .sort({ createdAt: -1, _id: -1 })
      .lean();

    return response.json(applications.map(toApplicationResponse));
  } catch (error) {
    return next(error);
  }
}

export async function listApplicationJobs(request, response, next) {
  try {
    const jobs = await JobUpdate.find().select('title').sort({ title: 1, _id: 1 }).lean();
    return response.json(jobs.map((job) => ({ id: job._id.toString(), title: job.title })));
  } catch (error) {
    return next(error);
  }
}
