import SwiftUI
import LKDesign
import LKStrings
import LKSync

/// C14 – soft "please update" card (flags `min_supported_app`, native/shared/flags.json): shown only when this build is older than the minimum;
/// never blocks learning (offline study keeps working) and never nags (the host decides where it goes, e.g. top of Today).
public enum UpdatePolicy {
    /// true when `app` < `min` (x.y.z numeric compare, same as web OTA `cmpVer`). Empty/zero minimum → never.
    public static func needed(app: String, min: String) -> Bool { SignedContent.cmpVer(app, min) < 0 }
}

struct UpdateCard: View {
    let onUpdate: () -> Void
    @Environment(\.l10n) private var t
    @Environment(\.colorScheme) private var scheme
    var body: some View {
        LKCard(fill: LKColor.surfaceContainerHigh) {
            HStack(alignment: .center, spacing: LKSpacing.spaceSm) {
                Image(systemName: "arrow.down.circle.fill").font(.title2).foregroundStyle(LKColor.primary.resolve(scheme)).accessibilityHidden(true)
                Text(t(.otaUpdateBody)).lkText(LKType.bodyMd).foregroundStyle(LKColor.onSurface.resolve(scheme)).fixedSize(horizontal: false, vertical: true)
                Spacer(minLength: LKSpacing.spaceXs)
                Button(action: onUpdate) {
                    Text(t(.otaUpdateNow)).lkText(LKType.labelMetric).foregroundStyle(LKColor.onPrimary.resolve(scheme))
                        .padding(.horizontal, LKSpacing.spaceSm).frame(minHeight: 44)
                        .background(LKColor.primary.resolve(scheme), in: Capsule())
                }.buttonStyle(LKPressStyle())
            }
        }
        .accessibilityElement(children: .contain)
    }
}
