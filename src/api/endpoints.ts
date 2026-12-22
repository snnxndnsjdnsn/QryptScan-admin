// AUTO-GENERATED from the live gateway OpenAPI spec (http://192.168.1.43:8000/openapi.json).
// Regenerate with: npm run gen:endpoints
// Role gating here is UX-only; the gateway enforces RBAC + tenant context server-side.

export type Role = 'SUPER_ADMIN' | 'COMPANY_ADMIN' | 'DEVELOPER';
export type FieldType = 'string' | 'number' | 'boolean' | 'enum' | 'json';

export interface FieldDef {
  name: string;
  type: FieldType;
  required?: boolean;
  default?: unknown;
  enum?: string[];
}

export interface ParamDef {
  name: string;
  in: 'path' | 'query' | 'header';
  required?: boolean;
  type: FieldType;
  default?: unknown;
  enum?: string[];
}

export interface EndpointDef {
  id: string;
  method: string;
  path: string;
  title: string;
  description: string;
  tags: string[];
  section: string;
  roles: Role[];
  params: ParamDef[];
  /** Field list for object bodies, 'raw-json' for free-form objects, 'array-json' for array bodies, null for no body. */
  body: FieldDef[] | 'raw-json' | 'array-json' | null;
  bodySchema: string | null;
}

export const ENDPOINTS: EndpointDef[] = [
  {
    id: "GET /api/v1/companies/analytics/bug-fixes",
    method: "GET",
    path: "/api/v1/companies/analytics/bug-fixes",
    title: "Bug fix tracking",
    description: "Get bug fix tracking for the company.",
    tags: [
      "Company Admin"
    ],
    section: "analytics-company",
    roles: [
      "COMPANY_ADMIN",
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "limit",
        in: "query",
        required: false,
        type: "number",
        default: 100
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/companies/analytics/developers",
    method: "GET",
    path: "/api/v1/companies/analytics/developers",
    title: "Per-developer breakdown",
    description: "Get per-developer usage breakdown.",
    tags: [
      "Company Admin"
    ],
    section: "analytics-company",
    roles: [
      "COMPANY_ADMIN",
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "limit",
        in: "query",
        required: false,
        type: "number",
        default: 50
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/companies/analytics/features",
    method: "GET",
    path: "/api/v1/companies/analytics/features",
    title: "Feature usage",
    description: "Get feature usage breakdown.",
    tags: [
      "Company Admin"
    ],
    section: "analytics-company",
    roles: [
      "COMPANY_ADMIN",
      "SUPER_ADMIN"
    ],
    params: [],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/companies/analytics/overview",
    method: "GET",
    path: "/api/v1/companies/analytics/overview",
    title: "Company-wide stats",
    description: "Get company-wide analytics.",
    tags: [
      "Company Admin"
    ],
    section: "analytics-company",
    roles: [
      "COMPANY_ADMIN",
      "SUPER_ADMIN"
    ],
    params: [],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/companies/analytics/usage-trends",
    method: "GET",
    path: "/api/v1/companies/analytics/usage-trends",
    title: "Usage trends",
    description: "Get usage trends for the company.",
    tags: [
      "Company Admin"
    ],
    section: "analytics-company",
    roles: [
      "COMPANY_ADMIN",
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "days",
        in: "query",
        required: false,
        type: "number",
        default: 30
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/admin/analytics/billing",
    method: "GET",
    path: "/api/v1/admin/analytics/billing",
    title: "Billing overview",
    description: "Revenue/outstanding from the invoice ledger.",
    tags: [
      "Super Admin"
    ],
    section: "analytics-platform",
    roles: [
      "SUPER_ADMIN"
    ],
    params: [],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/admin/analytics/companies",
    method: "GET",
    path: "/api/v1/admin/analytics/companies",
    title: "Per-company breakdown",
    description: "Per-company usage breakdown for the current billing periods.",
    tags: [
      "Super Admin"
    ],
    section: "analytics-platform",
    roles: [
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "limit",
        in: "query",
        required: false,
        type: "number",
        default: 50
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/admin/analytics/global",
    method: "GET",
    path: "/api/v1/admin/analytics/global",
    title: "Platform-wide analytics",
    description: "Platform-wide analytics from the billing DB + key registry (real counts).",
    tags: [
      "Super Admin"
    ],
    section: "analytics-platform",
    roles: [
      "SUPER_ADMIN"
    ],
    params: [],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/admin/analytics/usage",
    method: "GET",
    path: "/api/v1/admin/analytics/usage",
    title: "Usage trends",
    description: "Daily usage totals (all companies) for the last N days.",
    tags: [
      "Super Admin"
    ],
    section: "analytics-platform",
    roles: [
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "days",
        in: "query",
        required: false,
        type: "number",
        default: 30
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "POST /api/v1/auth/login",
    method: "POST",
    path: "/api/v1/auth/login",
    title: "Super Admin login (username/password -> API key)",
    description: "",
    tags: [
      "auth"
    ],
    section: "auth",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: [
      {
        name: "username",
        type: "string",
        required: true
      },
      {
        name: "password",
        type: "string",
        required: true
      }
    ],
    bodySchema: "LoginRequest"
  },
  {
    id: "GET /api/v1/auth/me",
    method: "GET",
    path: "/api/v1/auth/me",
    title: "Current caller identity",
    description: "Identity of the authenticated key (validates session for UIs).",
    tags: [
      "auth"
    ],
    section: "auth",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/company/billing/available-plans",
    method: "GET",
    path: "/api/v1/company/billing/available-plans",
    title: "List available plans for upgrade",
    description: "List all available plan tiers for upgrade consideration.",
    tags: [
      "Company Admin - Billing"
    ],
    section: "billing-company",
    roles: [
      "COMPANY_ADMIN",
      "SUPER_ADMIN"
    ],
    params: [],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/company/billing/developers/{developer_id}/usage",
    method: "GET",
    path: "/api/v1/company/billing/developers/{developer_id}/usage",
    title: "Get specific developer's usage with pricing",
    description: "Get specific developer's usage WITH pricing (Company Admin only).",
    tags: [
      "Company Admin - Billing"
    ],
    section: "billing-company",
    roles: [
      "COMPANY_ADMIN",
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "developer_id",
        in: "path",
        required: true,
        type: "string"
      },
      {
        name: "days",
        in: "query",
        required: false,
        type: "number",
        default: 30
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/company/billing/developers/usage",
    method: "GET",
    path: "/api/v1/company/billing/developers/usage",
    title: "Get all developers' usage with pricing",
    description: "Get all developers' usage WITH pricing for the company (Company Admin only).",
    tags: [
      "Company Admin - Billing"
    ],
    section: "billing-company",
    roles: [
      "COMPANY_ADMIN",
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "days",
        in: "query",
        required: false,
        type: "number",
        default: 30
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/company/billing/invoices",
    method: "GET",
    path: "/api/v1/company/billing/invoices",
    title: "List own invoices",
    description: "List invoices for the authenticated company.",
    tags: [
      "Company Admin - Billing"
    ],
    section: "billing-company",
    roles: [
      "COMPANY_ADMIN",
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "status",
        in: "query",
        required: false,
        type: "enum"
      },
      {
        name: "limit",
        in: "query",
        required: false,
        type: "number",
        default: 50
      },
      {
        name: "offset",
        in: "query",
        required: false,
        type: "number",
        default: 0
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/company/billing/invoices/{invoice_id}",
    method: "GET",
    path: "/api/v1/company/billing/invoices/{invoice_id}",
    title: "Get invoice details",
    description: "Get invoice details for the authenticated company.",
    tags: [
      "Company Admin - Billing"
    ],
    section: "billing-company",
    roles: [
      "COMPANY_ADMIN",
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "invoice_id",
        in: "path",
        required: true,
        type: "string"
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/company/billing/payments",
    method: "GET",
    path: "/api/v1/company/billing/payments",
    title: "List own payments",
    description: "List payments for the authenticated company.",
    tags: [
      "Company Admin - Billing"
    ],
    section: "billing-company",
    roles: [
      "COMPANY_ADMIN",
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "status",
        in: "query",
        required: false,
        type: "enum"
      },
      {
        name: "limit",
        in: "query",
        required: false,
        type: "number",
        default: 50
      },
      {
        name: "offset",
        in: "query",
        required: false,
        type: "number",
        default: 0
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/company/billing/plan",
    method: "GET",
    path: "/api/v1/company/billing/plan",
    title: "Get current plan details with pricing",
    description: "Get current plan details with effective pricing for the company.",
    tags: [
      "Company Admin - Billing"
    ],
    section: "billing-company",
    roles: [
      "COMPANY_ADMIN",
      "SUPER_ADMIN"
    ],
    params: [],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/company/billing/profile",
    method: "GET",
    path: "/api/v1/company/billing/profile",
    title: "Get own company billing profile",
    description: "Get the billing profile for the authenticated company.",
    tags: [
      "Company Admin - Billing"
    ],
    section: "billing-company",
    roles: [
      "COMPANY_ADMIN",
      "SUPER_ADMIN"
    ],
    params: [],
    body: null,
    bodySchema: null
  },
  {
    id: "PATCH /api/v1/company/billing/profile/currency",
    method: "PATCH",
    path: "/api/v1/company/billing/profile/currency",
    title: "Switch display currency",
    description: "Switch the display currency for billing (USD <-> INR).",
    tags: [
      "Company Admin - Billing"
    ],
    section: "billing-company",
    roles: [
      "COMPANY_ADMIN",
      "SUPER_ADMIN"
    ],
    params: [],
    body: [
      {
        name: "preferred_currency",
        type: "enum",
        required: true,
        enum: [
          "USD",
          "INR"
        ]
      }
    ],
    bodySchema: "CurrencySwitchRequest"
  },
  {
    id: "GET /api/v1/company/billing/summary",
    method: "GET",
    path: "/api/v1/company/billing/summary",
    title: "Get billing summary with usage",
    description: "Get comprehensive billing summary with current usage vs quotas.",
    tags: [
      "Company Admin - Billing"
    ],
    section: "billing-company",
    roles: [
      "COMPANY_ADMIN",
      "SUPER_ADMIN"
    ],
    params: [],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/company/billing/usage",
    method: "GET",
    path: "/api/v1/company/billing/usage",
    title: "Get current period usage breakdown",
    description: "Get detailed current period usage by metric.",
    tags: [
      "Company Admin - Billing"
    ],
    section: "billing-company",
    roles: [
      "COMPANY_ADMIN",
      "SUPER_ADMIN"
    ],
    params: [],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/company/billing/usage/history",
    method: "GET",
    path: "/api/v1/company/billing/usage/history",
    title: "Get usage history",
    description: "Get historical usage records.",
    tags: [
      "Company Admin - Billing"
    ],
    section: "billing-company",
    roles: [
      "COMPANY_ADMIN",
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "days",
        in: "query",
        required: false,
        type: "number",
        default: 30
      },
      {
        name: "metric",
        in: "query",
        required: false,
        type: "string"
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "POST /api/v1/developer/billing/estimate-cost",
    method: "POST",
    path: "/api/v1/developer/billing/estimate-cost",
    title: "Estimate cost for hypothetical usage - READ ONLY",
    description: "Estimate cost for hypothetical usage (for planning). Shows estimated cost only.",
    tags: [
      "Developer - Billing"
    ],
    section: "billing-developer",
    roles: [
      "DEVELOPER",
      "COMPANY_ADMIN",
      "SUPER_ADMIN"
    ],
    params: [],
    body: [
      {
        name: "metric",
        type: "string",
        required: true
      },
      {
        name: "quantity",
        type: "number",
        required: true
      }
    ],
    bodySchema: "Body_estimate_cost_api_v1_developer_billing_estimate_cost_post"
  },
  {
    id: "GET /api/v1/developer/billing/invoices",
    method: "GET",
    path: "/api/v1/developer/billing/invoices",
    title: "List invoices for company - STATUS ONLY",
    description: "List invoices for the developer's company - STATUS ONLY, NO PRICING.",
    tags: [
      "Developer - Billing"
    ],
    section: "billing-developer",
    roles: [
      "DEVELOPER",
      "COMPANY_ADMIN",
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "status",
        in: "query",
        required: false,
        type: "string"
      },
      {
        name: "limit",
        in: "query",
        required: false,
        type: "number",
        default: 20
      },
      {
        name: "offset",
        in: "query",
        required: false,
        type: "number",
        default: 0
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/developer/billing/invoices/{invoice_id}",
    method: "GET",
    path: "/api/v1/developer/billing/invoices/{invoice_id}",
    title: "Get invoice status - NO PRICING",
    description: "Get invoice status for the developer's company - STATUS ONLY, NO PRICING.",
    tags: [
      "Developer - Billing"
    ],
    section: "billing-developer",
    roles: [
      "DEVELOPER",
      "COMPANY_ADMIN",
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "invoice_id",
        in: "path",
        required: true,
        type: "string"
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/developer/billing/limits",
    method: "GET",
    path: "/api/v1/developer/billing/limits",
    title: "Get own usage limits",
    description: "Get the usage limits for the authenticated developer (or selected developer for admin tiers).",
    tags: [
      "Developer - Billing"
    ],
    section: "billing-developer",
    roles: [
      "DEVELOPER",
      "COMPANY_ADMIN",
      "SUPER_ADMIN"
    ],
    params: [],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/developer/billing/usage",
    method: "GET",
    path: "/api/v1/developer/billing/usage",
    title: "Get own usage for current period",
    description: "Get usage for the authenticated developer for the current billing period - NO PRICING.",
    tags: [
      "Developer - Billing"
    ],
    section: "billing-developer",
    roles: [
      "DEVELOPER",
      "COMPANY_ADMIN",
      "SUPER_ADMIN"
    ],
    params: [],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/developer/billing/usage/history",
    method: "GET",
    path: "/api/v1/developer/billing/usage/history",
    title: "Get own usage history - NO PRICING",
    description: "Get historical usage for the authenticated developer - NO PRICING.",
    tags: [
      "Developer - Billing"
    ],
    section: "billing-developer",
    roles: [
      "DEVELOPER",
      "COMPANY_ADMIN",
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "days",
        in: "query",
        required: false,
        type: "number",
        default: 30
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/admin/billing/audit-log",
    method: "GET",
    path: "/api/v1/admin/billing/audit-log",
    title: "Get billing audit log",
    description: "",
    tags: [
      "Super Admin - Billing"
    ],
    section: "billing-platform",
    roles: [
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "target_type",
        in: "query",
        required: false,
        type: "string"
      },
      {
        name: "target_id",
        in: "query",
        required: false,
        type: "string"
      },
      {
        name: "actor_key_id",
        in: "query",
        required: false,
        type: "string"
      },
      {
        name: "limit",
        in: "query",
        required: false,
        type: "number",
        default: 100
      },
      {
        name: "offset",
        in: "query",
        required: false,
        type: "number",
        default: 0
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/admin/billing/companies",
    method: "GET",
    path: "/api/v1/admin/billing/companies",
    title: "List all company billing profiles",
    description: "",
    tags: [
      "Super Admin - Billing"
    ],
    section: "billing-platform",
    roles: [
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "status",
        in: "query",
        required: false,
        type: "string"
      },
      {
        name: "plan_tier",
        in: "query",
        required: false,
        type: "enum"
      },
      {
        name: "limit",
        in: "query",
        required: false,
        type: "number",
        default: 50
      },
      {
        name: "offset",
        in: "query",
        required: false,
        type: "number",
        default: 0
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "POST /api/v1/admin/billing/companies",
    method: "POST",
    path: "/api/v1/admin/billing/companies",
    title: "Create company billing profile",
    description: "Create a new company billing profile with custom pricing.",
    tags: [
      "Super Admin - Billing"
    ],
    section: "billing-platform",
    roles: [
      "SUPER_ADMIN"
    ],
    params: [],
    body: [
      {
        name: "company_id",
        type: "string",
        required: true
      },
      {
        name: "company_name",
        type: "string",
        required: true
      },
      {
        name: "plan_tier",
        type: "enum",
        required: false,
        default: "professional",
        enum: [
          "starter",
          "professional",
          "enterprise",
          "platform"
        ]
      },
      {
        name: "is_annual",
        type: "boolean",
        required: false,
        default: false
      },
      {
        name: "billing_email",
        type: "string",
        required: false
      },
      {
        name: "custom_base_price_usd",
        type: "string",
        required: false
      },
      {
        name: "custom_quotas",
        type: "json",
        required: false
      },
      {
        name: "custom_overage_rates",
        type: "json",
        required: false
      },
      {
        name: "custom_features_enabled",
        type: "json",
        required: false
      }
    ],
    bodySchema: "CompanyBillingProfileCreate"
  },
  {
    id: "GET /api/v1/admin/billing/companies/{company_id}",
    method: "GET",
    path: "/api/v1/admin/billing/companies/{company_id}",
    title: "Get company billing profile",
    description: "",
    tags: [
      "Super Admin - Billing"
    ],
    section: "billing-platform",
    roles: [
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "company_id",
        in: "path",
        required: true,
        type: "string"
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "PATCH /api/v1/admin/billing/companies/{company_id}",
    method: "PATCH",
    path: "/api/v1/admin/billing/companies/{company_id}",
    title: "Update company billing profile",
    description: "Update company billing profile - Super Admin can change plan, custom pricing, currency, etc.",
    tags: [
      "Super Admin - Billing"
    ],
    section: "billing-platform",
    roles: [
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "company_id",
        in: "path",
        required: true,
        type: "string"
      }
    ],
    body: [
      {
        name: "plan_tier",
        type: "enum",
        required: false
      },
      {
        name: "is_annual",
        type: "boolean",
        required: false
      },
      {
        name: "custom_base_price_usd",
        type: "string",
        required: false
      },
      {
        name: "custom_quotas",
        type: "json",
        required: false
      },
      {
        name: "custom_overage_rates",
        type: "json",
        required: false
      },
      {
        name: "custom_features_enabled",
        type: "json",
        required: false
      },
      {
        name: "status",
        type: "string",
        required: false
      },
      {
        name: "preferred_currency",
        type: "enum",
        required: false
      },
      {
        name: "billing_email",
        type: "string",
        required: false
      },
      {
        name: "billing_contact_name",
        type: "string",
        required: false
      },
      {
        name: "billing_address",
        type: "string",
        required: false
      },
      {
        name: "tax_id",
        type: "string",
        required: false
      },
      {
        name: "payment_terms_days",
        type: "number",
        required: false
      },
      {
        name: "auto_charge",
        type: "boolean",
        required: false
      }
    ],
    bodySchema: "CompanyBillingProfileUpdate"
  },
  {
    id: "GET /api/v1/admin/billing/conversion-rates",
    method: "GET",
    path: "/api/v1/admin/billing/conversion-rates",
    title: "List conversion rates",
    description: "",
    tags: [
      "Super Admin - Billing"
    ],
    section: "billing-platform",
    roles: [
      "SUPER_ADMIN"
    ],
    params: [],
    body: null,
    bodySchema: null
  },
  {
    id: "POST /api/v1/admin/billing/conversion-rates",
    method: "POST",
    path: "/api/v1/admin/billing/conversion-rates",
    title: "Set conversion rate",
    description: "",
    tags: [
      "Super Admin - Billing"
    ],
    section: "billing-platform",
    roles: [
      "SUPER_ADMIN"
    ],
    params: [],
    body: [
      {
        name: "from_currency",
        type: "enum",
        required: true,
        enum: [
          "USD",
          "INR"
        ]
      },
      {
        name: "to_currency",
        type: "enum",
        required: true,
        enum: [
          "USD",
          "INR"
        ]
      },
      {
        name: "rate",
        type: "string",
        required: true
      },
      {
        name: "source",
        type: "string",
        required: false,
        default: "manual"
      }
    ],
    bodySchema: "ConversionRateUpdate"
  },
  {
    id: "POST /api/v1/admin/billing/credits/apply",
    method: "POST",
    path: "/api/v1/admin/billing/credits/apply",
    title: "Apply credit to company",
    description: "",
    tags: [
      "Super Admin - Billing"
    ],
    section: "billing-platform",
    roles: [
      "SUPER_ADMIN"
    ],
    params: [],
    body: [
      {
        name: "company_id",
        type: "string",
        required: true
      },
      {
        name: "amount_usd",
        type: "string",
        required: true
      },
      {
        name: "reason",
        type: "string",
        required: true
      }
    ],
    bodySchema: "CreditApplyRequest"
  },
  {
    id: "GET /api/v1/admin/billing/invoices",
    method: "GET",
    path: "/api/v1/admin/billing/invoices",
    title: "List invoices",
    description: "",
    tags: [
      "Super Admin - Billing"
    ],
    section: "billing-platform",
    roles: [
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "company_id",
        in: "query",
        required: false,
        type: "string"
      },
      {
        name: "status",
        in: "query",
        required: false,
        type: "enum"
      },
      {
        name: "limit",
        in: "query",
        required: false,
        type: "number",
        default: 50
      },
      {
        name: "offset",
        in: "query",
        required: false,
        type: "number",
        default: 0
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/admin/billing/invoices/{invoice_id}",
    method: "GET",
    path: "/api/v1/admin/billing/invoices/{invoice_id}",
    title: "Get invoice details",
    description: "",
    tags: [
      "Super Admin - Billing"
    ],
    section: "billing-platform",
    roles: [
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "invoice_id",
        in: "path",
        required: true,
        type: "string"
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "POST /api/v1/admin/billing/invoices/{invoice_id}/approval",
    method: "POST",
    path: "/api/v1/admin/billing/invoices/{invoice_id}/approval",
    title: "Approve or reject invoice",
    description: "Super Admin approves or rejects an invoice.",
    tags: [
      "Super Admin - Billing"
    ],
    section: "billing-platform",
    roles: [
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "invoice_id",
        in: "path",
        required: true,
        type: "string"
      }
    ],
    body: [
      {
        name: "action",
        type: "string",
        required: true
      },
      {
        name: "rejection_reason",
        type: "string",
        required: false
      }
    ],
    bodySchema: "InvoiceApprovalRequest"
  },
  {
    id: "POST /api/v1/admin/billing/invoices/{invoice_id}/mark-paid",
    method: "POST",
    path: "/api/v1/admin/billing/invoices/{invoice_id}/mark-paid",
    title: "Mark invoice as paid",
    description: "Super Admin marks invoice as paid (for wire transfers, etc.).",
    tags: [
      "Super Admin - Billing"
    ],
    section: "billing-platform",
    roles: [
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "invoice_id",
        in: "path",
        required: true,
        type: "string"
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "POST /api/v1/admin/billing/invoices/{invoice_id}/partial-payment",
    method: "POST",
    path: "/api/v1/admin/billing/invoices/{invoice_id}/partial-payment",
    title: "Record partial payment",
    description: "Record a partial payment - invoice becomes PARTIALLY_PAID.",
    tags: [
      "Super Admin - Billing"
    ],
    section: "billing-platform",
    roles: [
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "invoice_id",
        in: "path",
        required: true,
        type: "string"
      }
    ],
    body: [
      {
        name: "invoice_id",
        type: "string",
        required: true
      },
      {
        name: "amount_usd",
        type: "string",
        required: true
      },
      {
        name: "notes",
        type: "string",
        required: false
      }
    ],
    bodySchema: "PaymentPartialRequest"
  },
  {
    id: "POST /api/v1/admin/billing/invoices/{invoice_id}/reset",
    method: "POST",
    path: "/api/v1/admin/billing/invoices/{invoice_id}/reset",
    title: "Reset invoice (reverse payment)",
    description: "Super Admin resets invoice to unpaid (reverses payments).",
    tags: [
      "Super Admin - Billing"
    ],
    section: "billing-platform",
    roles: [
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "invoice_id",
        in: "path",
        required: true,
        type: "string"
      }
    ],
    body: [
      {
        name: "reason",
        type: "string",
        required: true
      }
    ],
    bodySchema: "InvoiceResetRequest"
  },
  {
    id: "POST /api/v1/admin/billing/invoices/{invoice_id}/send",
    method: "POST",
    path: "/api/v1/admin/billing/invoices/{invoice_id}/send",
    title: "Mark invoice as sent",
    description: "",
    tags: [
      "Super Admin - Billing"
    ],
    section: "billing-platform",
    roles: [
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "invoice_id",
        in: "path",
        required: true,
        type: "string"
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "POST /api/v1/admin/billing/invoices/generate",
    method: "POST",
    path: "/api/v1/admin/billing/invoices/generate",
    title: "Generate invoice (requires approval)",
    description: "Generate an invoice for a company - submitted for approval by default.",
    tags: [
      "Super Admin - Billing"
    ],
    section: "billing-platform",
    roles: [
      "SUPER_ADMIN"
    ],
    params: [],
    body: [
      {
        name: "company_id",
        type: "string",
        required: true
      },
      {
        name: "period_start",
        type: "string",
        required: false
      },
      {
        name: "period_end",
        type: "string",
        required: false
      },
      {
        name: "notes",
        type: "string",
        required: false
      },
      {
        name: "submit_for_approval",
        type: "boolean",
        required: false,
        default: true
      }
    ],
    bodySchema: "InvoiceGenerateRequest"
  },
  {
    id: "GET /api/v1/admin/billing/payments",
    method: "GET",
    path: "/api/v1/admin/billing/payments",
    title: "List payments",
    description: "",
    tags: [
      "Super Admin - Billing"
    ],
    section: "billing-platform",
    roles: [
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "company_id",
        in: "query",
        required: false,
        type: "string"
      },
      {
        name: "status",
        in: "query",
        required: false,
        type: "enum"
      },
      {
        name: "limit",
        in: "query",
        required: false,
        type: "number",
        default: 50
      },
      {
        name: "offset",
        in: "query",
        required: false,
        type: "number",
        default: 0
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "POST /api/v1/admin/billing/payments",
    method: "POST",
    path: "/api/v1/admin/billing/payments",
    title: "Record payment",
    description: "",
    tags: [
      "Super Admin - Billing"
    ],
    section: "billing-platform",
    roles: [
      "SUPER_ADMIN"
    ],
    params: [],
    body: [
      {
        name: "company_id",
        type: "string",
        required: true
      },
      {
        name: "amount_usd",
        type: "string",
        required: true
      },
      {
        name: "invoice_ids",
        type: "json",
        required: false
      },
      {
        name: "method",
        type: "string",
        required: true
      },
      {
        name: "method_details",
        type: "json",
        required: false
      },
      {
        name: "transaction_id",
        type: "string",
        required: false
      },
      {
        name: "notes",
        type: "string",
        required: false
      },
      {
        name: "display_currency",
        type: "enum",
        required: false,
        default: "USD",
        enum: [
          "USD",
          "INR"
        ]
      }
    ],
    bodySchema: "PaymentCreate"
  },
  {
    id: "GET /api/v1/admin/billing/plans",
    method: "GET",
    path: "/api/v1/admin/billing/plans",
    title: "List all plan definitions",
    description: "Get all plan definitions from DB (editable by Super Admin).",
    tags: [
      "Super Admin - Billing"
    ],
    section: "billing-platform",
    roles: [
      "SUPER_ADMIN"
    ],
    params: [],
    body: null,
    bodySchema: null
  },
  {
    id: "POST /api/v1/admin/billing/plans",
    method: "POST",
    path: "/api/v1/admin/billing/plans",
    title: "Create new plan definition",
    description: "Create a new plan definition (Super Admin).",
    tags: [
      "Super Admin - Billing"
    ],
    section: "billing-platform",
    roles: [
      "SUPER_ADMIN"
    ],
    params: [],
    body: [
      {
        name: "tier",
        type: "enum",
        required: true,
        enum: [
          "starter",
          "professional",
          "enterprise",
          "platform"
        ]
      },
      {
        name: "name",
        type: "string",
        required: true
      },
      {
        name: "description",
        type: "string",
        required: false,
        default: ""
      },
      {
        name: "base_price_usd",
        type: "string",
        required: true
      },
      {
        name: "annual_discount_pct",
        type: "number",
        required: false,
        default: 10
      },
      {
        name: "quotas",
        type: "json",
        required: false
      },
      {
        name: "overage_rates",
        type: "json",
        required: false
      },
      {
        name: "features_enabled",
        type: "json",
        required: false
      },
      {
        name: "included_dev_seats",
        type: "number",
        required: false,
        default: 0
      },
      {
        name: "included_admin_seats",
        type: "number",
        required: false,
        default: 0
      },
      {
        name: "dev_seat_price_usd",
        type: "string",
        required: false,
        default: "0"
      },
      {
        name: "admin_seat_price_usd",
        type: "string",
        required: false,
        default: "0"
      },
      {
        name: "sso_enabled",
        type: "boolean",
        required: false,
        default: false
      },
      {
        name: "vpc_peering",
        type: "boolean",
        required: false,
        default: false
      },
      {
        name: "air_gapped",
        type: "boolean",
        required: false,
        default: false
      },
      {
        name: "audit_retention_days",
        type: "number",
        required: false,
        default: 30
      },
      {
        name: "rollover_multiplier",
        type: "number",
        required: false,
        default: 1
      },
      {
        name: "allow_custom_pricing",
        type: "boolean",
        required: false,
        default: false
      },
      {
        name: "min_commitment_months",
        type: "number",
        required: false,
        default: 1
      }
    ],
    bodySchema: "PlanDefinitionCreate"
  },
  {
    id: "GET /api/v1/admin/billing/plans/{tier}",
    method: "GET",
    path: "/api/v1/admin/billing/plans/{tier}",
    title: "Get plan definition",
    description: "Get a specific plan definition from DB.",
    tags: [
      "Super Admin - Billing"
    ],
    section: "billing-platform",
    roles: [
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "tier",
        in: "path",
        required: true,
        type: "enum",
        enum: [
          "starter",
          "professional",
          "enterprise",
          "platform"
        ]
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "PATCH /api/v1/admin/billing/plans/{tier}",
    method: "PATCH",
    path: "/api/v1/admin/billing/plans/{tier}",
    title: "Update plan definition",
    description: "Update a plan definition (Super Admin) - all pricing editable.",
    tags: [
      "Super Admin - Billing"
    ],
    section: "billing-platform",
    roles: [
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "tier",
        in: "path",
        required: true,
        type: "enum",
        enum: [
          "starter",
          "professional",
          "enterprise",
          "platform"
        ]
      }
    ],
    body: [
      {
        name: "name",
        type: "string",
        required: false
      },
      {
        name: "description",
        type: "string",
        required: false
      },
      {
        name: "base_price_usd",
        type: "string",
        required: false
      },
      {
        name: "annual_discount_pct",
        type: "number",
        required: false
      },
      {
        name: "quotas",
        type: "json",
        required: false
      },
      {
        name: "overage_rates",
        type: "json",
        required: false
      },
      {
        name: "features_enabled",
        type: "json",
        required: false
      },
      {
        name: "included_dev_seats",
        type: "number",
        required: false
      },
      {
        name: "included_admin_seats",
        type: "number",
        required: false
      },
      {
        name: "dev_seat_price_usd",
        type: "string",
        required: false
      },
      {
        name: "admin_seat_price_usd",
        type: "string",
        required: false
      },
      {
        name: "sso_enabled",
        type: "boolean",
        required: false
      },
      {
        name: "vpc_peering",
        type: "boolean",
        required: false
      },
      {
        name: "air_gapped",
        type: "boolean",
        required: false
      },
      {
        name: "audit_retention_days",
        type: "number",
        required: false
      },
      {
        name: "rollover_multiplier",
        type: "number",
        required: false
      },
      {
        name: "allow_custom_pricing",
        type: "boolean",
        required: false
      },
      {
        name: "min_commitment_months",
        type: "number",
        required: false
      }
    ],
    bodySchema: "PlanDefinitionUpdate"
  },
  {
    id: "GET /api/v1/admin/billing/pricing-rules",
    method: "GET",
    path: "/api/v1/admin/billing/pricing-rules",
    title: "List pricing rules for company",
    description: "",
    tags: [
      "Super Admin - Billing"
    ],
    section: "billing-platform",
    roles: [
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "company_id",
        in: "query",
        required: true,
        type: "string"
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "POST /api/v1/admin/billing/pricing-rules",
    method: "POST",
    path: "/api/v1/admin/billing/pricing-rules",
    title: "Create pricing rule",
    description: "Create a dynamic pricing rule for a company (discounts, overrides, etc.).",
    tags: [
      "Super Admin - Billing"
    ],
    section: "billing-platform",
    roles: [
      "SUPER_ADMIN"
    ],
    params: [],
    body: [
      {
        name: "company_id",
        type: "string",
        required: true
      },
      {
        name: "metric_type",
        type: "string",
        required: false
      },
      {
        name: "plan_tier",
        type: "enum",
        required: false
      },
      {
        name: "name",
        type: "string",
        required: true
      },
      {
        name: "description",
        type: "string",
        required: false,
        default: ""
      },
      {
        name: "base_price_override_usd",
        type: "string",
        required: false
      },
      {
        name: "quota_override",
        type: "number",
        required: false
      },
      {
        name: "overage_rate_override_usd",
        type: "string",
        required: false
      },
      {
        name: "min_quantity",
        type: "number",
        required: false,
        default: 0
      },
      {
        name: "max_quantity",
        type: "number",
        required: false
      },
      {
        name: "valid_from",
        type: "string",
        required: false
      },
      {
        name: "valid_until",
        type: "string",
        required: false
      },
      {
        name: "discount_pct",
        type: "string",
        required: false,
        default: "0"
      },
      {
        name: "discount_flat_usd",
        type: "string",
        required: false,
        default: "0"
      }
    ],
    bodySchema: "PricingRuleCreate"
  },
  {
    id: "GET /api/v1/admin/billing/usage-metrics",
    method: "GET",
    path: "/api/v1/admin/billing/usage-metrics",
    title: "List all billable usage metrics",
    description: "",
    tags: [
      "Super Admin - Billing"
    ],
    section: "billing-platform",
    roles: [
      "SUPER_ADMIN"
    ],
    params: [],
    body: null,
    bodySchema: null
  },
  {
    id: "POST /api/v1/classify",
    method: "POST",
    path: "/api/v1/classify",
    title: "Classify",
    description: "Model 04 CryptoClassLLM (class-e-ml, 3-level taxonomy).",
    tags: [
      "classify"
    ],
    section: "classify",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: [
      {
        name: "code",
        type: "string",
        required: true
      },
      {
        name: "language",
        type: "string",
        required: false,
        default: "python"
      }
    ],
    bodySchema: "ClassifyRequest"
  },
  {
    id: "POST /api/v1/classify/misuse",
    method: "POST",
    path: "/api/v1/classify/misuse",
    title: "Misuse",
    description: "",
    tags: [
      "classify"
    ],
    section: "classify",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: [
      {
        name: "code",
        type: "string",
        required: true
      },
      {
        name: "language",
        type: "string",
        required: false,
        default: "python"
      }
    ],
    bodySchema: "ClassifyRequest"
  },
  {
    id: "GET /api/v1/admin/companies",
    method: "GET",
    path: "/api/v1/admin/companies",
    title: "List all companies",
    description: "List all companies with pagination (billing profile registry).",
    tags: [
      "Super Admin"
    ],
    section: "companies",
    roles: [
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "limit",
        in: "query",
        required: false,
        type: "number",
        default: 50
      },
      {
        name: "offset",
        in: "query",
        required: false,
        type: "number",
        default: 0
      },
      {
        name: "status",
        in: "query",
        required: false,
        type: "string"
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "POST /api/v1/admin/companies",
    method: "POST",
    path: "/api/v1/admin/companies",
    title: "Create new company",
    description: "Create a new company and issue Company Admin key.",
    tags: [
      "Super Admin"
    ],
    section: "companies",
    roles: [
      "SUPER_ADMIN"
    ],
    params: [],
    body: [
      {
        name: "name",
        type: "string",
        required: true
      },
      {
        name: "display_name",
        type: "string",
        required: false
      },
      {
        name: "billing_email",
        type: "string",
        required: false
      },
      {
        name: "plan",
        type: "string",
        required: false,
        default: "standard"
      },
      {
        name: "settings",
        type: "json",
        required: false
      },
      {
        name: "expires_in_days",
        type: "number",
        required: false
      }
    ],
    bodySchema: "CompanyCreateRequest"
  },
  {
    id: "DELETE /api/v1/admin/companies/{company_id}",
    method: "DELETE",
    path: "/api/v1/admin/companies/{company_id}",
    title: "Delete/suspend company",
    description: "Suspend (default) or delete a company: keys are suspended/revoked and",
    tags: [
      "Super Admin"
    ],
    section: "companies",
    roles: [
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "company_id",
        in: "path",
        required: true,
        type: "string"
      },
      {
        name: "suspend_only",
        in: "query",
        required: false,
        type: "boolean",
        default: true
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/admin/companies/{company_id}",
    method: "GET",
    path: "/api/v1/admin/companies/{company_id}",
    title: "Get company details",
    description: "Get company details by ID (from the billing profile registry).",
    tags: [
      "Super Admin"
    ],
    section: "companies",
    roles: [
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "company_id",
        in: "path",
        required: true,
        type: "string"
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "PATCH /api/v1/admin/companies/{company_id}",
    method: "PATCH",
    path: "/api/v1/admin/companies/{company_id}",
    title: "Update company",
    description: "Update company settings (billing profile is the registry).",
    tags: [
      "Super Admin"
    ],
    section: "companies",
    roles: [
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "company_id",
        in: "path",
        required: true,
        type: "string"
      }
    ],
    body: [
      {
        name: "display_name",
        type: "string",
        required: false
      },
      {
        name: "billing_email",
        type: "string",
        required: false
      },
      {
        name: "plan",
        type: "string",
        required: false
      },
      {
        name: "status",
        type: "string",
        required: false
      },
      {
        name: "settings",
        type: "json",
        required: false
      }
    ],
    bodySchema: "CompanyUpdateRequest"
  },
  {
    id: "POST /api/v1/admin/companies/{company_id}/keys",
    method: "POST",
    path: "/api/v1/admin/companies/{company_id}/keys",
    title: "Issue Company Admin key",
    description: "Issue a new Company Admin key for a company.",
    tags: [
      "Super Admin"
    ],
    section: "companies",
    roles: [
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "company_id",
        in: "path",
        required: true,
        type: "string"
      }
    ],
    body: [
      {
        name: "metadata",
        type: "json",
        required: false
      },
      {
        name: "expires_in_days",
        type: "number",
        required: false
      }
    ],
    bodySchema: "KeyIssueRequest"
  },
  {
    id: "DELETE /api/v1/admin/companies/{company_id}/keys/{key_id}",
    method: "DELETE",
    path: "/api/v1/admin/companies/{company_id}/keys/{key_id}",
    title: "Revoke Company Admin key",
    description: "Revoke a Company Admin key.",
    tags: [
      "Super Admin"
    ],
    section: "companies",
    roles: [
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "company_id",
        in: "path",
        required: true,
        type: "string"
      },
      {
        name: "key_id",
        in: "path",
        required: true,
        type: "string"
      },
      {
        name: "reason",
        in: "query",
        required: false,
        type: "string",
        default: "revoked_by_super_admin"
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "POST /api/v1/admin/companies/{company_id}/keys/{key_id}/rotate",
    method: "POST",
    path: "/api/v1/admin/companies/{company_id}/keys/{key_id}/rotate",
    title: "Rotate Company Admin key",
    description: "Rotate a Company Admin key (grace period: 30 days).",
    tags: [
      "Super Admin"
    ],
    section: "companies",
    roles: [
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "company_id",
        in: "path",
        required: true,
        type: "string"
      },
      {
        name: "key_id",
        in: "path",
        required: true,
        type: "string"
      },
      {
        name: "expires_in_days",
        in: "query",
        required: false,
        type: "number"
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/companies/billing",
    method: "GET",
    path: "/api/v1/companies/billing",
    title: "Billing & usage summary",
    description: "Billing and current-period usage from the ledger.",
    tags: [
      "Company Admin"
    ],
    section: "company",
    roles: [
      "COMPANY_ADMIN",
      "SUPER_ADMIN"
    ],
    params: [],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/companies/dashboard",
    method: "GET",
    path: "/api/v1/companies/dashboard",
    title: "Company overview stats",
    description: "Company overview from the key registry + billing usage ledger.",
    tags: [
      "Company Admin"
    ],
    section: "company",
    roles: [
      "COMPANY_ADMIN",
      "SUPER_ADMIN"
    ],
    params: [],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/companies/limits",
    method: "GET",
    path: "/api/v1/companies/limits",
    title: "Get company aggregate limits",
    description: "Get company aggregate limits.",
    tags: [
      "Company Admin"
    ],
    section: "company",
    roles: [
      "COMPANY_ADMIN",
      "SUPER_ADMIN"
    ],
    params: [],
    body: null,
    bodySchema: null
  },
  {
    id: "PATCH /api/v1/companies/limits",
    method: "PATCH",
    path: "/api/v1/companies/limits",
    title: "Set company aggregate limits",
    description: "Set company aggregate limits.",
    tags: [
      "Company Admin"
    ],
    section: "company",
    roles: [
      "COMPANY_ADMIN",
      "SUPER_ADMIN"
    ],
    params: [],
    body: [
      {
        name: "limits",
        type: "json",
        required: true
      }
    ],
    bodySchema: "LimitsUpdateRequest"
  },
  {
    id: "GET /api/v1/companies/profile",
    method: "GET",
    path: "/api/v1/companies/profile",
    title: "Company profile",
    description: "Company profile from the billing registry (key metadata fallback).",
    tags: [
      "Company Admin"
    ],
    section: "company",
    roles: [
      "COMPANY_ADMIN",
      "SUPER_ADMIN"
    ],
    params: [],
    body: null,
    bodySchema: null
  },
  {
    id: "PATCH /api/v1/companies/profile",
    method: "PATCH",
    path: "/api/v1/companies/profile",
    title: "Update company profile",
    description: "Update company profile (billing registry).",
    tags: [
      "Company Admin"
    ],
    section: "company",
    roles: [
      "COMPANY_ADMIN",
      "SUPER_ADMIN"
    ],
    params: [],
    body: [
      {
        name: "billing_email",
        type: "string",
        required: false
      },
      {
        name: "display_name",
        type: "string",
        required: false
      }
    ],
    bodySchema: "Body_update_company_profile_api_v1_companies_profile_patch"
  },
  {
    id: "POST /api/v1/compliance/cert-in",
    method: "POST",
    path: "/api/v1/compliance/cert-in",
    title: "Compliance Cert In Check",
    description: "",
    tags: [
      "compat"
    ],
    section: "compliance",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: null,
    bodySchema: null
  },
  {
    id: "POST /api/v1/compliance/cert-in/check",
    method: "POST",
    path: "/api/v1/compliance/cert-in/check",
    title: "Compliance Cert In Check",
    description: "",
    tags: [
      "compat"
    ],
    section: "compliance",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: null,
    bodySchema: null
  },
  {
    id: "POST /api/v1/compliance/dpdp",
    method: "POST",
    path: "/api/v1/compliance/dpdp",
    title: "Compliance Dpdp Check",
    description: "",
    tags: [
      "compat"
    ],
    section: "compliance",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: null,
    bodySchema: null
  },
  {
    id: "POST /api/v1/compliance/dpdp/check",
    method: "POST",
    path: "/api/v1/compliance/dpdp/check",
    title: "Compliance Dpdp Check",
    description: "",
    tags: [
      "compat"
    ],
    section: "compliance",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: null,
    bodySchema: null
  },
  {
    id: "POST /api/v1/compliance/dst-roadmap",
    method: "POST",
    path: "/api/v1/compliance/dst-roadmap",
    title: "Compliance Dst Status",
    description: "",
    tags: [
      "compat"
    ],
    section: "compliance",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/compliance/dst/status",
    method: "GET",
    path: "/api/v1/compliance/dst/status",
    title: "Compliance Dst Status",
    description: "",
    tags: [
      "compat"
    ],
    section: "compliance",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/compliance/report/{scan_id}",
    method: "GET",
    path: "/api/v1/compliance/report/{scan_id}",
    title: "Compliance Report Scan",
    description: "",
    tags: [
      "compat"
    ],
    section: "compliance",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [
      {
        name: "scan_id",
        in: "path",
        required: true,
        type: "string"
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/developers/bug-fixes",
    method: "GET",
    path: "/api/v1/developers/bug-fixes",
    title: "Own bug fix history",
    description: "Get bug fix history (self, or selected developer for admin tiers).",
    tags: [
      "Developer"
    ],
    section: "developer-self",
    roles: [
      "DEVELOPER",
      "COMPANY_ADMIN",
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "limit",
        in: "query",
        required: false,
        type: "number",
        default: 100
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/developers/features",
    method: "GET",
    path: "/api/v1/developers/features",
    title: "Own enabled features",
    description: "Get enabled features (self, or selected developer for admin tiers).",
    tags: [
      "Developer"
    ],
    section: "developer-self",
    roles: [
      "DEVELOPER",
      "COMPANY_ADMIN",
      "SUPER_ADMIN"
    ],
    params: [],
    body: null,
    bodySchema: null
  },
  {
    id: "POST /api/v1/developers/key/rotate",
    method: "POST",
    path: "/api/v1/developers/key/rotate",
    title: "Request key rotation",
    description: "Request key rotation (requires Company Admin approval).",
    tags: [
      "Developer"
    ],
    section: "developer-self",
    roles: [
      "DEVELOPER",
      "COMPANY_ADMIN",
      "SUPER_ADMIN"
    ],
    params: [],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/developers/limits",
    method: "GET",
    path: "/api/v1/developers/limits",
    title: "Own limits",
    description: "Get usage limits (self, or selected developer for admin tiers).",
    tags: [
      "Developer"
    ],
    section: "developer-self",
    roles: [
      "DEVELOPER",
      "COMPANY_ADMIN",
      "SUPER_ADMIN"
    ],
    params: [],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/developers/profile",
    method: "GET",
    path: "/api/v1/developers/profile",
    title: "Own profile",
    description: "Get developer profile (self, or selected developer for admin tiers).",
    tags: [
      "Developer"
    ],
    section: "developer-self",
    roles: [
      "DEVELOPER",
      "COMPANY_ADMIN",
      "SUPER_ADMIN"
    ],
    params: [],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/developers/usage",
    method: "GET",
    path: "/api/v1/developers/usage",
    title: "Own usage stats",
    description: "Get usage statistics (self, or selected developer for admin tiers).",
    tags: [
      "Developer"
    ],
    section: "developer-self",
    roles: [
      "DEVELOPER",
      "COMPANY_ADMIN",
      "SUPER_ADMIN"
    ],
    params: [],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/companies/developers",
    method: "GET",
    path: "/api/v1/companies/developers",
    title: "List developers",
    description: "List developers in the company.",
    tags: [
      "Company Admin"
    ],
    section: "developers",
    roles: [
      "COMPANY_ADMIN",
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "limit",
        in: "query",
        required: false,
        type: "number",
        default: 50
      },
      {
        name: "offset",
        in: "query",
        required: false,
        type: "number",
        default: 0
      },
      {
        name: "status",
        in: "query",
        required: false,
        type: "string"
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "POST /api/v1/companies/developers",
    method: "POST",
    path: "/api/v1/companies/developers",
    title: "Create developer",
    description: "Create a new developer and issue their key.",
    tags: [
      "Company Admin"
    ],
    section: "developers",
    roles: [
      "COMPANY_ADMIN",
      "SUPER_ADMIN"
    ],
    params: [],
    body: [
      {
        name: "email",
        type: "string",
        required: true
      },
      {
        name: "name",
        type: "string",
        required: true
      },
      {
        name: "features",
        type: "json",
        required: false
      },
      {
        name: "limits",
        type: "json",
        required: false
      },
      {
        name: "expires_in_days",
        type: "number",
        required: false
      }
    ],
    bodySchema: "DeveloperCreateRequest"
  },
  {
    id: "DELETE /api/v1/companies/developers/{developer_id}",
    method: "DELETE",
    path: "/api/v1/companies/developers/{developer_id}",
    title: "Delete/suspend developer",
    description: "Suspend (default, reversible) or delete (revoke keys) a developer.",
    tags: [
      "Company Admin"
    ],
    section: "developers",
    roles: [
      "COMPANY_ADMIN",
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "developer_id",
        in: "path",
        required: true,
        type: "string"
      },
      {
        name: "suspend_only",
        in: "query",
        required: false,
        type: "boolean",
        default: true
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/companies/developers/{developer_id}",
    method: "GET",
    path: "/api/v1/companies/developers/{developer_id}",
    title: "Get developer details",
    description: "Get developer details.",
    tags: [
      "Company Admin"
    ],
    section: "developers",
    roles: [
      "COMPANY_ADMIN",
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "developer_id",
        in: "path",
        required: true,
        type: "string"
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "PATCH /api/v1/companies/developers/{developer_id}",
    method: "PATCH",
    path: "/api/v1/companies/developers/{developer_id}",
    title: "Update developer",
    description: "Update developer settings.",
    tags: [
      "Company Admin"
    ],
    section: "developers",
    roles: [
      "COMPANY_ADMIN",
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "developer_id",
        in: "path",
        required: true,
        type: "string"
      }
    ],
    body: [
      {
        name: "name",
        type: "string",
        required: false
      },
      {
        name: "status",
        type: "string",
        required: false
      },
      {
        name: "features",
        type: "json",
        required: false
      },
      {
        name: "limits",
        type: "json",
        required: false
      }
    ],
    bodySchema: "DeveloperUpdateRequest"
  },
  {
    id: "GET /api/v1/companies/developers/{developer_id}/features",
    method: "GET",
    path: "/api/v1/companies/developers/{developer_id}/features",
    title: "List feature grants",
    description: "List features granted to a developer.",
    tags: [
      "Company Admin"
    ],
    section: "developers",
    roles: [
      "COMPANY_ADMIN",
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "developer_id",
        in: "path",
        required: true,
        type: "string"
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "POST /api/v1/companies/developers/{developer_id}/features",
    method: "POST",
    path: "/api/v1/companies/developers/{developer_id}/features",
    title: "Grant feature",
    description: "Grant a feature to a developer.",
    tags: [
      "Company Admin"
    ],
    section: "developers",
    roles: [
      "COMPANY_ADMIN",
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "developer_id",
        in: "path",
        required: true,
        type: "string"
      }
    ],
    body: [
      {
        name: "feature",
        type: "string",
        required: true
      },
      {
        name: "enabled",
        type: "boolean",
        required: false,
        default: true
      },
      {
        name: "limits",
        type: "json",
        required: false
      }
    ],
    bodySchema: "FeatureGrantRequest"
  },
  {
    id: "DELETE /api/v1/companies/developers/{developer_id}/features/{feature}",
    method: "DELETE",
    path: "/api/v1/companies/developers/{developer_id}/features/{feature}",
    title: "Revoke feature",
    description: "Revoke a feature from a developer.",
    tags: [
      "Company Admin"
    ],
    section: "developers",
    roles: [
      "COMPANY_ADMIN",
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "developer_id",
        in: "path",
        required: true,
        type: "string"
      },
      {
        name: "feature",
        in: "path",
        required: true,
        type: "string"
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "PATCH /api/v1/companies/developers/{developer_id}/features/{feature}",
    method: "PATCH",
    path: "/api/v1/companies/developers/{developer_id}/features/{feature}",
    title: "Update feature limits",
    description: "Update limits for a specific feature.",
    tags: [
      "Company Admin"
    ],
    section: "developers",
    roles: [
      "COMPANY_ADMIN",
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "developer_id",
        in: "path",
        required: true,
        type: "string"
      },
      {
        name: "feature",
        in: "path",
        required: true,
        type: "string"
      }
    ],
    body: "raw-json",
    bodySchema: null
  },
  {
    id: "POST /api/v1/companies/developers/{developer_id}/keys",
    method: "POST",
    path: "/api/v1/companies/developers/{developer_id}/keys",
    title: "Issue developer key",
    description: "Issue a new key for an existing developer.",
    tags: [
      "Company Admin"
    ],
    section: "developers",
    roles: [
      "COMPANY_ADMIN",
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "developer_id",
        in: "path",
        required: true,
        type: "string"
      }
    ],
    body: [
      {
        name: "expires_in_days",
        type: "number",
        required: false
      }
    ],
    bodySchema: "DeveloperKeyIssueRequest"
  },
  {
    id: "DELETE /api/v1/companies/developers/{developer_id}/keys/{key_id}",
    method: "DELETE",
    path: "/api/v1/companies/developers/{developer_id}/keys/{key_id}",
    title: "Revoke developer key",
    description: "Revoke a developer's key.",
    tags: [
      "Company Admin"
    ],
    section: "developers",
    roles: [
      "COMPANY_ADMIN",
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "developer_id",
        in: "path",
        required: true,
        type: "string"
      },
      {
        name: "key_id",
        in: "path",
        required: true,
        type: "string"
      },
      {
        name: "reason",
        in: "query",
        required: false,
        type: "string",
        default: "revoked_by_company_admin"
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "POST /api/v1/companies/developers/{developer_id}/keys/{key_id}/rotate",
    method: "POST",
    path: "/api/v1/companies/developers/{developer_id}/keys/{key_id}/rotate",
    title: "Rotate developer key",
    description: "Rotate a developer's key (grace period: 60 days).",
    tags: [
      "Company Admin"
    ],
    section: "developers",
    roles: [
      "COMPANY_ADMIN",
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "developer_id",
        in: "path",
        required: true,
        type: "string"
      },
      {
        name: "key_id",
        in: "path",
        required: true,
        type: "string"
      },
      {
        name: "expires_in_days",
        in: "query",
        required: false,
        type: "number"
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/companies/developers/{developer_id}/limits",
    method: "GET",
    path: "/api/v1/companies/developers/{developer_id}/limits",
    title: "Get developer limits",
    description: "Get usage limits for a developer.",
    tags: [
      "Company Admin"
    ],
    section: "developers",
    roles: [
      "COMPANY_ADMIN",
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "developer_id",
        in: "path",
        required: true,
        type: "string"
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "PATCH /api/v1/companies/developers/{developer_id}/limits",
    method: "PATCH",
    path: "/api/v1/companies/developers/{developer_id}/limits",
    title: "Set developer limits",
    description: "Set usage limits for a developer.",
    tags: [
      "Company Admin"
    ],
    section: "developers",
    roles: [
      "COMPANY_ADMIN",
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "developer_id",
        in: "path",
        required: true,
        type: "string"
      }
    ],
    body: [
      {
        name: "limits",
        type: "json",
        required: true
      }
    ],
    bodySchema: "LimitsUpdateRequest"
  },
  {
    id: "GET /api/v1/admin/audit-log",
    method: "GET",
    path: "/api/v1/admin/audit-log",
    title: "Global audit log",
    description: "Query global audit log.",
    tags: [
      "Super Admin"
    ],
    section: "keys-audit",
    roles: [
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "event_type",
        in: "query",
        required: false,
        type: "string"
      },
      {
        name: "actor_key_id",
        in: "query",
        required: false,
        type: "string"
      },
      {
        name: "target_type",
        in: "query",
        required: false,
        type: "string"
      },
      {
        name: "target_id",
        in: "query",
        required: false,
        type: "string"
      },
      {
        name: "from_timestamp",
        in: "query",
        required: false,
        type: "string"
      },
      {
        name: "to_timestamp",
        in: "query",
        required: false,
        type: "string"
      },
      {
        name: "limit",
        in: "query",
        required: false,
        type: "number",
        default: 100
      },
      {
        name: "offset",
        in: "query",
        required: false,
        type: "number",
        default: 0
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/admin/keys",
    method: "GET",
    path: "/api/v1/admin/keys",
    title: "All keys (filtered)",
    description: "List all keys with filters.",
    tags: [
      "Super Admin"
    ],
    section: "keys-audit",
    roles: [
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "tier",
        in: "query",
        required: false,
        type: "string"
      },
      {
        name: "status",
        in: "query",
        required: false,
        type: "string"
      },
      {
        name: "owner_type",
        in: "query",
        required: false,
        type: "string"
      },
      {
        name: "company_id",
        in: "query",
        required: false,
        type: "string"
      },
      {
        name: "limit",
        in: "query",
        required: false,
        type: "number",
        default: 100
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/admin/keys/{key_id}",
    method: "GET",
    path: "/api/v1/admin/keys/{key_id}",
    title: "Key details",
    description: "Get key details and validation status.",
    tags: [
      "Super Admin"
    ],
    section: "keys-audit",
    roles: [
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "key_id",
        in: "path",
        required: true,
        type: "string"
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/audit/entries",
    method: "GET",
    path: "/api/v1/audit/entries",
    title: "Audit Entries",
    description: "",
    tags: [
      "compat"
    ],
    section: "keys-audit",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [
      {
        name: "limit",
        in: "query",
        required: false,
        type: "number",
        default: 50
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "POST /api/v1/audit/verify",
    method: "POST",
    path: "/api/v1/audit/verify",
    title: "Audit Verify",
    description: "",
    tags: [
      "compat"
    ],
    section: "keys-audit",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: null,
    bodySchema: null
  },
  {
    id: "POST /api/v1/ai/chat",
    method: "POST",
    path: "/api/v1/ai/chat",
    title: "Conversational AI chat",
    description: "Chat with DeepSeek V4 Flash. Returns a single JSON response or an SSE token stream when stream=true.",
    tags: [
      "ai"
    ],
    section: "knowledge-llm",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: [
      {
        name: "model",
        type: "string",
        required: false,
        default: "deepseek_coder"
      },
      {
        name: "messages",
        type: "json",
        required: false
      },
      {
        name: "temperature",
        type: "number",
        required: false,
        default: 0.2
      },
      {
        name: "max_tokens",
        type: "number",
        required: false,
        default: 1024
      },
      {
        name: "stream",
        type: "boolean",
        required: false,
        default: false
      }
    ],
    bodySchema: "AIChatRequest"
  },
  {
    id: "POST /api/v1/intel/rag/ingest",
    method: "POST",
    path: "/api/v1/intel/rag/ingest",
    title: "Intel Rag Ingest",
    description: "Persist documents to the compat RAG store (durable, queryable).",
    tags: [
      "compat"
    ],
    section: "knowledge-llm",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: [
      {
        name: "documents",
        type: "json",
        required: false,
        default: []
      }
    ],
    bodySchema: "RAGIngestRequest"
  },
  {
    id: "POST /api/v1/intel/rag/query",
    method: "POST",
    path: "/api/v1/intel/rag/query",
    title: "Intel Rag Query",
    description: "",
    tags: [
      "compat"
    ],
    section: "knowledge-llm",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: [
      {
        name: "query",
        type: "string",
        required: true
      },
      {
        name: "top_k",
        type: "number",
        required: false,
        default: 5
      }
    ],
    bodySchema: "RAGQueryRequest"
  },
  {
    id: "POST /api/v1/intel/rag/sync",
    method: "POST",
    path: "/api/v1/intel/rag/sync",
    title: "Intel Rag Sync",
    description: "",
    tags: [
      "compat"
    ],
    section: "knowledge-llm",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: null,
    bodySchema: null
  },
  {
    id: "POST /api/v1/knowledge/compliance",
    method: "POST",
    path: "/api/v1/knowledge/compliance",
    title: "Compliance",
    description: "",
    tags: [
      "knowledge"
    ],
    section: "knowledge-llm",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: [
      {
        name: "finding",
        type: "string",
        required: false
      },
      {
        name: "algorithm",
        type: "string",
        required: false
      },
      {
        name: "region",
        type: "string",
        required: false,
        default: "IN"
      },
      {
        name: "key_size",
        type: "number",
        required: false
      }
    ],
    bodySchema: "ComplianceCheckRequest"
  },
  {
    id: "POST /api/v1/knowledge/crypto-api",
    method: "POST",
    path: "/api/v1/knowledge/crypto-api",
    title: "Crypto Api",
    description: "Model 21 Crypto API KB (NOT in OKF bundle — uses legacy all_models/artifact).",
    tags: [
      "knowledge"
    ],
    section: "knowledge-llm",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: [
      {
        name: "api_name",
        type: "string",
        required: true
      },
      {
        name: "language",
        type: "string",
        required: false,
        default: "python"
      }
    ],
    bodySchema: "CryptoAPIRequest"
  },
  {
    id: "POST /api/v1/knowledge/embed",
    method: "POST",
    path: "/api/v1/knowledge/embed",
    title: "Embed",
    description: "Model 16 Embedding Pipeline: text -> MiniLM-384 vector + similarity hits.",
    tags: [
      "knowledge"
    ],
    section: "knowledge-llm",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: [
      {
        name: "query",
        type: "string",
        required: true
      },
      {
        name: "top_k",
        type: "number",
        required: false,
        default: 10
      }
    ],
    bodySchema: "KnowledgeQueryRequest"
  },
  {
    id: "GET /api/v1/knowledge/health",
    method: "GET",
    path: "/api/v1/knowledge/health",
    title: "Knowledge Health",
    description: "OKF bundle health check.",
    tags: [
      "knowledge"
    ],
    section: "knowledge-llm",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: null,
    bodySchema: null
  },
  {
    id: "POST /api/v1/knowledge/hybrid",
    method: "POST",
    path: "/api/v1/knowledge/hybrid",
    title: "Hybrid",
    description: "",
    tags: [
      "knowledge"
    ],
    section: "knowledge-llm",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: [
      {
        name: "query",
        type: "string",
        required: true
      },
      {
        name: "top_k",
        type: "number",
        required: false,
        default: 10
      }
    ],
    bodySchema: "KnowledgeQueryRequest"
  },
  {
    id: "POST /api/v1/knowledge/query",
    method: "POST",
    path: "/api/v1/knowledge/query",
    title: "Cdkg",
    description: "",
    tags: [
      "knowledge"
    ],
    section: "knowledge-llm",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: [
      {
        name: "query",
        type: "string",
        required: true
      },
      {
        name: "top_k",
        type: "number",
        required: false,
        default: 10
      }
    ],
    bodySchema: "KnowledgeQueryRequest"
  },
  {
    id: "POST /api/v1/knowledge/temporal",
    method: "POST",
    path: "/api/v1/knowledge/temporal",
    title: "Temporal",
    description: "",
    tags: [
      "knowledge"
    ],
    section: "knowledge-llm",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: [
      {
        name: "algorithm",
        type: "string",
        required: true
      },
      {
        name: "date",
        type: "string",
        required: false
      }
    ],
    bodySchema: "TemporalStateRequest"
  },
  {
    id: "POST /api/v1/knowledge/trust",
    method: "POST",
    path: "/api/v1/knowledge/trust",
    title: "Trust",
    description: "",
    tags: [
      "knowledge"
    ],
    section: "knowledge-llm",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: [
      {
        name: "source",
        type: "string",
        required: true
      },
      {
        name: "claim",
        type: "string",
        required: false
      }
    ],
    bodySchema: "TrustScoreRequest"
  },
  {
    id: "POST /api/v1/knowledge/vector",
    method: "POST",
    path: "/api/v1/knowledge/vector",
    title: "Vector",
    description: "Model 15/16: Vector search (Model 15 delegates to Model 16 in OKF).",
    tags: [
      "knowledge"
    ],
    section: "knowledge-llm",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: [
      {
        name: "query",
        type: "string",
        required: true
      },
      {
        name: "top_k",
        type: "number",
        required: false,
        default: 10
      }
    ],
    bodySchema: "KnowledgeQueryRequest"
  },
  {
    id: "POST /api/v1/knowledge/vuln",
    method: "POST",
    path: "/api/v1/knowledge/vuln",
    title: "Vuln",
    description: "",
    tags: [
      "knowledge"
    ],
    section: "knowledge-llm",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: [
      {
        name: "query",
        type: "string",
        required: true
      },
      {
        name: "top_k",
        type: "number",
        required: false,
        default: 10
      }
    ],
    bodySchema: "VulnSearchRequest"
  },
  {
    id: "POST /api/v1/llm/generate",
    method: "POST",
    path: "/api/v1/llm/generate",
    title: "Generate text with DeepSeek V4 Flash",
    description: "OpenAI-compatible generation via NVIDIA NIM or configured provider. Uses task-specific system prompts for unified model serving. Falls back to local artifact loader when GPU stack is unavailable.",
    tags: [
      "llm"
    ],
    section: "knowledge-llm",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: [
      {
        name: "prompt",
        type: "string",
        required: true
      },
      {
        name: "model",
        type: "string",
        required: false,
        default: "deepseek_coder"
      },
      {
        name: "temperature",
        type: "number",
        required: false,
        default: 0.2
      },
      {
        name: "max_tokens",
        type: "number",
        required: false,
        default: 1024
      },
      {
        name: "system",
        type: "string",
        required: false
      }
    ],
    bodySchema: "LLMGenerateRequest"
  },
  {
    id: "POST /api/v1/rag/search",
    method: "POST",
    path: "/api/v1/rag/search",
    title: "Rag",
    description: "",
    tags: [
      "knowledge"
    ],
    section: "knowledge-llm",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: [
      {
        name: "query",
        type: "string",
        required: true
      },
      {
        name: "top_k",
        type: "number",
        required: false,
        default: 10
      }
    ],
    bodySchema: "RagSearchRequest"
  },
  {
    id: "GET /api/v1/admin/migrations",
    method: "GET",
    path: "/api/v1/admin/migrations",
    title: "All migration requests",
    description: "List all migration requests across companies.",
    tags: [
      "Super Admin"
    ],
    section: "migrations",
    roles: [
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "status",
        in: "query",
        required: false,
        type: "string"
      },
      {
        name: "company_id",
        in: "query",
        required: false,
        type: "string"
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "POST /api/v1/admin/migrations/{migration_id}/approve",
    method: "POST",
    path: "/api/v1/admin/migrations/{migration_id}/approve",
    title: "Approve migration",
    description: "Approve a migration request.",
    tags: [
      "Super Admin"
    ],
    section: "migrations",
    roles: [
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "migration_id",
        in: "path",
        required: true,
        type: "string"
      }
    ],
    body: [
      {
        name: "action",
        type: "string",
        required: true
      },
      {
        name: "scheduled_at",
        type: "string",
        required: false
      },
      {
        name: "notes",
        type: "string",
        required: false
      }
    ],
    bodySchema: "MigrationApprovalRequest"
  },
  {
    id: "POST /api/v1/admin/migrations/{migration_id}/reject",
    method: "POST",
    path: "/api/v1/admin/migrations/{migration_id}/reject",
    title: "Reject migration",
    description: "Reject a migration request.",
    tags: [
      "Super Admin"
    ],
    section: "migrations",
    roles: [
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "migration_id",
        in: "path",
        required: true,
        type: "string"
      }
    ],
    body: [
      {
        name: "action",
        type: "string",
        required: true
      },
      {
        name: "scheduled_at",
        type: "string",
        required: false
      },
      {
        name: "notes",
        type: "string",
        required: false
      }
    ],
    bodySchema: "MigrationApprovalRequest"
  },
  {
    id: "POST /api/v1/admin/migrations/{migration_id}/schedule",
    method: "POST",
    path: "/api/v1/admin/migrations/{migration_id}/schedule",
    title: "Schedule migration",
    description: "Schedule a migration for execution.",
    tags: [
      "Super Admin"
    ],
    section: "migrations",
    roles: [
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "migration_id",
        in: "path",
        required: true,
        type: "string"
      }
    ],
    body: [
      {
        name: "action",
        type: "string",
        required: true
      },
      {
        name: "scheduled_at",
        type: "string",
        required: false
      },
      {
        name: "notes",
        type: "string",
        required: false
      }
    ],
    bodySchema: "MigrationApprovalRequest"
  },
  {
    id: "GET /api/v1/companies/migrations",
    method: "GET",
    path: "/api/v1/companies/migrations",
    title: "List migrations",
    description: "List migration configurations for the company (in-memory registry,",
    tags: [
      "Company Admin"
    ],
    section: "migrations",
    roles: [
      "COMPANY_ADMIN",
      "SUPER_ADMIN"
    ],
    params: [],
    body: null,
    bodySchema: null
  },
  {
    id: "POST /api/v1/companies/migrations",
    method: "POST",
    path: "/api/v1/companies/migrations",
    title: "Create migration config",
    description: "Create a migration configuration.",
    tags: [
      "Company Admin"
    ],
    section: "migrations",
    roles: [
      "COMPANY_ADMIN",
      "SUPER_ADMIN"
    ],
    params: [],
    body: [
      {
        name: "name",
        type: "string",
        required: true
      },
      {
        name: "description",
        type: "string",
        required: false
      },
      {
        name: "config",
        type: "json",
        required: true
      }
    ],
    bodySchema: "MigrationConfigRequest"
  },
  {
    id: "DELETE /api/v1/companies/migrations/{migration_id}",
    method: "DELETE",
    path: "/api/v1/companies/migrations/{migration_id}",
    title: "Delete migration config",
    description: "Delete a migration configuration.",
    tags: [
      "Company Admin"
    ],
    section: "migrations",
    roles: [
      "COMPANY_ADMIN",
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "migration_id",
        in: "path",
        required: true,
        type: "string"
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/companies/migrations/{migration_id}",
    method: "GET",
    path: "/api/v1/companies/migrations/{migration_id}",
    title: "Get migration details",
    description: "Get migration configuration details.",
    tags: [
      "Company Admin"
    ],
    section: "migrations",
    roles: [
      "COMPANY_ADMIN",
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "migration_id",
        in: "path",
        required: true,
        type: "string"
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "PATCH /api/v1/companies/migrations/{migration_id}",
    method: "PATCH",
    path: "/api/v1/companies/migrations/{migration_id}",
    title: "Update migration config",
    description: "Update migration configuration.",
    tags: [
      "Company Admin"
    ],
    section: "migrations",
    roles: [
      "COMPANY_ADMIN",
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "migration_id",
        in: "path",
        required: true,
        type: "string"
      }
    ],
    body: [
      {
        name: "name",
        type: "string",
        required: true
      },
      {
        name: "description",
        type: "string",
        required: false
      },
      {
        name: "config",
        type: "json",
        required: true
      }
    ],
    bodySchema: "MigrationConfigRequest"
  },
  {
    id: "POST /api/v1/companies/migrations/{migration_id}/execute",
    method: "POST",
    path: "/api/v1/companies/migrations/{migration_id}/execute",
    title: "Execute migration",
    description: "Trigger migration execution.",
    tags: [
      "Company Admin"
    ],
    section: "migrations",
    roles: [
      "COMPANY_ADMIN",
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "migration_id",
        in: "path",
        required: true,
        type: "string"
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "POST /api/v1/developers/migration/execute",
    method: "POST",
    path: "/api/v1/developers/migration/execute",
    title: "Execute migration in workspace",
    description: "Execute a migration in the developer's workspace (VS Code extension).",
    tags: [
      "Developer"
    ],
    section: "migrations",
    roles: [
      "DEVELOPER",
      "COMPANY_ADMIN",
      "SUPER_ADMIN"
    ],
    params: [],
    body: [
      {
        name: "migration_id",
        type: "string",
        required: true
      },
      {
        name: "input_params",
        type: "json",
        required: false
      }
    ],
    bodySchema: "MigrationExecutionRequest"
  },
  {
    id: "GET /api/v1/admin/models",
    method: "GET",
    path: "/api/v1/admin/models",
    title: "List all models",
    description: "Registered model inventory (from the model registry).",
    tags: [
      "Super Admin"
    ],
    section: "models-providers",
    roles: [
      "SUPER_ADMIN"
    ],
    params: [],
    body: null,
    bodySchema: null
  },
  {
    id: "PATCH /api/v1/admin/models/{model_id}",
    method: "PATCH",
    path: "/api/v1/admin/models/{model_id}",
    title: "Update model config",
    description: "Update model configuration.",
    tags: [
      "Super Admin"
    ],
    section: "models-providers",
    roles: [
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "model_id",
        in: "path",
        required: true,
        type: "string"
      }
    ],
    body: "raw-json",
    bodySchema: null
  },
  {
    id: "GET /api/v1/admin/models/{model_id}/metrics",
    method: "GET",
    path: "/api/v1/admin/models/{model_id}/metrics",
    title: "Model performance metrics",
    description: "Get model performance metrics.",
    tags: [
      "Super Admin"
    ],
    section: "models-providers",
    roles: [
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "model_id",
        in: "path",
        required: true,
        type: "string"
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "POST /api/v1/admin/models/{model_id}/retire",
    method: "POST",
    path: "/api/v1/admin/models/{model_id}/retire",
    title: "Retire model",
    description: "Retire a model.",
    tags: [
      "Super Admin"
    ],
    section: "models-providers",
    roles: [
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "model_id",
        in: "path",
        required: true,
        type: "string"
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "POST /api/v1/admin/models/deploy",
    method: "POST",
    path: "/api/v1/admin/models/deploy",
    title: "Deploy new model",
    description: "Deploy a new model version.",
    tags: [
      "Super Admin"
    ],
    section: "models-providers",
    roles: [
      "SUPER_ADMIN"
    ],
    params: [],
    body: [
      {
        name: "model_id",
        type: "string",
        required: true
      },
      {
        name: "docker_image",
        type: "string",
        required: true
      },
      {
        name: "config",
        type: "json",
        required: false
      },
      {
        name: "hardware_requirements",
        type: "json",
        required: false
      }
    ],
    bodySchema: "ModelDeployRequest"
  },
  {
    id: "GET /api/v1/admin/providers",
    method: "GET",
    path: "/api/v1/admin/providers",
    title: "List all LLM providers",
    description: "List all configured OpenAI-compatible LLM providers (no API keys).",
    tags: [
      "Super Admin"
    ],
    section: "models-providers",
    roles: [
      "SUPER_ADMIN"
    ],
    params: [],
    body: null,
    bodySchema: null
  },
  {
    id: "POST /api/v1/admin/providers",
    method: "POST",
    path: "/api/v1/admin/providers",
    title: "Register OpenAI-compatible provider",
    description: "Register a new OpenAI-compatible LLM provider (endpoint + API key).",
    tags: [
      "Super Admin"
    ],
    section: "models-providers",
    roles: [
      "SUPER_ADMIN"
    ],
    params: [],
    body: [
      {
        name: "name",
        type: "string",
        required: true
      },
      {
        name: "display_name",
        type: "string",
        required: true
      },
      {
        name: "base_url",
        type: "string",
        required: true
      },
      {
        name: "api_key",
        type: "string",
        required: true
      },
      {
        name: "models",
        type: "json",
        required: true
      },
      {
        name: "serves",
        type: "json",
        required: false
      },
      {
        name: "default_model",
        type: "string",
        required: true
      },
      {
        name: "provider_type",
        type: "string",
        required: false,
        default: "custom"
      },
      {
        name: "enabled",
        type: "boolean",
        required: false,
        default: true
      },
      {
        name: "timeout_seconds",
        type: "number",
        required: false,
        default: 30
      },
      {
        name: "max_retries",
        type: "number",
        required: false,
        default: 2
      }
    ],
    bodySchema: "ProviderConfigRequest"
  },
  {
    id: "DELETE /api/v1/admin/providers/{provider_name}",
    method: "DELETE",
    path: "/api/v1/admin/providers/{provider_name}",
    title: "Delete provider",
    description: "Delete an LLM provider configuration (DB + cache).",
    tags: [
      "Super Admin"
    ],
    section: "models-providers",
    roles: [
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "provider_name",
        in: "path",
        required: true,
        type: "string"
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/admin/providers/{provider_name}",
    method: "GET",
    path: "/api/v1/admin/providers/{provider_name}",
    title: "Get provider details",
    description: "Get LLM provider configuration by name (no API key).",
    tags: [
      "Super Admin"
    ],
    section: "models-providers",
    roles: [
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "provider_name",
        in: "path",
        required: true,
        type: "string"
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "PATCH /api/v1/admin/providers/{provider_name}",
    method: "PATCH",
    path: "/api/v1/admin/providers/{provider_name}",
    title: "Update provider",
    description: "Update LLM provider configuration (re-encrypts the API key).",
    tags: [
      "Super Admin"
    ],
    section: "models-providers",
    roles: [
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "provider_name",
        in: "path",
        required: true,
        type: "string"
      }
    ],
    body: [
      {
        name: "name",
        type: "string",
        required: true
      },
      {
        name: "display_name",
        type: "string",
        required: true
      },
      {
        name: "base_url",
        type: "string",
        required: true
      },
      {
        name: "api_key",
        type: "string",
        required: true
      },
      {
        name: "models",
        type: "json",
        required: true
      },
      {
        name: "serves",
        type: "json",
        required: false
      },
      {
        name: "default_model",
        type: "string",
        required: true
      },
      {
        name: "provider_type",
        type: "string",
        required: false,
        default: "custom"
      },
      {
        name: "enabled",
        type: "boolean",
        required: false,
        default: true
      },
      {
        name: "timeout_seconds",
        type: "number",
        required: false,
        default: 30
      },
      {
        name: "max_retries",
        type: "number",
        required: false,
        default: 2
      }
    ],
    bodySchema: "ProviderConfigRequest"
  },
  {
    id: "POST /api/v1/admin/providers/{provider_name}/test",
    method: "POST",
    path: "/api/v1/admin/providers/{provider_name}/test",
    title: "Test provider connectivity",
    description: "Test connectivity to an OpenAI-compatible provider.",
    tags: [
      "Super Admin"
    ],
    section: "models-providers",
    roles: [
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "provider_name",
        in: "path",
        required: true,
        type: "string"
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/companies/models",
    method: "GET",
    path: "/api/v1/companies/models",
    title: "List available models",
    description: "List available models (platform + company providers).",
    tags: [
      "Company Admin"
    ],
    section: "models-providers",
    roles: [
      "COMPANY_ADMIN",
      "SUPER_ADMIN"
    ],
    params: [],
    body: null,
    bodySchema: null
  },
  {
    id: "POST /api/v1/companies/models/providers",
    method: "POST",
    path: "/api/v1/companies/models/providers",
    title: "Add model provider",
    description: "Add an OpenAI-compatible model provider.",
    tags: [
      "Company Admin"
    ],
    section: "models-providers",
    roles: [
      "COMPANY_ADMIN",
      "SUPER_ADMIN"
    ],
    params: [],
    body: [
      {
        name: "name",
        type: "string",
        required: true
      },
      {
        name: "provider_type",
        type: "string",
        required: false,
        default: "openai_compatible"
      },
      {
        name: "base_url",
        type: "string",
        required: true
      },
      {
        name: "api_key",
        type: "string",
        required: true
      },
      {
        name: "models",
        type: "json",
        required: false
      },
      {
        name: "default_model",
        type: "string",
        required: false
      }
    ],
    bodySchema: "ModelProviderRequest"
  },
  {
    id: "DELETE /api/v1/companies/models/providers/{provider_id}",
    method: "DELETE",
    path: "/api/v1/companies/models/providers/{provider_id}",
    title: "Remove provider",
    description: "Remove a model provider.",
    tags: [
      "Company Admin"
    ],
    section: "models-providers",
    roles: [
      "COMPANY_ADMIN",
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "provider_id",
        in: "path",
        required: true,
        type: "string"
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "PATCH /api/v1/companies/models/providers/{provider_id}",
    method: "PATCH",
    path: "/api/v1/companies/models/providers/{provider_id}",
    title: "Update provider config",
    description: "Update model provider configuration.",
    tags: [
      "Company Admin"
    ],
    section: "models-providers",
    roles: [
      "COMPANY_ADMIN",
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "provider_id",
        in: "path",
        required: true,
        type: "string"
      }
    ],
    body: [
      {
        name: "name",
        type: "string",
        required: true
      },
      {
        name: "provider_type",
        type: "string",
        required: false,
        default: "openai_compatible"
      },
      {
        name: "base_url",
        type: "string",
        required: true
      },
      {
        name: "api_key",
        type: "string",
        required: true
      },
      {
        name: "models",
        type: "json",
        required: false
      },
      {
        name: "default_model",
        type: "string",
        required: false
      }
    ],
    bodySchema: "ModelProviderRequest"
  },
  {
    id: "POST /api/v1/pipeline/audit",
    method: "POST",
    path: "/api/v1/pipeline/audit",
    title: "Run full 29-model audit",
    description: "Execute the 5-stage sequential audit (source scan, misuse detection, GPU classification, PQC remediation, intelligence synthesis) in an isolated child process with resource limits. Artifacts persist to ScanStore.",
    tags: [
      "pipeline"
    ],
    section: "pipeline-scans",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: [
      {
        name: "code",
        type: "string",
        required: false
      },
      {
        name: "file_path",
        type: "string",
        required: false
      },
      {
        name: "target_name",
        type: "string",
        required: false,
        default: "input_code.py"
      },
      {
        name: "language",
        type: "string",
        required: false,
        default: "python"
      },
      {
        name: "enable_remediation",
        type: "boolean",
        required: false,
        default: true
      },
      {
        name: "metadata",
        type: "json",
        required: false
      }
    ],
    bodySchema: "AuditRequest"
  },
  {
    id: "POST /api/v1/pipeline/upload-audit",
    method: "POST",
    path: "/api/v1/pipeline/upload-audit",
    title: "Audit uploaded source files",
    description: "Base64-decoded uploads (max 200 files / 10MB total) audited from a tracked temporary directory with disk-space pre-flight and guaranteed cleanup.",
    tags: [
      "pipeline"
    ],
    section: "pipeline-scans",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: [
      {
        name: "files",
        type: "json",
        required: true
      },
      {
        name: "target_name",
        type: "string",
        required: false,
        default: "uploaded_asset"
      },
      {
        name: "language",
        type: "string",
        required: false,
        default: "python"
      },
      {
        name: "enable_remediation",
        type: "boolean",
        required: false,
        default: true
      }
    ],
    bodySchema: "UploadAuditRequest"
  },
  {
    id: "GET /api/v1/scans",
    method: "GET",
    path: "/api/v1/scans",
    title: "List scan history",
    description: "Paginated scan index from SQLite (newest first), optionally filtered by quantum risk tier.",
    tags: [
      "pipeline"
    ],
    section: "pipeline-scans",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [
      {
        name: "limit",
        in: "query",
        required: false,
        type: "number",
        default: 50
      },
      {
        name: "offset",
        in: "query",
        required: false,
        type: "number",
        default: 0
      },
      {
        name: "risk_filter",
        in: "query",
        required: false,
        type: "string"
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/scans/{scan_id}",
    method: "GET",
    path: "/api/v1/scans/{scan_id}",
    title: "Get scan details",
    description: "Full scan summary plus findings list (line numbers, CWE tags) for the drilldown view.",
    tags: [
      "pipeline"
    ],
    section: "pipeline-scans",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [
      {
        name: "scan_id",
        in: "path",
        required: true,
        type: "string"
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/scans/{scan_id}/cbom",
    method: "GET",
    path: "/api/v1/scans/{scan_id}/cbom",
    title: "Export CycloneDX CBOM",
    description: "CycloneDX 1.6 (ECMA-424) CBOM for the scan: algorithms, certificates, keys, and relationships.",
    tags: [
      "pipeline"
    ],
    section: "pipeline-scans",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [
      {
        name: "scan_id",
        in: "path",
        required: true,
        type: "string"
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/scans/{scan_id}/export/csv",
    method: "GET",
    path: "/api/v1/scans/{scan_id}/export/csv",
    title: "Export findings CSV",
    description: "Download the scan's findings as a spreadsheet-compatible CSV file.",
    tags: [
      "pipeline"
    ],
    section: "pipeline-scans",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [
      {
        name: "scan_id",
        in: "path",
        required: true,
        type: "string"
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/scans/{scan_id}/report",
    method: "GET",
    path: "/api/v1/scans/{scan_id}/report",
    title: "Get audit report",
    description: "Comprehensive 29-model Post-Quantum Cryptographic audit report in Markdown. Pass ?download=true to download as ECDAT_AUDIT_{scan_id}.md.",
    tags: [
      "pipeline"
    ],
    section: "pipeline-scans",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [
      {
        name: "scan_id",
        in: "path",
        required: true,
        type: "string"
      },
      {
        name: "download",
        in: "query",
        required: false,
        type: "boolean",
        default: false
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/quantum/attack-costs",
    method: "GET",
    path: "/api/v1/quantum/attack-costs",
    title: "Quantum Attack Costs List",
    description: "",
    tags: [
      "compat"
    ],
    section: "quantum",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/quantum/attack-costs/{algo}",
    method: "GET",
    path: "/api/v1/quantum/attack-costs/{algo}",
    title: "Attack Costs",
    description: "",
    tags: [
      "quantum"
    ],
    section: "quantum",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [
      {
        name: "algo",
        in: "path",
        required: true,
        type: "string"
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "POST /api/v1/quantum/cost",
    method: "POST",
    path: "/api/v1/quantum/cost",
    title: "Cost",
    description: "",
    tags: [
      "quantum"
    ],
    section: "quantum",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: [
      {
        name: "algorithm",
        type: "string",
        required: true
      },
      {
        name: "key_size",
        type: "number",
        required: false
      }
    ],
    bodySchema: "QuantumCostRequest"
  },
  {
    id: "POST /api/v1/quantum/hndl",
    method: "POST",
    path: "/api/v1/quantum/hndl",
    title: "Compute HNDL score",
    description: "Harvest-Now-Decrypt-Later risk from vulnerability, shelf-life, reconnaissance, and economic value factors.",
    tags: [
      "compat"
    ],
    section: "quantum",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: [
      {
        name: "algorithm",
        type: "string",
        required: false,
        default: "RSA-2048"
      },
      {
        name: "vulnerability",
        type: "number",
        required: false,
        default: 8
      },
      {
        name: "shelf_life",
        type: "number",
        required: false,
        default: 7
      },
      {
        name: "reconnaissance",
        type: "number",
        required: false,
        default: 6
      },
      {
        name: "economic_value",
        type: "number",
        required: false,
        default: 8
      }
    ],
    bodySchema: "HNDLRequest"
  },
  {
    id: "POST /api/v1/quantum/hndl/batch",
    method: "POST",
    path: "/api/v1/quantum/hndl/batch",
    title: "Batch HNDL scoring",
    description: "Compute HNDL for a list of factor sets in one call.",
    tags: [
      "compat"
    ],
    section: "quantum",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: "array-json",
    bodySchema: "array<HNDLRequest>"
  },
  {
    id: "POST /api/v1/quantum/migration-cost",
    method: "POST",
    path: "/api/v1/quantum/migration-cost",
    title: "Migration Cost Post",
    description: "Calculate enterprise migration and mitigation costs in USD and INR with environmental scaling.",
    tags: [
      "quantum"
    ],
    section: "quantum",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: [
      {
        name: "algorithm",
        type: "string",
        required: true
      },
      {
        name: "key_size",
        type: "number",
        required: false
      },
      {
        name: "instances_count",
        type: "number",
        required: false,
        default: 1
      },
      {
        name: "codebase_loc",
        type: "number",
        required: false
      },
      {
        name: "deployment_env",
        type: "string",
        required: false,
        default: "enterprise_cloud"
      }
    ],
    bodySchema: "MigrationCostRequest"
  },
  {
    id: "GET /api/v1/quantum/migration-cost/{algo}",
    method: "GET",
    path: "/api/v1/quantum/migration-cost/{algo}",
    title: "Migration Cost Get",
    description: "Calculate enterprise migration and mitigation costs in USD and INR for an unsafe algorithm.",
    tags: [
      "quantum"
    ],
    section: "quantum",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [
      {
        name: "algo",
        in: "path",
        required: true,
        type: "string"
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "POST /api/v1/quantum/mosca",
    method: "POST",
    path: "/api/v1/quantum/mosca",
    title: "Mosca",
    description: "",
    tags: [
      "quantum"
    ],
    section: "quantum",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: [
      {
        name: "shelf_life_years",
        type: "number",
        required: false,
        default: 10
      },
      {
        name: "migration_years",
        type: "number",
        required: false,
        default: 5
      },
      {
        name: "qday_years",
        type: "number",
        required: false,
        default: 12
      }
    ],
    bodySchema: "MoscaRequest"
  },
  {
    id: "POST /api/v1/quantum/mosca/batch",
    method: "POST",
    path: "/api/v1/quantum/mosca/batch",
    title: "Batch Mosca inequality",
    description: "Evaluate the Mosca theorem (X+Y>Z) exposure window for a list of algorithms.",
    tags: [
      "compat"
    ],
    section: "quantum",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: "array-json",
    bodySchema: "array<MoscaItemRequest>"
  },
  {
    id: "GET /api/v1/quantum/pqc-matrix",
    method: "GET",
    path: "/api/v1/quantum/pqc-matrix",
    title: "Quantum Pqc Matrix",
    description: "",
    tags: [
      "compat"
    ],
    section: "quantum",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/quantum/pqc-matrix/{algo}",
    method: "GET",
    path: "/api/v1/quantum/pqc-matrix/{algo}",
    title: "Quantum Pqc Matrix Algo",
    description: "",
    tags: [
      "compat"
    ],
    section: "quantum",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [
      {
        name: "algo",
        in: "path",
        required: true,
        type: "string"
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "POST /api/v1/quantum/qars",
    method: "POST",
    path: "/api/v1/quantum/qars",
    title: "Compute QARS risk score",
    description: "Canonical Quantum Algorithmic Risk Score for one algorithm (risk_engine).",
    tags: [
      "compat"
    ],
    section: "quantum",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: [
      {
        name: "algorithm",
        type: "string",
        required: false,
        default: "RSA-2048"
      },
      {
        name: "key_size",
        type: "number",
        required: false
      },
      {
        name: "usage",
        type: "string",
        required: false,
        default: "key_exchange"
      },
      {
        name: "implementation",
        type: "string",
        required: false,
        default: "standard"
      }
    ],
    bodySchema: "QARSRequest"
  },
  {
    id: "POST /api/v1/quantum/qars/batch",
    method: "POST",
    path: "/api/v1/quantum/qars/batch",
    title: "Batch QARS scoring",
    description: "Compute QARS for a list of algorithms in one call.",
    tags: [
      "compat"
    ],
    section: "quantum",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: "array-json",
    bodySchema: "array<QARSRequest>"
  },
  {
    id: "GET /api/v1/quantum/qars/weights",
    method: "GET",
    path: "/api/v1/quantum/qars/weights",
    title: "QARS factor weights",
    description: "Published weight vector used by the QARS risk model.",
    tags: [
      "compat"
    ],
    section: "quantum",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/quantum/qscrs",
    method: "GET",
    path: "/api/v1/quantum/qscrs",
    title: "Quantum Qscrs",
    description: "",
    tags: [
      "compat"
    ],
    section: "quantum",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/quantum/qscrs/{algo}",
    method: "GET",
    path: "/api/v1/quantum/qscrs/{algo}",
    title: "Quantum Qscrs Algo",
    description: "",
    tags: [
      "compat"
    ],
    section: "quantum",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [
      {
        name: "algo",
        in: "path",
        required: true,
        type: "string"
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "POST /api/v1/quantum/temporal-risk/predict",
    method: "POST",
    path: "/api/v1/quantum/temporal-risk/predict",
    title: "Quantum Temporal Risk Predict",
    description: "Linear QARS trajectory projection (Model 27 artifact was removed).",
    tags: [
      "compat"
    ],
    section: "quantum",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: "raw-json",
    bodySchema: null
  },
  {
    id: "POST /api/v1/quantum/temporal-risk/retrain",
    method: "POST",
    path: "/api/v1/quantum/temporal-risk/retrain",
    title: "Quantum Temporal Risk Retrain",
    description: "",
    tags: [
      "compat"
    ],
    section: "quantum",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/admin/companies/{company_id}/hardware-access",
    method: "GET",
    path: "/api/v1/admin/companies/{company_id}/hardware-access",
    title: "Get company quantum hardware access",
    description: "Hardware budget currently granted to this company's Company Admin(s).",
    tags: [
      "Super Admin"
    ],
    section: "quantum-hardware",
    roles: [
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "company_id",
        in: "path",
        required: true,
        type: "string"
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "POST /api/v1/admin/companies/{company_id}/hardware-access",
    method: "POST",
    path: "/api/v1/admin/companies/{company_id}/hardware-access",
    title: "Grant/revoke company quantum hardware access",
    description: "Grant (enabled=true) or revoke (enabled=false) real-QPU hardware access",
    tags: [
      "Super Admin"
    ],
    section: "quantum-hardware",
    roles: [
      "SUPER_ADMIN"
    ],
    params: [
      {
        name: "company_id",
        in: "path",
        required: true,
        type: "string"
      }
    ],
    body: [
      {
        name: "enabled",
        type: "boolean",
        required: false,
        default: true
      },
      {
        name: "hardware_usd_per_job",
        type: "number",
        required: false
      },
      {
        name: "hardware_usd_per_day",
        type: "number",
        required: false
      }
    ],
    bodySchema: "HardwareAccessRequest"
  },
  {
    id: "GET /api/v1/admin/quantum/hardware-pricing",
    method: "GET",
    path: "/api/v1/admin/quantum/hardware-pricing",
    title: "Get quantum hardware pricing",
    description: "Effective QPU rate + spend caps with per-field provenance (dashboard/env/default).",
    tags: [
      "Super Admin"
    ],
    section: "quantum-hardware",
    roles: [
      "SUPER_ADMIN"
    ],
    params: [],
    body: null,
    bodySchema: null
  },
  {
    id: "PUT /api/v1/admin/quantum/hardware-pricing",
    method: "PUT",
    path: "/api/v1/admin/quantum/hardware-pricing",
    title: "Set quantum hardware pricing",
    description: "Update the Super-Admin hardware pricing overrides (DB-backed).",
    tags: [
      "Super Admin"
    ],
    section: "quantum-hardware",
    roles: [
      "SUPER_ADMIN"
    ],
    params: [],
    body: [
      {
        name: "qpu_cost_per_minute",
        type: "number",
        required: false
      },
      {
        name: "max_cost_per_job",
        type: "number",
        required: false
      },
      {
        name: "max_cost_per_session",
        type: "number",
        required: false
      },
      {
        name: "redteam_daily_cap_usd",
        type: "number",
        required: false
      },
      {
        name: "reset_all",
        type: "boolean",
        required: false,
        default: false
      }
    ],
    bodySchema: "HardwarePricingRequest"
  },
  {
    id: "GET /api/v1/admin/quantum/ibm-settings",
    method: "GET",
    path: "/api/v1/admin/quantum/ibm-settings",
    title: "IBM Quantum credential status (write-only)",
    description: "Effective IBM credential status (source dashboard/env) — no values.",
    tags: [
      "Super Admin"
    ],
    section: "quantum-hardware",
    roles: [
      "SUPER_ADMIN"
    ],
    params: [],
    body: null,
    bodySchema: null
  },
  {
    id: "POST /api/v1/admin/quantum/ibm-settings",
    method: "POST",
    path: "/api/v1/admin/quantum/ibm-settings",
    title: "Set IBM Quantum credentials (write-only)",
    description: "Set/clear the dashboard-stored IBM token and/or instance CRN.",
    tags: [
      "Super Admin"
    ],
    section: "quantum-hardware",
    roles: [
      "SUPER_ADMIN"
    ],
    params: [],
    body: [
      {
        name: "token",
        type: "string",
        required: false
      },
      {
        name: "instance",
        type: "string",
        required: false
      },
      {
        name: "clear_token",
        type: "boolean",
        required: false,
        default: false
      },
      {
        name: "clear_instance",
        type: "boolean",
        required: false,
        default: false
      }
    ],
    bodySchema: "IBMSettingsRequest"
  },
  {
    id: "PUT /api/v1/admin/quantum/ibm-settings",
    method: "PUT",
    path: "/api/v1/admin/quantum/ibm-settings",
    title: "Set IBM Quantum credentials (write-only)",
    description: "Set/clear the dashboard-stored IBM token and/or instance CRN.",
    tags: [
      "Super Admin"
    ],
    section: "quantum-hardware",
    roles: [
      "SUPER_ADMIN"
    ],
    params: [],
    body: [
      {
        name: "token",
        type: "string",
        required: false
      },
      {
        name: "instance",
        type: "string",
        required: false
      },
      {
        name: "clear_token",
        type: "boolean",
        required: false,
        default: false
      },
      {
        name: "clear_instance",
        type: "boolean",
        required: false,
        default: false
      }
    ],
    bodySchema: "IBMSettingsRequest"
  },
  {
    id: "POST /api/v1/redteam/hardware/estimate",
    method: "POST",
    path: "/api/v1/redteam/hardware/estimate",
    title: "Hardware Estimate",
    description: "",
    tags: [
      "redteam"
    ],
    section: "quantum-hardware",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: [
      {
        name: "targets",
        type: "json",
        required: false
      },
      {
        name: "shots",
        type: "number",
        required: false,
        default: 1024
      }
    ],
    bodySchema: "HardwareEstimateRequest"
  },
  {
    id: "POST /api/v1/redteam/hardware/run",
    method: "POST",
    path: "/api/v1/redteam/hardware/run",
    title: "Hardware Run",
    description: "",
    tags: [
      "redteam"
    ],
    section: "quantum-hardware",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: [
      {
        name: "targets",
        type: "json",
        required: false
      },
      {
        name: "shots",
        type: "number",
        required: false,
        default: 1024
      },
      {
        name: "confirm",
        type: "boolean",
        required: false,
        default: false
      },
      {
        name: "max_cost_usd",
        type: "number",
        required: false
      },
      {
        name: "backend_name",
        type: "string",
        required: false
      }
    ],
    bodySchema: "HardwareRunRequest"
  },
  {
    id: "GET /api/v1/redteam/hardware/status",
    method: "GET",
    path: "/api/v1/redteam/hardware/status",
    title: "Hardware Status",
    description: "",
    tags: [
      "redteam"
    ],
    section: "quantum-hardware",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: null,
    bodySchema: null
  },
  {
    id: "POST /api/v1/redteam/run",
    method: "POST",
    path: "/api/v1/redteam/run",
    title: "Run Campaign",
    description: "",
    tags: [
      "redteam"
    ],
    section: "redteam-security",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: [
      {
        name: "phase",
        type: "number",
        required: false,
        default: 0
      },
      {
        name: "targets_1",
        type: "json",
        required: false
      },
      {
        name: "targets_2",
        type: "json",
        required: false
      },
      {
        name: "shots",
        type: "number",
        required: false,
        default: 1024
      }
    ],
    bodySchema: "RedTeamRunRequest"
  },
  {
    id: "GET /api/v1/redteam/timeline",
    method: "GET",
    path: "/api/v1/redteam/timeline",
    title: "Timeline",
    description: "",
    tags: [
      "redteam"
    ],
    section: "redteam-security",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: null,
    bodySchema: null
  },
  {
    id: "POST /api/v1/robust/detect",
    method: "POST",
    path: "/api/v1/robust/detect",
    title: "Robust Detect",
    description: "",
    tags: [
      "robust"
    ],
    section: "redteam-security",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: [
      {
        name: "code",
        type: "string",
        required: false
      },
      {
        name: "features",
        type: "json",
        required: false
      },
      {
        name: "defense",
        type: "string",
        required: false,
        default: "ensemble"
      }
    ],
    bodySchema: "RobustDetectRequest"
  },
  {
    id: "POST /api/v1/security/redteam",
    method: "POST",
    path: "/api/v1/security/redteam",
    title: "Redteam",
    description: "",
    tags: [
      "robust"
    ],
    section: "redteam-security",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: [
      {
        name: "model_id",
        type: "string",
        required: true
      },
      {
        name: "attack",
        type: "string",
        required: false,
        default: "FGSM"
      },
      {
        name: "samples",
        type: "number",
        required: false,
        default: 100
      },
      {
        name: "features",
        type: "json",
        required: false
      }
    ],
    bodySchema: "RedTeamRequest"
  },
  {
    id: "POST /api/v1/security/trapdoor",
    method: "POST",
    path: "/api/v1/security/trapdoor",
    title: "Trapdoor",
    description: "Model 23 Trapdoor IOC DB (Class A, dockerised): check_trapdoor + get_iocs.",
    tags: [
      "robust"
    ],
    section: "redteam-security",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: [
      {
        name: "code_snippet",
        type: "string",
        required: false
      },
      {
        name: "algorithm",
        type: "string",
        required: false
      },
      {
        name: "fingerprint",
        type: "string",
        required: false
      }
    ],
    bodySchema: "TrapdoorRequest"
  },
  {
    id: "POST /api/v1/remediate",
    method: "POST",
    path: "/api/v1/remediate",
    title: "Remediate",
    description: "",
    tags: [
      "remediate"
    ],
    section: "remediation",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: [
      {
        name: "finding_id",
        type: "string",
        required: false,
        default: "ECDAT-2026-R001"
      },
      {
        name: "vulnerable_code",
        type: "string",
        required: true
      },
      {
        name: "language",
        type: "string",
        required: false,
        default: "python"
      },
      {
        name: "target_algorithm",
        type: "string",
        required: false,
        default: "ML-KEM-768"
      }
    ],
    bodySchema: "RemediateRequest"
  },
  {
    id: "POST /api/v1/remediation/roadmap",
    method: "POST",
    path: "/api/v1/remediation/roadmap",
    title: "Remediation Roadmap",
    description: "",
    tags: [
      "compat"
    ],
    section: "remediation",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/remediation/roadmap/{scan_id}/gantt",
    method: "GET",
    path: "/api/v1/remediation/roadmap/{scan_id}/gantt",
    title: "Remediation Roadmap Gantt",
    description: "",
    tags: [
      "compat"
    ],
    section: "remediation",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [
      {
        name: "scan_id",
        in: "path",
        required: true,
        type: "string"
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/remediation/rules",
    method: "GET",
    path: "/api/v1/remediation/rules",
    title: "Remediation Rules List",
    description: "",
    tags: [
      "compat"
    ],
    section: "remediation",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: null,
    bodySchema: null
  },
  {
    id: "POST /api/v1/remediation/rules",
    method: "POST",
    path: "/api/v1/remediation/rules",
    title: "Remediation Rules Create",
    description: "",
    tags: [
      "compat"
    ],
    section: "remediation",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: [
      {
        name: "id",
        type: "string",
        required: false
      },
      {
        name: "name",
        type: "string",
        required: true
      },
      {
        name: "target_family",
        type: "string",
        required: true
      },
      {
        name: "source_algorithm",
        type: "string",
        required: true
      },
      {
        name: "recommended_replacement",
        type: "string",
        required: true
      },
      {
        name: "standard",
        type: "string",
        required: false,
        default: "FIPS 203"
      },
      {
        name: "priority",
        type: "string",
        required: false,
        default: "MEDIUM"
      },
      {
        name: "enabled",
        type: "boolean",
        required: false,
        default: true
      }
    ],
    bodySchema: "RuleRequest"
  },
  {
    id: "POST /api/v1/remediation/rules/evaluate",
    method: "POST",
    path: "/api/v1/remediation/rules/evaluate",
    title: "Remediation Rules Evaluate",
    description: "",
    tags: [
      "compat"
    ],
    section: "remediation",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: "raw-json",
    bodySchema: null
  },
  {
    id: "POST /api/v1/risk/forecast",
    method: "POST",
    path: "/api/v1/risk/forecast",
    title: "Temporal risk forecast (linear projection)",
    description: "Forecast QARS trajectory over a horizon (days) by linear projection of the supplied/default history. (Model 27 artifact was removed; this endpoint no longer runs it.)",
    tags: [
      "risk"
    ],
    section: "risk",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: [
      {
        name: "algorithm",
        type: "string",
        required: true
      },
      {
        name: "horizon_days",
        type: "number",
        required: false,
        default: 30
      },
      {
        name: "history",
        type: "json",
        required: false
      }
    ],
    bodySchema: "RiskForecastRequest"
  },
  {
    id: "POST /api/v1/risk/gnn",
    method: "POST",
    path: "/api/v1/risk/gnn",
    title: "Gnn Risk",
    description: "",
    tags: [
      "robust"
    ],
    section: "risk",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: [
      {
        name: "algorithm_id",
        type: "string",
        required: true
      },
      {
        name: "neighbors",
        type: "json",
        required: false
      }
    ],
    bodySchema: "GNNRiskRequest"
  },
  {
    id: "POST /api/v1/risk/monte-carlo",
    method: "POST",
    path: "/api/v1/risk/monte-carlo",
    title: "Monte Carlo Q-Day simulation (Model 26)",
    description: "Stochastic Q-Day simulation returning P5/P50/P95 arrival-year percentiles. Iterations capped at 100k; deterministic seed supported.",
    tags: [
      "risk"
    ],
    section: "risk",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: [
      {
        name: "iterations",
        type: "number",
        required: false,
        default: 10000
      },
      {
        name: "target_year",
        type: "number",
        required: false
      },
      {
        name: "seed",
        type: "number",
        required: false
      }
    ],
    bodySchema: "MonteCarloRequest"
  },
  {
    id: "GET /api/v1/risk/portfolio",
    method: "GET",
    path: "/api/v1/risk/portfolio",
    title: "Quantum risk portfolio",
    description: "Portfolio summary for the IDE Quantum Risk Lab: Q-Day percentiles, exposure probability, and the highest-risk algorithms from the watchlist.",
    tags: [
      "risk"
    ],
    section: "risk",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: null,
    bodySchema: null
  },
  {
    id: "POST /api/v1/risk/score",
    method: "POST",
    path: "/api/v1/risk/score",
    title: "QARS risk score (Model 25)",
    description: "Quantum Algorithmic Risk Score for an algorithm, using downstream Model 25 when available, artifact loader next, and the rule-based QARS table as fallback.",
    tags: [
      "risk"
    ],
    section: "risk",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: [
      {
        name: "algorithm",
        type: "string",
        required: true
      },
      {
        name: "key_size",
        type: "number",
        required: false
      },
      {
        name: "context",
        type: "json",
        required: false
      }
    ],
    bodySchema: "RiskScoreRequest"
  },
  {
    id: "POST /api/v1/scan",
    method: "POST",
    path: "/api/v1/scan",
    title: "Create Scan",
    description: "Create a compat scan from submitted source (real heuristic scan).",
    tags: [
      "compat"
    ],
    section: "scans",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: [
      {
        name: "target_path",
        type: "string",
        required: false,
        default: "./"
      },
      {
        name: "scanner_types",
        type: "json",
        required: false,
        default: [
          "source"
        ]
      },
      {
        name: "classification_level",
        type: "string",
        required: false,
        default: "restricted"
      },
      {
        name: "options",
        type: "json",
        required: false,
        default: {}
      },
      {
        name: "code",
        type: "string",
        required: false
      },
      {
        name: "language",
        type: "string",
        required: false,
        default: "python"
      }
    ],
    bodySchema: "StartScanRequest"
  },
  {
    id: "GET /api/v1/scan/{scan_id}",
    method: "GET",
    path: "/api/v1/scan/{scan_id}",
    title: "Get Scan Status",
    description: "",
    tags: [
      "compat"
    ],
    section: "scans",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [
      {
        name: "scan_id",
        in: "path",
        required: true,
        type: "string"
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/scan/{scan_id}/cbom",
    method: "GET",
    path: "/api/v1/scan/{scan_id}/cbom",
    title: "Get Scan Cbom",
    description: "",
    tags: [
      "compat"
    ],
    section: "scans",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [
      {
        name: "scan_id",
        in: "path",
        required: true,
        type: "string"
      },
      {
        name: "format",
        in: "query",
        required: false,
        type: "string",
        default: "json"
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/scan/{scan_id}/compliance",
    method: "GET",
    path: "/api/v1/scan/{scan_id}/compliance",
    title: "Get Scan Compliance",
    description: "",
    tags: [
      "compat"
    ],
    section: "scans",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [
      {
        name: "scan_id",
        in: "path",
        required: true,
        type: "string"
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/scan/{scan_id}/findings",
    method: "GET",
    path: "/api/v1/scan/{scan_id}/findings",
    title: "Get Scan Findings",
    description: "",
    tags: [
      "compat"
    ],
    section: "scans",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [
      {
        name: "scan_id",
        in: "path",
        required: true,
        type: "string"
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/scan/{scan_id}/migration",
    method: "GET",
    path: "/api/v1/scan/{scan_id}/migration",
    title: "Get Scan Migration",
    description: "",
    tags: [
      "compat"
    ],
    section: "scans",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [
      {
        name: "scan_id",
        in: "path",
        required: true,
        type: "string"
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "POST /api/v1/scan/{scan_id}/report",
    method: "POST",
    path: "/api/v1/scan/{scan_id}/report",
    title: "Create Scan Report",
    description: "",
    tags: [
      "compat"
    ],
    section: "scans",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [
      {
        name: "scan_id",
        in: "path",
        required: true,
        type: "string"
      },
      {
        name: "format",
        in: "query",
        required: false,
        type: "string",
        default: "pdf"
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/scan/{scan_id}/risk",
    method: "GET",
    path: "/api/v1/scan/{scan_id}/risk",
    title: "Get Scan Risk",
    description: "",
    tags: [
      "compat"
    ],
    section: "scans",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [
      {
        name: "scan_id",
        in: "path",
        required: true,
        type: "string"
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "POST /api/v1/scan/apk",
    method: "POST",
    path: "/api/v1/scan/apk",
    title: "Scan Android APK (Model 02)",
    description: "BinCryptoCNN APK scan: extracts DEX, native libraries, and manifest from Android APK/AAB for crypto analysis. Max size 50MB.",
    tags: [
      "scan"
    ],
    section: "scans",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: [
      {
        name: "binary_data",
        type: "string",
        required: true
      },
      {
        name: "file_path",
        type: "string",
        required: false,
        default: "upload.apk"
      }
    ],
    bodySchema: "APKScanRequest"
  },
  {
    id: "POST /api/v1/scan/binary",
    method: "POST",
    path: "/api/v1/scan/binary",
    title: "Scan binary artifact (Model 02)",
    description: "BinCryptoCNN binary scan: base64-decoded artifact analyzed for crypto markers, families, and embedded keys. Max size 10MB.",
    tags: [
      "scan"
    ],
    section: "scans",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: [
      {
        name: "binary_data",
        type: "string",
        required: true
      },
      {
        name: "file_path",
        type: "string",
        required: false,
        default: "upload.bin"
      }
    ],
    bodySchema: "BinaryScanRequest"
  },
  {
    id: "POST /api/v1/scan/entropy",
    method: "POST",
    path: "/api/v1/scan/entropy",
    title: "Entropy analysis (Model 03)",
    description: "EntropyGuard Shannon-entropy analysis to flag high-entropy strings (hardcoded secrets/keys) vs normal code variance.",
    tags: [
      "scan"
    ],
    section: "scans",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: [
      {
        name: "code",
        type: "string",
        required: false
      },
      {
        name: "data",
        type: "string",
        required: false
      },
      {
        name: "context",
        type: "string",
        required: false
      }
    ],
    bodySchema: "EntropyRequest"
  },
  {
    id: "POST /api/v1/scan/source",
    method: "POST",
    path: "/api/v1/scan/source",
    title: "Scan source code (Model 01)",
    description: "AST-CryptoNet source scan: regex+AST crypto discovery and CWE misuse rules with line numbers. Reads from `code` or a validated `file_path`.",
    tags: [
      "scan"
    ],
    section: "scans",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: [
      {
        name: "code",
        type: "string",
        required: false
      },
      {
        name: "file_path",
        type: "string",
        required: false
      },
      {
        name: "language",
        type: "string",
        required: false,
        default: "python"
      },
      {
        name: "scan_depth",
        type: "string",
        required: false,
        default: "standard"
      }
    ],
    bodySchema: "SourceScanRequest"
  },
  {
    id: "GET /",
    method: "GET",
    path: "/",
    title: "Service information",
    description: "Gateway identity, security limits, and the full model/route inventory from the model registry.",
    tags: [],
    section: "system",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/health",
    method: "GET",
    path: "/api/v1/health",
    title: "Health",
    description: "Aggregated health: gateway + downstreams + circuit breaker states.",
    tags: [
      "health"
    ],
    section: "system",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/health/{component}",
    method: "GET",
    path: "/api/v1/health/{component}",
    title: "Health Component",
    description: "Real per-component probe (status is earned, never assumed).",
    tags: [
      "compat"
    ],
    section: "system",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [
      {
        name: "component",
        in: "path",
        required: true,
        type: "string"
      }
    ],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/models/status",
    method: "GET",
    path: "/api/v1/models/status",
    title: "Models Status",
    description: "",
    tags: [
      "models"
    ],
    section: "system",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: null,
    bodySchema: null
  },
  {
    id: "POST /api/v1/system/calibrate",
    method: "POST",
    path: "/api/v1/system/calibrate",
    title: "Calibrate Confidence",
    description: "Model 28 Confidence Calibration — Platt scaling for raw probability scores.",
    tags: [
      "system"
    ],
    section: "system",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: [
      {
        name: "raw_score",
        type: "number",
        required: true
      },
      {
        name: "model_id",
        type: "string",
        required: true
      }
    ],
    bodySchema: "CalibrateRequest"
  },
  {
    id: "POST /api/v1/system/evict",
    method: "POST",
    path: "/api/v1/system/evict",
    title: "Evict GPU model (admin)",
    description: "Purge the active model from VRAM and run garbage collection. Requires the admin API-key scope.",
    tags: [
      "pipeline"
    ],
    section: "system",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/system/info",
    method: "GET",
    path: "/api/v1/system/info",
    title: "System Info",
    description: "System information endpoint.",
    tags: [
      "system"
    ],
    section: "system",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /api/v1/system/resources",
    method: "GET",
    path: "/api/v1/system/resources",
    title: "System resource telemetry",
    description: "Real-time VRAM/RAM telemetry plus active-model lifecycle state for UI resource meters.",
    tags: [
      "pipeline"
    ],
    section: "system",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /healthz",
    method: "GET",
    path: "/healthz",
    title: "Healthz",
    description: "Liveness probe — process is alive and serving HTTP.",
    tags: [
      "health"
    ],
    section: "system",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: null,
    bodySchema: null
  },
  {
    id: "GET /readyz",
    method: "GET",
    path: "/readyz",
    title: "Readyz",
    description: "Readiness probe — gateway can serve requests.",
    tags: [
      "health"
    ],
    section: "system",
    roles: [
      "SUPER_ADMIN",
      "COMPANY_ADMIN",
      "DEVELOPER"
    ],
    params: [],
    body: null,
    bodySchema: null
  }
];

export const ENDPOINT_COUNT = ENDPOINTS.length;

export function endpointById(id: string): EndpointDef | undefined {
  return ENDPOINTS.find((e) => e.id === id);
}

export function endpointsForSection(section: string): EndpointDef[] {
  return ENDPOINTS.filter((e) => e.section === section);
}
