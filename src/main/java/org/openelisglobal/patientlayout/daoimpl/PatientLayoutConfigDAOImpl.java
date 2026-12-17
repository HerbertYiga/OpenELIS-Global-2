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
package org.openelisglobal.patientlayout.daoimpl;

import org.hibernate.Session;
import org.hibernate.query.Query;
import org.openelisglobal.common.daoimpl.BaseDAOImpl;
import org.openelisglobal.common.exception.LIMSRuntimeException;
import org.openelisglobal.common.log.LogEvent;
import org.openelisglobal.patientlayout.dao.PatientLayoutConfigDAO;
import org.openelisglobal.patientlayout.valueholder.PatientLayoutConfig;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@Transactional
public class PatientLayoutConfigDAOImpl extends BaseDAOImpl<PatientLayoutConfig, String>
        implements PatientLayoutConfigDAO {

    public PatientLayoutConfigDAOImpl() {
        super(PatientLayoutConfig.class);
    }

    @Override
    public PatientLayoutConfig getActive() {
        try {
            String hql = "FROM PatientLayoutConfig c ORDER BY c.lastupdated DESC, c.numericId DESC";
            Query<PatientLayoutConfig> query = entityManager.unwrap(Session.class).createQuery(hql,
                    PatientLayoutConfig.class);
            query.setMaxResults(1);
            return query.uniqueResult();
        } catch (RuntimeException e) {
            LogEvent.logError(e);
            throw new LIMSRuntimeException("Error in PatientLayoutConfigDAOImpl getActive()", e);
        }
    }
}
