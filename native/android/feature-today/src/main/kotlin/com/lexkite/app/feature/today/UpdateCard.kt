package com.lexkite.app.feature.today

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.size
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Download
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.lexkite.app.design.LKCard
import com.lexkite.app.design.LKPillButton
import com.lexkite.app.design.LKSpacing
import com.lexkite.app.design.LocalL10n
import com.lexkite.app.design.LocalLKColors
import com.lexkite.app.i18n.generated.L10nKey

/** C14 – soft "please update" card (host shows it only when UpdatePolicy.needed(...)). */
@Composable
fun UpdateCard(onUpdate: () -> Unit, modifier: Modifier = Modifier) {
    val c = LocalLKColors.current; val t = LocalL10n.current
    LKCard(modifier, fill = c.cardHigh) {
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(LKSpacing.spaceSm)) {
            Icon(Icons.Filled.Download, null, tint = c.primary, modifier = Modifier.size(24.dp))
            Text(t(L10nKey.otaUpdateBody), color = c.onSurface, modifier = Modifier.weight(1f))
            LKPillButton(t(L10nKey.otaUpdateNow), onUpdate)
        }
    }
}
