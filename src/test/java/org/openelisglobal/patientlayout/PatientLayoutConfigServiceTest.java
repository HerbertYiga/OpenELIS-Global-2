package org.openelisglobal.patientlayout;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertNull;
import static org.junit.Assert.assertThrows;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.MockitoJUnitRunner;
import org.openelisglobal.patientlayout.dao.PatientLayoutConfigDAO;
import org.openelisglobal.patientlayout.service.impl.PatientLayoutConfigServiceImpl;
import org.openelisglobal.patientlayout.valueholder.PatientLayoutConfig;
import org.springframework.test.util.ReflectionTestUtils;

@RunWith(MockitoJUnitRunner.class)
public class PatientLayoutConfigServiceTest {

    @Mock
    private PatientLayoutConfigDAO dao;

    private PatientLayoutConfigServiceImpl service;

    @Before
    public void setUp() {
        service = new PatientLayoutConfigServiceImpl();
        ReflectionTestUtils.setField(service, "baseObjectDAO", dao);
    }

    @Test
    public void getActiveLayoutJson_returnsNullWhenNoRow() {
        when(dao.getActive()).thenReturn(null);
        assertNull(service.getActiveLayoutJson());
    }

    @Test
    public void getActiveLayoutJson_returnsTheStoredJson() {
        PatientLayoutConfig row = new PatientLayoutConfig();
        row.setLayoutJson("{\"sections\":[]}");
        when(dao.getActive()).thenReturn(row);
        assertEquals("{\"sections\":[]}", service.getActiveLayoutJson());
    }

    @Test
    public void saveLayoutJson_rejectsBlankBody() {
        assertThrows(IllegalArgumentException.class, () -> service.saveLayoutJson(null, "sysUser"));
        assertThrows(IllegalArgumentException.class, () -> service.saveLayoutJson("", "sysUser"));
        assertThrows(IllegalArgumentException.class, () -> service.saveLayoutJson("   ", "sysUser"));
        verify(dao, never()).insert(org.mockito.ArgumentMatchers.any());
        verify(dao, never()).update(org.mockito.ArgumentMatchers.any());
    }

    @Test
    public void saveLayoutJson_insertsWhenNoRowExists() {
        when(dao.getActive()).thenReturn(null);
        ArgumentCaptor<PatientLayoutConfig> captor = ArgumentCaptor.forClass(PatientLayoutConfig.class);

        service.saveLayoutJson("{\"sections\":[]}", "sysUser-42");

        verify(dao).insert(captor.capture());
        verify(dao, never()).update(org.mockito.ArgumentMatchers.any());
        PatientLayoutConfig saved = captor.getValue();
        assertEquals("{\"sections\":[]}", saved.getLayoutJson());
        assertEquals("sysUser-42", saved.getLastupdatedBy());
        assertEquals(Integer.valueOf(1), saved.getSchemaVersion());
    }

    @Test
    public void saveLayoutJson_updatesWhenRowAlreadyExists() {
        PatientLayoutConfig existing = new PatientLayoutConfig();
        existing.setNumericId(7L);
        existing.setLayoutJson("{\"sections\":[\"old\"]}");
        existing.setSchemaVersion(1);
        existing.setLastupdatedBy("earlier");
        when(dao.getActive()).thenReturn(existing);

        service.saveLayoutJson("{\"sections\":[\"new\"]}", "sysUser-99");

        verify(dao).update(existing);
        verify(dao, never()).insert(org.mockito.ArgumentMatchers.any());
        assertEquals("{\"sections\":[\"new\"]}", existing.getLayoutJson());
        assertEquals("sysUser-99", existing.getLastupdatedBy());
    }
}
