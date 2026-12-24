import type { UserRole } from "@prisma/client";

export type AppPermission =
  | "view_tender_ops"
  | "manage_tenders"
  | "check_eligibility"
  | "evaluate_bid"
  | "approve_bid"
  | "view_financial_bid"
  | "manage_vault"
  | "download_vault_doc"
  | "manage_notifications"
  | "manage_rfp"
  | "view_analytics"
  | "view_audit_logs"
  | "manage_site_settings"
  | "manage_policies"
  | "manage_content";

export const ALL_STAFF_ROLES: UserRole[] = [
  "SUPER_ADMIN",
  "DIRECTOR",
  "ADMIN",
  "TENDER_MANAGER",
  "TENDER_EXECUTIVE",
  "FINANCE_MANAGER",
  "DOCUMENT_MANAGER",
  "EDITOR",
  "VIEWER",
];

const ROLE_PERMISSION_MAP: Record<UserRole, AppPermission[]> = {
  SUPER_ADMIN: [
    "view_tender_ops",
    "manage_tenders",
    "check_eligibility",
    "evaluate_bid",
    "approve_bid",
    "view_financial_bid",
    "manage_vault",
    "download_vault_doc",
    "manage_notifications",
    "manage_rfp",
    "view_analytics",
    "view_audit_logs",
    "manage_site_settings",
    "manage_policies",
    "manage_content",
  ],
  DIRECTOR: [
    "view_tender_ops",
    "check_eligibility",
    "evaluate_bid",
    "approve_bid",
    "view_financial_bid",
    "download_vault_doc",
    "manage_rfp",
    "view_analytics",
    "view_audit_logs",
  ],
  ADMIN: [
    "view_tender_ops",
    "manage_tenders",
    "check_eligibility",
    "evaluate_bid",
    "view_financial_bid",
    "manage_vault",
    "download_vault_doc",
    "manage_notifications",
    "manage_rfp",
    "view_analytics",
    "view_audit_logs",
    "manage_site_settings",
    "manage_policies",
    "manage_content",
  ],
  TENDER_MANAGER: [
    "view_tender_ops",
    "manage_tenders",
    "check_eligibility",
    "evaluate_bid",
    "view_financial_bid",
    "download_vault_doc",
    "manage_notifications",
    "manage_rfp",
    "view_analytics",
  ],
  TENDER_EXECUTIVE: [
    "view_tender_ops",
    "manage_tenders",
    "check_eligibility",
    "evaluate_bid",
    "manage_notifications",
    "view_analytics",
  ],
  FINANCE_MANAGER: [
    "view_tender_ops",
    "check_eligibility",
    "view_financial_bid",
    "download_vault_doc",
    "view_analytics",
  ],
  DOCUMENT_MANAGER: [
    "view_tender_ops",
    "manage_vault",
    "download_vault_doc",
    "manage_notifications",
  ],
  EDITOR: ["view_tender_ops", "manage_content"],
  VIEWER: ["view_tender_ops", "view_analytics"],
  CLIENT: [],
};

export function hasPermission(role: UserRole, permission: AppPermission): boolean {
  return ROLE_PERMISSION_MAP[role]?.includes(permission) ?? false;
}

export function getRolePermissions(role: UserRole): AppPermission[] {
  return ROLE_PERMISSION_MAP[role] ?? [];
}

export function isStaffUserRole(role: UserRole): boolean {
  return ALL_STAFF_ROLES.includes(role);
}

export function isManagementOrAdminRole(role: UserRole): boolean {
  return role === "SUPER_ADMIN" || role === "ADMIN" || role === "DIRECTOR";
}
