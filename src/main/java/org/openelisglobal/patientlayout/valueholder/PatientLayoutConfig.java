/**
 * The contents of this file are subject to the Mozilla Public License Version 1.1 (the "License");
 * you may not use this file except in compliance with the License. You may obtain a copy of the
 * License at http://www.mozilla.org/MPL/
 *
 * <p>Software distributed under the License is distributed on an "AS IS" basis, WITHOUT WARRANTY OF
 * ANY KIND, either express or implied. See the License for the specific language governing rights
 * and limitations under the License.
 *
 * <p>The Original Code is OpenELIS code.
 *
 * <p>Copyright (C) CIRG, University of Washington, Seattle WA. All Rights Reserved.
 */
package org.openelisglobal.patientlayout.valueholder;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.SequenceGenerator;
import jakarta.persistence.Table;
import java.sql.Timestamp;
import java.util.Objects;
import org.openelisglobal.common.valueholder.BaseObject;

/**
 * OGC-1144 slice 2. One row holds the active admin-authored patient form
 * layout. Absence means "render the default layout built from
 * ConfigurationProperties". The JSON payload is opaque to the backend; the
 * contract is the frontend's PatientLayout TypeScript schema.
 */
@Entity
@Table(name = "patient_layout_config")
public class PatientLayoutConfig extends BaseObject<String> {

    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "patient_layout_config_seq")
    @SequenceGenerator(name = "patient_layout_config_seq", sequenceName = "patient_layout_config_seq", allocationSize = 1)
    @Column(name = "id", nullable = false)
    private Long numericId;

    @Column(name = "layout_json", nullable = false, columnDefinition = "TEXT")
    private String layoutJson;

    @Column(name = "schema_version", nullable = false)
    private Integer schemaVersion;

    @Column(name = "lastupdated", nullable = false)
    private Timestamp lastupdated;

    @Column(name = "lastupdated_by", length = 50)
    private String lastupdatedBy;

    @Override
    public String getId() {
        return numericId == null ? null : String.valueOf(numericId);
    }

    @Override
    public void setId(String id) {
        this.numericId = id == null || id.isBlank() ? null : Long.valueOf(id);
    }

    public Long getNumericId() {
        return numericId;
    }

    public void setNumericId(Long numericId) {
        this.numericId = numericId;
    }

    public String getLayoutJson() {
        return layoutJson;
    }

    public void setLayoutJson(String layoutJson) {
        this.layoutJson = layoutJson;
    }

    public Integer getSchemaVersion() {
        return schemaVersion;
    }

    public void setSchemaVersion(Integer schemaVersion) {
        this.schemaVersion = schemaVersion;
    }

    public Timestamp getLastupdated() {
        return lastupdated;
    }

    public void setLastupdated(Timestamp lastupdated) {
        this.lastupdated = lastupdated;
    }

    public String getLastupdatedBy() {
        return lastupdatedBy;
    }

    public void setLastupdatedBy(String lastupdatedBy) {
        this.lastupdatedBy = lastupdatedBy;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) {
            return true;
        }
        if (o == null || getClass() != o.getClass()) {
            return false;
        }
        PatientLayoutConfig that = (PatientLayoutConfig) o;
        return Objects.equals(numericId, that.numericId);
    }

    @Override
    public int hashCode() {
        return Objects.hash(numericId);
    }

    @Override
    protected String getDefaultLocalizedName() {
        return "Patient Form Layout";
    }
}
