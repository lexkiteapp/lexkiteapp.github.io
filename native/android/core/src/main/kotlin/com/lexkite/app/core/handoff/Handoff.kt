package com.lexkite.app.core.handoff

import com.lexkite.app.core.sync.B64
import com.lexkite.app.core.sync.Js
import com.lexkite.app.core.sync.SyncCodec
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonNull
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import java.security.SecureRandom
import javax.crypto.Cipher
import javax.crypto.spec.GCMParameterSpec
import javax.crypto.spec.SecretKeySpec

enum class HandoffError(val id: String) { EXPIRED("expired"), DECODE("decode") }

sealed interface HandoffResult {
    /** [cards] is the merged deck to save; afterwards the route becomes `handoff/done` (the key leaves the screen) and a sync is scheduled. */
    class Ok(val added: Int, val updated: Int, val cards: JsonObject) : HandoffResult
    /** Nothing is saved. */
    class Failed(val error: HandoffError) : HandoffResult
}

/** What the one-time server answered to `{op: "get", code}`. */
class HandoffReply(val status: Int, val blob: String? = null)

/**
 * #/handoff – move the cards to another device with a QR code, no sign-in. Port of web/js/handoff.js (send, receive); must agree with vectors/handoff.json
 * (HandoffVectorsTest): every web blob decodes and merges to the same deck, and what this side packs is read back by the web.
 * Link = [LINK_PREFIX] + CODE + "." + base64url(raw 256-bit AES key, no padding) – the key never reaches the server.
 * Server blob = base64 of [12-byte IV | AES-256-GCM ciphertext | 16-byte tag] over gzip(UTF-8 JSON `{"v":1,"cards":{word: card}}`).
 */
object Handoff {
    const val LINK_PREFIX = "https://lexkite.com/app/#/handoff/"
    const val API = "https://lexkite.com/api/handoff"
    const val DONE = "done"
    const val IV_BYTES = 12
    const val TAG_BYTES = 16
    const val KEY_BYTES = 32
    /** The server keeps a blob this long and deletes it on the first read. */
    const val TTL_MS = 600_000L
    /** Largest blob (base64 characters) the server accepts. */
    const val MAX_BLOB = 1_500_000
    const val ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"
    const val CODE_RE = "^[A-Z2-9]{10}$"

    fun b64url(b: ByteArray): String = B64.encode(b).replace('+', '-').replace('/', '_').trimEnd('=')
    fun unb64url(s: String): ByteArray = B64.decode(s.replace('-', '+').replace('_', '/') + "=".repeat((4 - s.length % 4) % 4))

    /** The server's code for 10 random bytes (functions/api/handoff.js newCode). */
    fun code(bytes: List<Int>): String = bytes.joinToString("") { ALPHABET[it % ALPHABET.length].toString() }

    fun newKey(): ByteArray = ByteArray(KEY_BYTES).also { SecureRandom().nextBytes(it) }
    fun newIv(): ByteArray = ByteArray(IV_BYTES).also { SecureRandom().nextBytes(it) }
    fun link(code: String, key: ByteArray): String = "$LINK_PREFIX$code.${b64url(key)}"

    private fun cipher(mode: Int, key: ByteArray, iv: ByteArray): Cipher {
        require(key.size == KEY_BYTES) { "key" }
        return Cipher.getInstance("AES/GCM/NoPadding").also { it.init(mode, SecretKeySpec(key, "AES"), GCMParameterSpec(TAG_BYTES * 8, iv)) }
    }

    // ---------------------------------------------------------------- send
    /** The exact JSON that is compressed and encrypted (card order of the store). */
    fun plain(cards: JsonObject): String = Js.stringify(JsonObject(linkedMapOf("v" to JsonPrimitive(1), "cards" to cards)))

    /** The blob to upload with `{op: "put", blob}`; null when there are no cards (nothing is uploaded). */
    fun pack(cards: JsonObject, key: ByteArray, iv: ByteArray): String? {
        if (cards.isEmpty()) return null
        return B64.encode(iv + cipher(Cipher.ENCRYPT_MODE, key, iv).doFinal(SyncCodec.gzip(plain(cards))))
    }

    // ---------------------------------------------------------------- receive
    /** Decrypt + gunzip + parse; throws on a wrong key, tampered data, bad gzip or bad JSON. */
    fun open(blob: String, keyB64url: String): JsonElement {
        val b = B64.decode(blob)
        require(b.size >= IV_BYTES + TAG_BYTES) { "short" }
        val packed = cipher(Cipher.DECRYPT_MODE, unb64url(keyB64url), b.copyOfRange(0, IV_BYTES)).doFinal(b, IV_BYTES, b.size - IV_BYTES)
        return Json.parseToJsonElement(SyncCodec.gunzip(packed))
    }

    /** Last time a card was touched: max(srs.last, added, mod, 0). */
    fun activity(c: JsonElement?): Double {
        fun n(e: JsonElement?): Double = if (Js.truthy(e)) Js.num(e) else 0.0
        return Math.max(Math.max(n(Js.prop(Js.prop(c, "srs"), "last")), n(Js.prop(c, "added"))), n(Js.prop(c, "mod")))
    }

    /** Merge, never overwrite blindly: an unknown word is added; a known word is replaced only when the incoming card is more recent. */
    fun merge(mine: JsonObject, data: JsonElement): HandoffResult.Ok {
        require(data !is JsonNull) { "null" }
        val out = Js.spread(mine); var added = 0; var updated = 0
        for ((w, c) in Js.entries(Js.prop(data, "cards"))) {
            if (!Js.truthy(out[w])) { out[w] = c; added++ } else if (activity(c) > activity(out[w])) { out[w] = c; updated++ }
        }
        return HandoffResult.Ok(added, updated, JsonObject(out))
    }

    /** [arg] = `CODE.KEY` from the link (or a typed code); [get] asks the server for the blob of a code. */
    fun receive(arg: String, mine: JsonObject, get: (code: String) -> HandoffReply): HandoffResult {
        val parts = arg.split('.')
        return try {
            val r = get(parts[0])
            if (r.status !in 200..299) return HandoffResult.Failed(if (r.status == 404) HandoffError.EXPIRED else HandoffError.DECODE)
            merge(mine, open(r.blob ?: error("blob"), parts.getOrNull(1) ?: ""))
        } catch (e: Exception) { HandoffResult.Failed(HandoffError.DECODE) }
    }
}
