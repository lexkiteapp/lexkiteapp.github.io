package com.lexkite.app

import com.lexkite.app.core.update.UpdatePolicy
import org.junit.Test
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue

/** C14: the soft update card shows only for builds older than `min_supported_app` (same cases as the Swift UpdatePolicyTests). */
class UpdatePolicyTest {
    @Test fun needed() {
        assertTrue(UpdatePolicy.needed("1.9.9", "2.0.0"))
        assertTrue(UpdatePolicy.needed("2.0", "2.0.1"))
        assertFalse(UpdatePolicy.needed("2.0.0", "2.0.0"))
        assertFalse(UpdatePolicy.needed("2.1.0", "2.0.9"))
        assertFalse(UpdatePolicy.needed("10.0.0", "9.9.9"))
        assertFalse(UpdatePolicy.needed("2.0.0", ""))
        assertFalse(UpdatePolicy.needed("2.0.0-beta", "2.0.0"))
    }
}
