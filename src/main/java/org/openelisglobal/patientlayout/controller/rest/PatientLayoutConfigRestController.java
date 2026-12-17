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
package org.openelisglobal.patientlayout.controller.rest;

import jakarta.servlet.http.HttpServletRequest;
import org.openelisglobal.common.rest.BaseRestController;
import org.openelisglobal.patientlayout.service.PatientLayoutConfigService;
import org.openelisglobal.patientlayout.valueholder.PatientLayoutConfig;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * OGC-1144 slice 2: load and persist the admin-authored patient form layout.
 * GET is open to any authenticated user because every patient-registration
 * screen needs it to render; PUT is admin-only because it changes the live form
 * for every reception clerk.
 *
 * <p>
 * The payload is the opaque PatientLayout JSON. The backend doesn't validate
 * its shape beyond "is non-blank text"; the frontend's TypeScript schema is the
 * contract, and an invalid payload will fall back to the default layout
 * client-side.
 */
@RestController
@RequestMapping("/rest/patient-layout")
public class PatientLayoutConfigRestController extends BaseRestController {

    @Autowired
    private PatientLayoutConfigService patientLayoutConfigService;

    /**
     * Returns the active layout JSON. Answers 204 when no admin has saved one yet,
     * so the frontend can distinguish "use the default layout" from "there was a
     * transport error."
     */
    @GetMapping(produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<String> getActiveLayout() {
        String json = patientLayoutConfigService.getActiveLayoutJson();
        if (json == null) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.ok(json);
    }

    @PutMapping(consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> saveLayout(HttpServletRequest request, @RequestBody String body) {
        if (body == null || body.isBlank()) {
            return ResponseEntity.badRequest().build();
        }
        PatientLayoutConfig saved = patientLayoutConfigService.saveLayoutJson(body, getSysUserId(request));
        return ResponseEntity.status(HttpStatus.OK).body(saved.getLayoutJson());
    }
}
