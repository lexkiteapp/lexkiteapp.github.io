package com.lexkite.app.core.ai

import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonObject

/** C12 on-device text model (Gemini Nano via AICore on Android). Platform code implements it; the routing below is pure and unit-tested. */
interface OnDeviceModel {
    suspend fun available(): Boolean
    /** Raw text of the model, or null when it could not answer (never throws to the caller). */
    suspend fun generate(sys: String, prompt: String): String?
}

enum class AiTierUsed { ON_DEVICE, CLOUD }

/**
 * Tiered AI: try the on-device model first (free, private, offline) and fall back to the `/api/ai` proxy whenever it is missing,
 * busy, too small for the prompt, or does not return the JSON object the caller needs. The cloud result (incl. quota) is returned as is.
 */
object AiTier {
    /** Nano has a small context window: bigger prompts go straight to the cloud tier. */
    const val MAX_CHARS = 3000

    /** First JSON object in [text] (the model may wrap it in ``` fences or add a sentence); null when there is none. */
    fun extractJson(text: String?): JsonObject? {
        if (text.isNullOrBlank()) return null
        val a = text.indexOf('{'); val b = text.lastIndexOf('}')
        if (a < 0 || b <= a) return null
        return runCatching { Json.parseToJsonElement(text.substring(a, b + 1)) as? JsonObject }.getOrNull()
    }

    suspend fun <R> route(model: OnDeviceModel?, sys: String, prompt: String, ok: (JsonObject) -> R, cloud: suspend () -> R, used: (AiTierUsed) -> Unit = {}): R {
        if (model != null && sys.length + prompt.length <= MAX_CHARS) {
            val out = runCatching { if (model.available()) extractJson(model.generate(sys, prompt)) else null }.getOrNull()
            if (out != null) { used(AiTierUsed.ON_DEVICE); return ok(out) }
        }
        used(AiTierUsed.CLOUD)
        return cloud()
    }
}
