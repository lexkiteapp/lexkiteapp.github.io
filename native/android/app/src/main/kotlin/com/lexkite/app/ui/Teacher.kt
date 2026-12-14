package com.lexkite.app.ui

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.util.LruCache
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.fadeIn
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.RoundRect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.BlendMode
import androidx.compose.ui.graphics.FilterQuality
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.Paint
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.clipPath
import androidx.compose.ui.graphics.drawscope.drawIntoCanvas
import androidx.compose.ui.graphics.drawscope.scale
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.IntSize
import com.lexkite.app.core.generated.TeacherPhoto
import com.lexkite.app.core.rig.TeacherPhotoFit
import com.lexkite.app.design.LKAnim
import com.lexkite.app.design.LocalReduceMotion
import java.io.File
import java.net.HttpURLConnection
import java.net.URL
import kotlin.math.min
import kotlin.math.roundToInt
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

/**
 * Teacher stills. Default: the photo teachers Emma / James ([TeacherPhotoArt], bundled). Flag teacher_photo_enabled off → the 2D still (web Chars.still,
 * web/teach/characters.json, Ama female / Carlos male).
 * Order: memory → bundled asset (gen.mjs copies the web stills byte for byte into native/shared/gen/teach/<who>/still-<pose>.webp = APK assets,
 * the same relative path as the CDN, so the teacher shows offline and on first frame) → disk cache → CDN (`/teach/<who>/still-<pose>.webp`).
 * Decoded once (no image library → light APK).
 */
object TeacherArt {
    const val BASE = "https://lexkite.com/teach/"
    private const val ROOT = "https://lexkite.com/"
    private val mem = LruCache<String, Bitmap>(24)
    private fun rel(who: String, pose: String) = "teach/$who/still-$pose.webp"

    /** Bundled still, synchronously (small webp, decoded once and kept in memory) – null when this pose is not bundled. */
    fun bundled(ctx: Context, who: String, pose: String): Bitmap? {
        val key = "$who-$pose"
        mem.get(key)?.let { return it }
        return runCatching { ctx.assets.open(rel(who, pose)).use { BitmapFactory.decodeStream(it) } }.getOrNull()?.also { mem.put(key, it) }
    }

    /** Any teacher art by its CDN-relative path (`teach/<who>/head-bare-2x.webp`, `teach/<who>/still-<pose>.webp`): memory → bundled asset, synchronously. */
    fun bundledRel(ctx: Context, rel: String): Bitmap? {
        mem.get(rel)?.let { return it }
        return runCatching { ctx.assets.open(rel).use { BitmapFactory.decodeStream(it) } }.getOrNull()?.also { mem.put(rel, it) }
    }

    /** Same path, with disk cache + CDN for art that is not bundled (poses beyond the bundled ones). */
    suspend fun loadRel(ctx: Context, rel: String): Bitmap? = withContext(Dispatchers.IO) {
        bundledRel(ctx, rel)?.let { return@withContext it }
        val f = File(ctx.cacheDir, "teach/" + rel.removePrefix("teach/").replace('/', '-'))
        val bytes = runCatching { if (f.exists()) f.readBytes() else null }.getOrNull() ?: runCatching {
            val c = URL(ROOT + rel).openConnection() as HttpURLConnection
            try { c.connectTimeout = 8000; c.readTimeout = 15000; if (c.responseCode != 200) null else c.inputStream.use { it.readBytes() } } finally { c.disconnect() }
        }.getOrNull()?.also { b -> runCatching { f.parentFile?.mkdirs(); f.writeBytes(b) } }
        bytes?.let { BitmapFactory.decodeByteArray(it, 0, it.size) }?.also { mem.put(rel, it) }
    }

    suspend fun load(ctx: Context, who: String, pose: String): Bitmap? = withContext(Dispatchers.IO) {
        bundled(ctx, who, pose)?.let { return@withContext it }
        val key = "$who-$pose"
        val f = File(ctx.cacheDir, "teach/still-$key.webp")
        val bytes = runCatching { if (f.exists()) f.readBytes() else null }.getOrNull() ?: runCatching {
            val c = URL("$BASE$who/still-$pose.webp").openConnection() as HttpURLConnection
            try { c.connectTimeout = 8000; c.readTimeout = 15000; if (c.responseCode != 200) null else c.inputStream.use { it.readBytes() } } finally { c.disconnect() }
        }.getOrNull()?.also { b -> runCatching { f.parentFile?.mkdirs(); f.writeBytes(b) } }
        bytes?.let { BitmapFactory.decodeByteArray(it, 0, it.size) }?.also { mem.put(key, it) }
    }
}

/** Photo teachers Emma / James (core TeacherPhoto, assets `teach/photo/<id>/<expression>.webp`): always bundled, decoded once. */
object TeacherPhotoArt {
    fun image(ctx: Context, who: String, expression: String): ImageBitmap? = TeacherArt.bundledRel(ctx, TeacherPhoto.file(who, expression))?.asImageBitmap()
}

/** Draws weighted photos (weights add up to 1) standing on the bottom edge; [breath] scales about the middle of that edge. */
fun DrawScope.drawTeacherPhotos(layers: List<Pair<ImageBitmap, Float>>, who: String, breath: Float = 0f) {
    if (layers.isEmpty() || size.width <= 0f || size.height <= 0f) return
    val f = TeacherPhotoFit(TeacherPhoto.person(who), size.width.toDouble(), size.height.toDouble(), min(size.width, size.height) / density <= TeacherPhotoFit.SMALL_DP)
    val r = CornerRadius(f.radius.toFloat())
    val clip = Path().apply { addRoundRect(RoundRect(Rect(Offset(f.clipX.toFloat(), f.clipY.toFloat()), Size(f.clipW.toFloat(), f.clipH.toFloat())), bottomLeft = r, bottomRight = r)) }
    val at = IntOffset(f.imageX.roundToInt(), f.imageY.roundToInt()); val dst = IntSize(f.imageW.roundToInt(), f.imageH.roundToInt())
    scale(1f + breath, Offset(size.width / 2f, size.height)) {
        clipPath(clip) {
            fun put(img: ImageBitmap, w: Float, mode: BlendMode) = drawImage(img, IntOffset.Zero, IntSize(img.width, img.height), at, dst, w, blendMode = mode, filterQuality = FilterQuality.High)
            if (layers.size == 1) put(layers[0].first, layers[0].second, BlendMode.SrcOver)
            else drawIntoCanvas { c -> // additive cross-fade in its own layer: opaque parts stay opaque mid-fade
                c.saveLayer(Rect(Offset.Zero, size), Paint()); for ((img, w) in layers) put(img, w, BlendMode.Plus); c.restore()
            }
        }
    }
}

@Composable
fun TeacherStill(who: String = "ama", pose: String = "happy", label: String? = null) {
    val ctx = LocalContext.current
    if (TeacherPhoto.enabled) {
        val img = remember(who, pose) { TeacherPhotoArt.image(ctx, who, TeacherPhoto.expression(who, pose)) } ?: return
        Canvas(Modifier.fillMaxSize().then(if (label != null) Modifier.semantics { contentDescription = label; role = Role.Image } else Modifier)) { drawTeacherPhotos(listOf(img to 1f), who) }
        return
    }
    val reduce = LocalReduceMotion.current
    val first = remember(who, pose) { TeacherArt.bundled(ctx, who, pose) } // bundled → visible on the first frame (no fade-in flash, offline-safe)
    var bmp by remember(who, pose) { mutableStateOf(first) }
    LaunchedEffect(who, pose) { if (bmp == null) bmp = TeacherArt.load(ctx, who, pose) }
    if (first != null) bmp?.let { Image(it.asImageBitmap(), label, Modifier.fillMaxSize(), alignment = Alignment.BottomCenter, contentScale = ContentScale.Fit) }
    else AnimatedVisibility(bmp != null, enter = fadeIn(LKAnim.spec(reduce))) {
        bmp?.let { Image(it.asImageBitmap(), label, Modifier.fillMaxSize(), alignment = Alignment.BottomCenter, contentScale = ContentScale.Fit) }
    }
}
