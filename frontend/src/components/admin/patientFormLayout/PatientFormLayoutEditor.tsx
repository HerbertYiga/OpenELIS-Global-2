// OGC-1144 slice 3: admin editor for the Patient Create form.
//
// Scope for this slice:
//   - toggle each field on/off
//   - toggle required on/off (for the fields that honour required)
//   - reorder items within a section (up/down buttons)
//   - save the result to /rest/patient-layout (admin-only PUT)
//
// Out of scope here, pushed to slice 4: label overrides, adding brand-new
// questions, reordering sections themselves, reordering across sections,
// FHIR Questionnaire storage, admin-authored answer choices.

import React, { useContext, useEffect, useMemo, useState } from "react";
import { useIntl, FormattedMessage } from "react-intl";
import {
  Button,
  Column,
  Grid,
  Heading,
  Loading,
  Section,
  Tag,
  Toggle,
} from "@carbon/react";
import {
  AlertDialog,
  NotificationKinds,
} from "../../common/CustomNotification";
import { ConfigurationContext, NotificationContext } from "../../layout/Layout";
import { defaultPatientLayout } from "../../patient/layout/defaultLayout";
import {
  fetchPatientLayout,
  savePatientLayout,
} from "../../patient/layout/patientLayoutService";
import type {
  FieldId,
  FieldItem,
  LayoutItem,
  LayoutSection,
  PatientLayout,
  SectionId,
} from "../../patient/layout/types";
import "../../Style.css";

// Only these fields honour `required` in the current form; toggling it on
// any other field is harmless noise today, so the UI hides the control
// everywhere else to keep admins from wondering why their change has no
// effect.
const REQUIRABLE_FIELDS: ReadonlySet<FieldId> = new Set<FieldId>([
  "nationalId",
  "gender",
  "birthDate",
]);

const FIELD_DISPLAY_NAMES: Record<FieldId, string> = {
  photo: "Photo",
  subjectNumber: "Subject number",
  nationalId: "National ID",
  lastName: "Last name",
  firstName: "First name",
  aka: "Alias (AKA)",
  primaryPhone: "Primary phone",
  email: "Email",
  gender: "Gender",
  birthDate: "Date of birth",
  ageYears: "Age (years)",
  ageMonths: "Age (months)",
  ageDays: "Age (days)",
  ecLastName: "Emergency contact last name",
  ecFirstName: "Emergency contact first name",
  ecEmail: "Emergency contact email",
  ecPhone: "Emergency contact phone",
  addrCity: "City",
  addrStreet: "Street address",
  addrCamp: "Camp",
  healthRegion: "Health region",
  healthDistrict: "Health district",
  addressSearch: "Address search",
  addressHierarchy: "Address hierarchy",
  gpsLatitude: "GPS latitude",
  gpsLongitude: "GPS longitude",
  education: "Education",
  maritalStatus: "Marital status",
  nationality: "Nationality",
  otherNationality: "Other nationality",
  occupation: "Occupation",
  targetDiseaseProgramme: "Target disease programme",
  customNotes: "Notes",
  identificationDocuments: "Identification documents",
};

const SECTION_TITLES: Record<SectionId, string> = {
  identity: "Identity",
  emergencyContact: "Emergency contact",
  additionalInfo: "Additional information",
  identificationDocuments: "Identification documents",
};

function PatientFormLayoutEditor() {
  const intl = useIntl();
  // Layout.jsx is untyped so these contexts widen to unknown; cast locally
  // to the shape this editor relies on. Matches how slice 1 narrows
  // PatientFormContext on the parent side.
  const { configurationProperties } = useContext(ConfigurationContext) as {
    configurationProperties: Record<string, string | undefined>;
  };
  const { notificationVisible, addNotification } = useContext(
    NotificationContext,
  ) as {
    notificationVisible: boolean;
    addNotification: (n: {
      kind: string;
      title: string;
      message: string;
    }) => void;
  };

  const [layout, setLayout] = useState<PatientLayout | null>(null);
  const [initialLayout, setInitialLayout] = useState<PatientLayout | null>(
    null,
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchPatientLayout().then((result) => {
      if (cancelled) return;
      const starting =
        result.status === "loaded"
          ? result.layout
          : defaultPatientLayout(configurationProperties);
      setLayout(starting);
      setInitialLayout(starting);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
    // configurationProperties is a stable context value from the app layout;
    // if it ever becomes unstable we want the editor to still key its initial
    // load on first mount, so this effect runs exactly once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const dirty = useMemo(() => {
    if (!layout || !initialLayout) return false;
    return JSON.stringify(layout) !== JSON.stringify(initialLayout);
  }, [layout, initialLayout]);

  const updateSection = (
    sectionId: SectionId,
    mutate: (section: LayoutSection) => LayoutSection,
  ) => {
    setLayout((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        sections: prev.sections.map((s) =>
          s.id === sectionId ? mutate(s) : s,
        ),
      };
    });
  };

  const toggleFieldVisibility = (sectionId: SectionId, itemIndex: number) =>
    updateSection(sectionId, (section) => ({
      ...section,
      items: section.items.map((item, i) =>
        i === itemIndex && item.kind === "field"
          ? { ...item, visible: !item.visible }
          : item,
      ),
    }));

  const toggleFieldRequired = (sectionId: SectionId, itemIndex: number) =>
    updateSection(sectionId, (section) => ({
      ...section,
      items: section.items.map((item, i) =>
        i === itemIndex && item.kind === "field"
          ? { ...item, required: !item.required }
          : item,
      ),
    }));

  const moveItem = (
    sectionId: SectionId,
    itemIndex: number,
    direction: -1 | 1,
  ) =>
    updateSection(sectionId, (section) => {
      const target = itemIndex + direction;
      if (target < 0 || target >= section.items.length) return section;
      const next = section.items.slice();
      [next[itemIndex], next[target]] = [next[target], next[itemIndex]];
      return { ...section, items: next };
    });

  const resetChanges = () => {
    if (initialLayout) setLayout(initialLayout);
  };

  const onSave = async () => {
    if (!layout || saving) return;
    setSaving(true);
    const result = await savePatientLayout(layout);
    setSaving(false);
    if (result.ok) {
      setInitialLayout(layout);
      addNotification({
        kind: NotificationKinds.success,
        title: intl.formatMessage({ id: "notification.title" }),
        message: intl.formatMessage({
          id: "admin.patientFormLayout.saveSuccess",
          defaultMessage: "Patient form layout saved.",
        }),
      });
    } else {
      addNotification({
        kind: NotificationKinds.error,
        title: intl.formatMessage({ id: "notification.title" }),
        message: intl.formatMessage(
          {
            id: "admin.patientFormLayout.saveError",
            defaultMessage:
              "Could not save the patient form layout (status {status}).",
          },
          { status: result.status },
        ),
      });
    }
  };

  if (loading || !layout) {
    return <Loading description="Loading patient form layout" withOverlay />;
  }

  return (
    <>
      {notificationVisible && <AlertDialog />}
      <Section>
        <Grid fullWidth className="orderLegendBody">
          <Column lg={16} md={8} sm={4}>
            <Heading>
              <FormattedMessage
                id="admin.patientFormLayout.title"
                defaultMessage="Patient Form Layout"
              />
            </Heading>
            <p className="helperText">
              <FormattedMessage
                id="admin.patientFormLayout.description"
                defaultMessage="Decide which questions reception sees on the Create Patient page, which are required, and in what order. Saved changes take effect immediately on the next page load."
              />
            </p>
          </Column>

          <Column lg={16} md={8} sm={4}>
            <Button
              kind="primary"
              disabled={!dirty || saving}
              onClick={onSave}
              style={{ marginRight: "0.5rem" }}
            >
              <FormattedMessage
                id="admin.patientFormLayout.save"
                defaultMessage="Save layout"
              />
            </Button>
            <Button kind="secondary" disabled={!dirty} onClick={resetChanges}>
              <FormattedMessage
                id="caseView.action.discard"
                defaultMessage="Discard changes"
              />
            </Button>
          </Column>

          <Column lg={10} md={8} sm={4}>
            <h3 className="formGroupHeader">
              <FormattedMessage
                id="admin.patientFormLayout.editor"
                defaultMessage="Editor"
              />
            </h3>
            {layout.sections.map((section) => (
              <SectionEditor
                key={section.id}
                section={section}
                onToggleVisible={(idx) =>
                  toggleFieldVisibility(section.id, idx)
                }
                onToggleRequired={(idx) => toggleFieldRequired(section.id, idx)}
                onMoveUp={(idx) => moveItem(section.id, idx, -1)}
                onMoveDown={(idx) => moveItem(section.id, idx, 1)}
              />
            ))}
          </Column>

          <Column lg={6} md={8} sm={4}>
            <h3 className="formGroupHeader">
              <FormattedMessage
                id="admin.patientFormLayout.preview"
                defaultMessage="Preview"
              />
            </h3>
            <LayoutPreview layout={layout} />
          </Column>
        </Grid>
      </Section>
    </>
  );
}

function SectionEditor({
  section,
  onToggleVisible,
  onToggleRequired,
  onMoveUp,
  onMoveDown,
}: {
  section: LayoutSection;
  onToggleVisible: (itemIndex: number) => void;
  onToggleRequired: (itemIndex: number) => void;
  onMoveUp: (itemIndex: number) => void;
  onMoveDown: (itemIndex: number) => void;
}) {
  return (
    <div
      style={{
        border: "1px solid #dde1e6",
        borderRadius: "4px",
        padding: "0.75rem 1rem",
        marginBottom: "1rem",
      }}
    >
      <h4 style={{ margin: "0 0 0.5rem 0" }}>{SECTION_TITLES[section.id]}</h4>
      {section.items.map((item, idx) => (
        <ItemRow
          key={rowKey(item, idx)}
          item={item}
          index={idx}
          lastIndex={section.items.length - 1}
          onToggleVisible={() => onToggleVisible(idx)}
          onToggleRequired={() => onToggleRequired(idx)}
          onMoveUp={() => onMoveUp(idx)}
          onMoveDown={() => onMoveDown(idx)}
        />
      ))}
    </div>
  );
}

function rowKey(item: LayoutItem, idx: number): string {
  return item.kind === "rowBreak" ? `br-${idx}` : `${item.id}-${idx}`;
}

function ItemRow({
  item,
  index,
  lastIndex,
  onToggleVisible,
  onToggleRequired,
  onMoveUp,
  onMoveDown,
}: {
  item: LayoutItem;
  index: number;
  lastIndex: number;
  onToggleVisible: () => void;
  onToggleRequired: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
}) {
  if (item.kind === "rowBreak") {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "0.5rem",
          padding: "0.25rem 0",
          color: "#697077",
          fontStyle: "italic",
        }}
      >
        <span style={{ flex: 1 }}>— row break —</span>
        <ReorderButtons
          index={index}
          lastIndex={lastIndex}
          onMoveUp={onMoveUp}
          onMoveDown={onMoveDown}
        />
      </div>
    );
  }
  const field = item;
  const requirable = REQUIRABLE_FIELDS.has(field.id);
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "1fr auto auto auto",
        alignItems: "center",
        columnGap: "0.75rem",
        padding: "0.25rem 0",
        borderTop: "1px solid #f4f4f4",
      }}
    >
      <div>
        <strong>{FIELD_DISPLAY_NAMES[field.id] ?? field.id}</strong>
        <div style={{ fontSize: "0.75rem", color: "#697077" }}>{field.id}</div>
      </div>
      <Toggle
        id={`visible-${field.id}-${index}`}
        size="sm"
        labelA="Hidden"
        labelB="Shown"
        toggled={field.visible}
        onToggle={onToggleVisible}
        hideLabel
      />
      {requirable ? (
        <Toggle
          id={`required-${field.id}-${index}`}
          size="sm"
          labelA="Optional"
          labelB="Required"
          toggled={field.required}
          onToggle={onToggleRequired}
          hideLabel
        />
      ) : (
        <span />
      )}
      <ReorderButtons
        index={index}
        lastIndex={lastIndex}
        onMoveUp={onMoveUp}
        onMoveDown={onMoveDown}
      />
    </div>
  );
}

function ReorderButtons({
  index,
  lastIndex,
  onMoveUp,
  onMoveDown,
}: {
  index: number;
  lastIndex: number;
  onMoveUp: () => void;
  onMoveDown: () => void;
}) {
  return (
    <div style={{ display: "flex", gap: "0.25rem" }}>
      <Button
        kind="ghost"
        size="sm"
        disabled={index === 0}
        onClick={onMoveUp}
        aria-label="Move up"
      >
        ↑
      </Button>
      <Button
        kind="ghost"
        size="sm"
        disabled={index === lastIndex}
        onClick={onMoveDown}
        aria-label="Move down"
      >
        ↓
      </Button>
    </div>
  );
}

// A minimal non-interactive rendering of what reception will see. Shows each
// visible item with its display name, a "required" tag when applicable, and
// section headings. Hidden items are dimmed so an admin can see at a glance
// what they've turned off.
function LayoutPreview({ layout }: { layout: PatientLayout }) {
  return (
    <div
      style={{
        border: "1px solid #dde1e6",
        borderRadius: "4px",
        padding: "0.75rem 1rem",
        background: "#f4f4f4",
      }}
    >
      {layout.sections.map((section) => (
        <div key={section.id} style={{ marginBottom: "0.75rem" }}>
          <h4 style={{ margin: "0 0 0.25rem 0" }}>
            {SECTION_TITLES[section.id]}
          </h4>
          <ul
            style={{
              listStyle: "none",
              paddingLeft: 0,
              margin: 0,
              fontSize: "0.875rem",
            }}
          >
            {section.items
              .filter((item): item is FieldItem => item.kind === "field")
              .map((field) => (
                <li
                  key={field.id}
                  style={{
                    padding: "0.125rem 0",
                    color: field.visible ? undefined : "#a8a8a8",
                    textDecoration: field.visible ? undefined : "line-through",
                  }}
                >
                  {FIELD_DISPLAY_NAMES[field.id] ?? field.id}
                  {field.visible && field.required && (
                    <Tag type="red" size="sm" style={{ marginLeft: "0.5rem" }}>
                      Required
                    </Tag>
                  )}
                </li>
              ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

export default PatientFormLayoutEditor;
