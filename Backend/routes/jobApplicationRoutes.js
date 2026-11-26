import { Router } from 'express';
import {
  createApplication,
  listApplicationJobs,
  listApplications,
} from '../controllers/jobApplicationController.js';

export default function createJobApplicationRoutes(requireAdmin) {
  const router = Router();

  router.post('/applications', createApplication);
  router.get('/admin/applications', requireAdmin, listApplications);
  router.get('/admin/applications/jobs', requireAdmin, listApplicationJobs);

  return router;
}
