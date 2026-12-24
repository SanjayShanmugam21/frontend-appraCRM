export const TOKEN_STORAGE_KEY = "crm_token";

export const LEAD_STAGES = [
  "NEW",
  "CONTACTED",
  "INTERESTED",
  "PROPOSAL_SENT",
  "WON",
  "LOST",
];

export const STAGE_META = {
  NEW: { label: "New", badgeClass: "crm-badge-info" },
  CONTACTED: { label: "Contacted", badgeClass: "crm-badge-neutral" },
  INTERESTED: { label: "Interested", badgeClass: "crm-badge-warning" },
  PROPOSAL_SENT: { label: "Proposal Sent", badgeClass: "crm-badge-primary" },
  WON: { label: "Won", badgeClass: "crm-badge-success" },
  LOST: { label: "Lost", badgeClass: "crm-badge-danger" },
};

export const FOLLOW_UP_STATUS_META = {
  SCHEDULED: { label: "Scheduled", badgeClass: "crm-badge-info" },
  COMPLETED: { label: "Completed", badgeClass: "crm-badge-success" },
  CANCELLED: { label: "Cancelled", badgeClass: "crm-badge-neutral" },
};

export const LEAD_SOURCES = [
  "Website",
  "Referral",
  "WhatsApp",
  "Phone Call",
  "Social Media",
  "Walk-in",
  "Email",
  "Other",
];

export const MAIN_REQUIREMENTS = [
  "Website Development",
  "Mobile App Development",
  "E-commerce Website",
  "Digital Marketing",
  "UI/UX Design",
  "Software Development",
  "Other",
];

export const ACTIVITY_LABELS = {
  LEAD_CREATED: "Lead Created",
  LEAD_UPDATED: "Lead Updated",
  OWNER_CHANGED: "Owner Changed",
  STAGE_CHANGED: "Stage Changed",
  LEAD_ARCHIVED: "Lead Archived",
  NOTE_ADDED: "Note Added",
  FOLLOW_UP_CREATED: "Follow-up Scheduled",
  FOLLOW_UP_UPDATED: "Follow-up Updated",
  FOLLOW_UP_COMPLETED: "Follow-up Completed",
  FOLLOW_UP_CANCELLED: "Follow-up Cancelled",
};
