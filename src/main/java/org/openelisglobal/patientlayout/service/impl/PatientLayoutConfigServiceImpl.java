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
package org.openelisglobal.patientlayout.service.impl;

import java.sql.Timestamp;
import java.time.Instant;
import org.openelisglobal.common.service.AuditableBaseObjectServiceImpl;
import org.openelisglobal.patientlayout.dao.PatientLayoutConfigDAO;
import org.openelisglobal.patientlayout.service.PatientLayoutConfigService;
import org.openelisglobal.patientlayout.valueholder.PatientLayoutConfig;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PatientLayoutConfigServiceImpl extends AuditableBaseObjectServiceImpl<PatientLayoutConfig, String>
        implements PatientLayoutConfigService {

    static final int CURRENT_SCHEMA_VERSION = 1;

    @Autowired
    protected PatientLayoutConfigDAO baseObjectDAO;

    public PatientLayoutConfigServiceImpl() {
        super(PatientLayoutConfig.class);
    }

    @Override
    protected PatientLayoutConfigDAO getBaseObjectDAO() {
        return baseObjectDAO;
    }

    @Override
    @Transactional(readOnly = true)
    public String getActiveLayoutJson() {
        PatientLayoutConfig row = baseObjectDAO.getActive();
        return row == null ? null : row.getLayoutJson();
    }

    @Override
    @Transactional
    public PatientLayoutConfig saveLayoutJson(String layoutJson, String sysUserId) {
        if (layoutJson == null || layoutJson.isBlank()) {
            throw new IllegalArgumentException("layoutJson must not be blank");
        }
        PatientLayoutConfig row = baseObjectDAO.getActive();
        if (row == null) {
            row = new PatientLayoutConfig();
        }
        row.setLayoutJson(layoutJson);
        row.setSchemaVersion(CURRENT_SCHEMA_VERSION);
        row.setLastupdated(Timestamp.from(Instant.now()));
        row.setLastupdatedBy(sysUserId);
        if (row.getId() == null) {
            baseObjectDAO.insert(row);
        } else {
            baseObjectDAO.update(row);
        }
        return row;
    }
}
