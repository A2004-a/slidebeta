// Draws the build artwork: `art icon <out.png>` (1024 px app icon) or `art dmg <out.png> <scale>` (installer window).
import AppKit
func render(_ w: Int, _ h: Int, _ s: CGFloat, _ out: String, _ draw: () -> Void) {
    let r = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: w, pixelsHigh: h, bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
    r.size = NSSize(width: CGFloat(w) / s, height: CGFloat(h) / s)
    NSGraphicsContext.saveGraphicsState()
    NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: r)
    draw()
    NSGraphicsContext.restoreGraphicsState()
    try! r.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: out))
}
func rgb(_ r: CGFloat, _ g: CGFloat, _ b: CGFloat, _ a: CGFloat = 1) -> NSColor { NSColor(red: r / 255, green: g / 255, blue: b / 255, alpha: a) }
func box(_ x: CGFloat, _ y: CGFloat, _ w: CGFloat, _ h: CGFloat, _ r: CGFloat) -> NSBezierPath { NSBezierPath(roundedRect: NSRect(x: x, y: y, width: w, height: h), xRadius: r, yRadius: r) }
func shadow(_ blur: CGFloat, _ dy: CGFloat, _ a: CGFloat) { let s = NSShadow(); s.shadowBlurRadius = blur; s.shadowOffset = NSSize(width: 0, height: dy); s.shadowColor = NSColor(white: 0, alpha: a); s.set() }
let a = CommandLine.arguments
if a[1] == "icon" {
    render(1024, 1024, 1, a[2]) {
        NSGradient(starting: rgb(84, 126, 255), ending: rgb(28, 58, 214))!.draw(in: box(100, 100, 824, 824, 186), angle: -90)
        NSGraphicsContext.saveGraphicsState()
        box(100, 100, 824, 824, 186).addClip()
        shadow(46, -18, 0.28)
        rgb(255, 255, 255, 0.42).setFill(); box(300, 402, 500, 316, 40).fill()
        shadow(60, -26, 0.34)
        NSColor.white.setFill(); box(220, 298, 584, 372, 44).fill()
        NSGraphicsContext.restoreGraphicsState()
        rgb(24, 36, 84).setFill(); box(276, 566, 250, 42, 21).fill()
        rgb(24, 36, 84, 0.26).setFill(); box(276, 500, 190, 26, 13).fill(); box(276, 450, 160, 26, 13).fill()
        for (i, h) in [CGFloat(76), 134, 206].enumerated() { [rgb(150, 176, 255), rgb(84, 126, 255), rgb(255, 138, 76)][i].setFill(); box(548 + CGFloat(i) * 72, 354, 50, h, 14).fill() }
    }
} else {
    let s = CGFloat(Double(a[3])!)
    render(Int(640 * s), Int(400 * s), s, a[2]) {
        NSGradient(starting: rgb(250, 251, 255), ending: rgb(233, 238, 252))!.draw(in: NSRect(x: 0, y: 0, width: 640, height: 400), angle: -90)
        let p = NSBezierPath(); p.lineWidth = 3; p.lineCapStyle = .round; p.lineJoinStyle = .round
        p.move(to: NSPoint(x: 284, y: 214)); p.line(to: NSPoint(x: 356, y: 214)); p.move(to: NSPoint(x: 342, y: 228)); p.line(to: NSPoint(x: 356, y: 214)); p.line(to: NSPoint(x: 342, y: 200))
        rgb(45, 91, 255).setStroke(); p.stroke()
        func text(_ t: String, _ y: CGFloat, _ size: CGFloat, _ w: NSFont.Weight, _ c: CGFloat) {
            let at: [NSAttributedString.Key: Any] = [.font: NSFont.systemFont(ofSize: size, weight: w), .foregroundColor: NSColor(white: c, alpha: 1)]
            let z = (t as NSString).size(withAttributes: at); (t as NSString).draw(at: NSPoint(x: 320 - z.width / 2, y: y), withAttributes: at)
        }
        text("Drag SlideBeta to Applications", 336, 18, .semibold, 0.15)
        text("First launch: if macOS blocks it, open System Settings › Privacy & Security and choose Open Anyway.", 34, 11, .regular, 0.4)
    }
}
