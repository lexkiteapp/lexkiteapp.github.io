package com.lexkite.app.platform

import com.google.mlkit.genai.common.FeatureStatus
import com.google.mlkit.genai.prompt.Generation
import com.lexkite.app.core.ai.OnDeviceModel

/** C12: Gemini Nano through AICore (ML Kit GenAI Prompt API). Present only on supported devices (Pixel 9+/recent flagships, Android 12+); everywhere else [available] is false and the app uses /api/ai. */
class GeminiNano : OnDeviceModel {
    private val client by lazy { Generation.getClient() }
    override suspend fun available(): Boolean = android.os.Build.VERSION.SDK_INT >= 31 && runCatching { client.checkStatus() == FeatureStatus.AVAILABLE }.getOrDefault(false)
    override suspend fun generate(sys: String, prompt: String): String? =
        runCatching { client.generateContent("$sys\n\n$prompt").candidates.firstOrNull()?.text }.getOrNull()
}
