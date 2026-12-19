package com.lexkite.app.core.update

import com.lexkite.app.core.content.ContentReader

/** C14 – soft "please update" card: shown only when this build is older than flag `min_supported_app` (native/shared/flags.json). Never blocks learning. */
object UpdatePolicy {
    /** true when [app] < [min] (x.y.z numeric, same as web OTA cmpVer). Empty minimum → never. */
    fun needed(app: String, min: String): Boolean = ContentReader.cmpVer(app, min) < 0
}
