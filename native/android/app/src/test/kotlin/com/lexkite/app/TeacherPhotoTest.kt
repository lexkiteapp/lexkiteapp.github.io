package com.lexkite.app

import com.lexkite.app.core.generated.TeacherPhoto
import com.lexkite.app.core.rig.TeacherPhotoFade
import com.lexkite.app.core.rig.TeacherPhotoFit
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/** Photo teachers Emma / James: names + kill switch, pose map, placement and the base cross-fade (same cases as iOS ParityC05Tests.testPhotoTeachers). */
class TeacherPhotoTest {
    @After fun reset() { TeacherPhoto.enabled = true }

    @Test fun namesAndKillSwitch() {
        assertTrue(TeacherPhoto.enabled)
        assertEquals(listOf("Emma", "James", "Leo"), listOf("ama", "carlos", "leo").map(TeacherPhoto::name))
        TeacherPhoto.enabled = false
        assertEquals(listOf("Ama", "Carlos"), listOf("ama", "carlos").map(TeacherPhoto::name))
    }

    @Test fun poses() {
        assertEquals("teach/photo/james/warm.webp", TeacherPhoto.file("carlos", TeacherPhoto.expression("carlos", "cheer")))
        assertEquals("neutral", TeacherPhoto.expression("ama", "no-such-pose"))
        assertEquals(listOf("speak", "attentive", "neutral"), listOf(TeacherPhoto.base(true, "listen"), TeacherPhoto.base(false, "listen"), TeacherPhoto.base(false, "happy")))
    }

    @Test fun fit() {
        for (who in listOf("ama", "carlos")) {
            val p = TeacherPhoto.person(who)
            val full = TeacherPhotoFit(p, 220.0, 190.0, small = false)
            assertEquals(190.0, full.clipH, 1e-9); assertEquals(190.0 * p.width / p.height, full.clipW, 1e-9); assertEquals(full.clipX, full.imageX, 1e-9)
            val face = TeacherPhotoFit(p, 56.0, 68.0, small = true)
            assertEquals(56.0, face.clipW, 1e-9); assertEquals(68.0, face.clipH, 1e-9)
            assertTrue(face.imageX < 0 && face.imageX + face.imageW > 56 && face.imageY == 0.0 && face.imageH > 68)
        }
    }

    @Test fun baseFade() {
        val f = TeacherPhotoFade()
        assertEquals(1.0, f.update("neutral", 0.0, 0.2, false), 0.0)
        assertEquals(0.0, f.update("speak", 1.0, 0.2, false), 0.0); assertEquals("neutral", f.previous)
        assertEquals(0.5, f.update("speak", 1.1, 0.2, false), 1e-9)
        assertEquals(1.0, f.update("speak", 1.3, 0.2, false), 0.0); assertNull(f.previous)
        assertEquals(1.0, f.update("neutral", 2.0, 0.2, true), 0.0); assertNull(f.previous)
    }
}
