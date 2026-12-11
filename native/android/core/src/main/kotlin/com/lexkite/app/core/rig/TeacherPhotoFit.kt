package com.lexkite.app.core.rig

import com.lexkite.app.core.generated.TeacherPhoto

/**
 * Where a teacher photo goes in a box: the whole half-body photo standing on the box's bottom edge, or – in small boxes – head + shoulders filling it
 * (the web avatar crop). The straight bottom edge of the cut-out gets round corners. Same rules as iOS LKCore TeacherPhotoFit.
 * [image*] = the full image rectangle in box space (overflows the clip when cropped); [clip*] = the visible rectangle; [radius] = its two bottom corners.
 */
class TeacherPhotoFit(p: TeacherPhoto.Person, boxW: Double, boxH: Double, small: Boolean) {
    val imageX: Double; val imageY: Double; val imageW: Double; val imageH: Double
    val clipX: Double; val clipY: Double; val clipW: Double; val clipH: Double
    val radius: Double
    init {
        val sx = if (small) p.cropX * p.width else 0.0; val sw = if (small) p.cropSide * p.width else p.width
        val sh = if (small) Math.min(p.height, sw * boxH / boxW) else p.height
        val k = Math.min(boxW / sw, boxH / sh)
        clipW = sw * k; clipH = sh * k; clipX = (boxW - clipW) / 2; clipY = boxH - clipH
        imageW = p.width * k; imageH = p.height * k; imageX = clipX - sx * k; imageY = clipY
        radius = clipW * (if (small) 0.3 else 0.07)
    }
    companion object { /** Boxes up to this many dp on their short side show the head + shoulders crop. */ const val SMALL_DP = 76.0 }
}

/** Cross-fade of the base photo (rest / speaking / listening): the new expression fades in over the old one. */
class TeacherPhotoFade(first: String = "neutral") {
    var current = first; private set
    var previous: String? = null; private set
    private var start = 0.0
    /** Share of [current] (1 = fade finished). */
    fun update(want: String, now: Double, fade: Double, instant: Boolean): Double {
        if (want != current) { previous = current; current = want; start = now }
        val w = if (instant || previous == null) 1.0 else JsMath.clamp((now - start) / fade, 0.0, 1.0)
        if (w >= 1) previous = null
        return w
    }
}
