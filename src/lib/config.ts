import { copy } from "./productCopy";

export type AuthMode = "dev_headers" | "supabase";

/** Customer-facing security assessment framework (P2). */
export const DEFAULT_FRAMEWORK_ID = "drantiq_security_assessment_v1";

/**
 * Fail closed: dev_headers (which trusts client-supplied tenant/role headers
 * with no credential check) is only ever active during local `vite dev`, and
 * only when explicitly requested. Any unset, misconfigured, or production
 * build resolves to "supabase" (real auth) instead of the open dev bypass.
 * See knowledge-base 04-SECURITY/05_SECURITY_AUDIT_2026_12.md (CRITICAL #2).
 */
function resolveAuthMode(): AuthMode {
  return import.meta.env.DEV && import.meta.env.VITE_AUTH_MODE === "dev_headers"
    ? "dev_headers"
    : "supabase";
}

export const config = {
  apiUrl: import.meta.env.VITE_API_URL ?? "http://localhost:8090",
  authMode: resolveAuthMode(),
  supabaseUrl: import.meta.env.VITE_SUPABASE_URL ?? "",
  supabaseAnonKey: import.meta.env.VITE_SUPABASE_ANON_KEY ?? "",
  /** Internal only — customer sees copy.defaultFrameworkDisplayTitle in UI. */
  frameworkId: import.meta.env.VITE_FRAMEWORK_ID ?? DEFAULT_FRAMEWORK_ID,
  productName: copy.productName,
  defaultTenantId: import.meta.env.VITE_TENANT_ID ?? "",
  defaultDevRole: import.meta.env.VITE_DEV_ROLE ?? "tenant_admin",
};

export function isSupabaseAuth(): boolean {
  return config.authMode === "supabase";
}
