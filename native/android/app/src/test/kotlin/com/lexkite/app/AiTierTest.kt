package com.lexkite.app

import com.lexkite.app.core.ai.AiTier
import com.lexkite.app.core.ai.AiTierUsed
import com.lexkite.app.core.ai.OnDeviceModel
import kotlinx.coroutines.test.runTest
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

/** C12 tier routing: on-device first, cloud on every failure mode. */
class AiTierTest {
    private class Fake(val avail: Boolean = true, val text: String? = null, val boom: Boolean = false) : OnDeviceModel {
        var calls = 0
        override suspend fun available() = avail
        override suspend fun generate(sys: String, prompt: String): String? { calls++; if (boom) error("aicore"); return text }
    }
    private suspend fun run(m: OnDeviceModel?, prompt: String = "hi"): Pair<String, AiTierUsed> {
        var u: AiTierUsed? = null
        val r = AiTier.route(m, "sys", prompt, { "nano:" + it["a"] }, { "cloud" }, { u = it })
        return r to u!!
    }

    @Test fun extractJson() {
        assertEquals("1", AiTier.extractJson("```json\n{\"a\":1}\n```")!!["a"].toString())
        assertEquals("2", AiTier.extractJson("Sure! {\"a\":2} done")!!["a"].toString())
        assertNull(AiTier.extractJson("no json")); assertNull(AiTier.extractJson("{broken")); assertNull(AiTier.extractJson(null)); assertNull(AiTier.extractJson("[1]"))
    }

    @Test fun onDeviceWins() = runTest { assertEquals("nano:3" to AiTierUsed.ON_DEVICE, run(Fake(text = "{\"a\":3}"))) }

    @Test fun fallsBackToCloud() = runTest {
        for (m in listOf<OnDeviceModel?>(null, Fake(avail = false), Fake(text = null), Fake(text = "plain words"), Fake(boom = true)))
            assertEquals("cloud" to AiTierUsed.CLOUD, run(m))
    }

    @Test fun bigPromptSkipsNano() = runTest {
        val f = Fake(text = "{\"a\":1}")
        assertEquals("cloud" to AiTierUsed.CLOUD, run(f, "x".repeat(AiTier.MAX_CHARS)))
        assertEquals(0, f.calls)
    }
}
