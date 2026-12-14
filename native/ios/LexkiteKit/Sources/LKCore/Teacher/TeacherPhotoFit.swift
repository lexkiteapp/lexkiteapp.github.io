/// Where a teacher photo goes in a box: the whole half-body photo standing on the box's bottom edge, or – in small boxes – head + shoulders filling it
/// (the web avatar crop). The straight bottom edge of the cut-out gets round corners. Same rules as Android core/rig/TeacherPhotoFit.kt.
public struct TeacherPhotoFit: Equatable, Sendable {
    /// boxes up to this many points on their short side show the head + shoulders crop
    public static let small = 76.0
    /// full image rectangle in box space (it overflows `clip` when cropped)
    public let imageX, imageY, imageW, imageH: Double
    /// visible rectangle in box space + radius of its two bottom corners
    public let clipX, clipY, clipW, clipH, radius: Double

    public init(_ p: TeacherPhoto.Person, boxW: Double, boxH: Double) {
        let crop = min(boxW, boxH) <= Self.small
        let sx = crop ? p.cropX * p.width : 0, sw = crop ? p.cropSide * p.width : p.width
        let sh = crop ? min(p.height, sw * boxH / boxW) : p.height
        let k = min(boxW / sw, boxH / sh)
        clipW = sw * k; clipH = sh * k; clipX = (boxW - clipW) / 2; clipY = boxH - clipH
        imageW = p.width * k; imageH = p.height * k; imageX = clipX - sx * k; imageY = clipY
        radius = clipW * (crop ? 0.3 : 0.07)
    }
}

/// Cross-fade of the base photo (rest / speaking / listening): the new expression fades in over the old one.
public struct TeacherPhotoFade: Sendable {
    public private(set) var current: String, previous: String?
    private var start = 0.0
    public init(_ first: String = "neutral") { current = first }
    /// Share of `current` (1 = fade finished).
    public mutating func update(_ want: String, now: Double, fade: Double, instant: Bool) -> Double {
        if want != current { previous = current; current = want; start = now }
        let w = instant || previous == nil ? 1 : min(1, max(0, (now - start) / fade))
        if w >= 1 { previous = nil }
        return w
    }
}
