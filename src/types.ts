export type ApplicationStatus = 'Applied' | 'Interview' | 'Offer' | 'Rejected' | 'Follow Up';

export interface JobApplication {
  id: string;
  companyName: string;
  appliedDate: string;
  appliedThrough: string;
  status: ApplicationStatus;
  createdAt: string;
}
