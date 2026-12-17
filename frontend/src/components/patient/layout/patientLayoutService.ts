// OGC-1144 slice 2: load the persisted admin-authored PatientLayout from the
// backend, or signal "nothing stored, use the default" so the caller can fall
// back to defaultPatientLayout().
//
// The persisted layout is produced by the admin editor (slice 3). Until an
// admin saves one, the backend returns 204 and we render from
// ConfigurationProperties exactly like slice 1 did.

import { getFromOpenElisServer } from "../../utils/Utils";
import type { PatientLayout } from "./types";

const ENDPOINT = "/rest/patient-layout";

export type FetchPatientLayoutResult =
  | { status: "loaded"; layout: PatientLayout }
  | { status: "empty" }
  | { status: "error" };

/**
 * Promises the current persisted layout. Resolves "empty" when the backend
 * returns 204 (nothing saved yet) or when the parsed body isn't a
 * well-formed PatientLayout — in both cases the caller should fall back to
 * defaultPatientLayout(configurationProperties). Resolves "error" on
 * transport failure so callers can surface a notification instead of
 * silently falling back.
 */
export function fetchPatientLayout(): Promise<FetchPatientLayoutResult> {
  return new Promise((resolve) => {
    try {
      getFromOpenElisServer(ENDPOINT, (payload: unknown) => {
        if (payload == null || payload === "" || payload === undefined) {
          resolve({ status: "empty" });
          return;
        }
        const parsed = coerceToLayout(payload);
        if (parsed) {
          resolve({ status: "loaded", layout: parsed });
        } else {
          resolve({ status: "empty" });
        }
      });
    } catch {
      resolve({ status: "error" });
    }
  });
}

function coerceToLayout(payload: unknown): PatientLayout | null {
  // getFromOpenElisServer auto-parses JSON responses. An admin saves the
  // layout as a JSON string on the backend; depending on content-type
  // handling the callback may receive either a parsed object or the raw
  // string, so support both.
  let value: unknown = payload;
  if (typeof value === "string") {
    try {
      value = JSON.parse(value);
    } catch {
      return null;
    }
  }
  if (
    value &&
    typeof value === "object" &&
    Array.isArray((value as { sections?: unknown }).sections)
  ) {
    return value as PatientLayout;
  }
  return null;
}
