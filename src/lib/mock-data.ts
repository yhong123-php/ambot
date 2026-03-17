export type ServiceRequest = {
  id: string;
  type: "Clearance" | "Complaint" | "Maintenance" | "Certificate" | "Indigency" | "Other";
  subject: string;
  description: string;
  status: "Pending" | "Approved" | "In Progress" | "Completed" | "Rejected" | "Cancelled";
  residentName: string;
  dateSubmitted: string;
  assignedTo?: string;
};

export type Resident = {
  id: string;
  firstName: string;
  lastName: string;
  address: string;
  contactNumber: string;
  email?: string;
  householdId: string;
  verified: boolean;
};

export type Complaint = {
  id: string;
  subject: string;
  description: string;
  status: "Filed" | "Under Review" | "Resolved" | "Dismissed";
  complainant: string;
  dateSubmitted: string;
  resolution?: string;
};

export type Announcement = {
  id: string;
  title: string;
  content: string;
  date: string;
  priority: "Normal" | "Urgent";
};

export const mockRequests: ServiceRequest[] = [
  { id: "SR-001", type: "Clearance", subject: "Barangay Clearance for Employment", description: "Need clearance for new job application.", status: "Pending", residentName: "Maria Santos", dateSubmitted: "2026-02-08" },
  { id: "SR-002", type: "Certificate", subject: "Certificate of Residency", description: "Required for school enrollment.", status: "Approved", residentName: "Juan Dela Cruz", dateSubmitted: "2026-02-07", assignedTo: "Staff A" },
  { id: "SR-003", type: "Maintenance", subject: "Streetlight Repair on Purok 3", description: "Broken streetlight near the basketball court.", status: "In Progress", residentName: "Pedro Reyes", dateSubmitted: "2026-02-05", assignedTo: "Staff B" },
  { id: "SR-004", type: "Complaint", subject: "Noise Complaint - Purok 1", description: "Excessive noise from a nearby establishment.", status: "Completed", residentName: "Ana Garcia", dateSubmitted: "2026-02-03", assignedTo: "Staff A" },
  { id: "SR-005", type: "Indigency", subject: "Certificate of Indigency", description: "Needed for hospital assistance.", status: "Pending", residentName: "Rosa Lim", dateSubmitted: "2026-02-09" },
  { id: "SR-006", type: "Clearance", subject: "Barangay Clearance for Business", description: "Applying for business permit.", status: "Rejected", residentName: "Carlo Mendoza", dateSubmitted: "2026-02-01" },
];

export const mockResidents: Resident[] = [
  { id: "R-001", firstName: "Maria", lastName: "Santos", address: "123 Purok 1, Brgy. San Jose", contactNumber: "09171234567", email: "maria@email.com", householdId: "H-001", verified: true },
  { id: "R-002", firstName: "Juan", lastName: "Dela Cruz", address: "456 Purok 2, Brgy. San Jose", contactNumber: "09181234567", householdId: "H-002", verified: true },
  { id: "R-003", firstName: "Pedro", lastName: "Reyes", address: "789 Purok 3, Brgy. San Jose", contactNumber: "09191234567", email: "pedro@email.com", householdId: "H-003", verified: false },
  { id: "R-004", firstName: "Ana", lastName: "Garcia", address: "321 Purok 1, Brgy. San Jose", contactNumber: "09201234567", householdId: "H-001", verified: true },
  { id: "R-005", firstName: "Rosa", lastName: "Lim", address: "654 Purok 4, Brgy. San Jose", contactNumber: "09211234567", householdId: "H-004", verified: true },
];

export const mockComplaints: Complaint[] = [
  { id: "C-001", subject: "Noise Complaint", description: "Loud music past 10pm in Purok 1.", status: "Resolved", complainant: "Ana Garcia", dateSubmitted: "2026-02-03", resolution: "Verbal warning issued to the establishment." },
  { id: "C-002", subject: "Stray Animals", description: "Stray dogs roaming in Purok 2.", status: "Under Review", complainant: "Juan Dela Cruz", dateSubmitted: "2026-02-06" },
  { id: "C-003", subject: "Illegal Dumping", description: "Garbage dumped near the creek.", status: "Filed", complainant: "Pedro Reyes", dateSubmitted: "2026-02-09" },
];

export const mockAnnouncements: Announcement[] = [
  { id: "A-001", title: "COVID-19 Vaccination Schedule", content: "Free vaccination this Saturday at the Barangay Hall. Bring valid ID.", date: "2026-02-10", priority: "Urgent" },
  { id: "A-002", title: "Barangay Assembly", content: "General assembly this Sunday 3PM at the covered court.", date: "2026-02-08", priority: "Normal" },
  { id: "A-003", title: "Water Interruption Notice", content: "Scheduled water maintenance on Feb 15, 8AM-5PM.", date: "2026-02-07", priority: "Normal" },
];

export const dashboardStats = {
  totalRequests: 156,
  pendingRequests: 23,
  completedRequests: 118,
  totalResidents: 2847,
  activeComplaints: 12,
  monthlyRequests: [
    { month: "Sep", count: 45 },
    { month: "Oct", count: 52 },
    { month: "Nov", count: 38 },
    { month: "Dec", count: 61 },
    { month: "Jan", count: 49 },
    { month: "Feb", count: 34 },
  ],
  requestsByType: [
    { type: "Clearance", count: 62 },
    { type: "Certificate", count: 41 },
    { type: "Complaint", count: 28 },
    { type: "Maintenance", count: 15 },
    { type: "Indigency", count: 10 },
  ],
};
