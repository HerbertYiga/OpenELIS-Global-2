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
package org.openelisglobal.patientlayout.service;

import org.openelisglobal.common.service.BaseObjectService;
import org.openelisglobal.patientlayout.valueholder.PatientLayoutConfig;

public interface PatientLayoutConfigService extends BaseObjectService<PatientLayoutConfig, String> {

    /**
     * The persisted admin-authored layout as a JSON string, or null when no admin
     * has ever saved one.
     */
    String getActiveLayoutJson();

    /**
     * Upserts the active layout. The persisted shape is one row; subsequent saves
     * overwrite rather than appending. Returns the resulting row.
     */
    PatientLayoutConfig saveLayoutJson(String layoutJson, String sysUserId);
}
