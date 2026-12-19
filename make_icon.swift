import AppKit
import CoreGraphics
import Foundation

guard CommandLine.arguments.count >= 2 else {
    fputs("Usage: make_icon <output.png>\n", stderr)
    exit(1)
}
let outPath = CommandLine.arguments[1]
let size = 1024

let colorSpace = CGColorSpaceCreateDeviceRGB()
guard let ctx = CGContext(
    data: nil,
    width: size,
    height: size,
    bitsPerComponent: 8,
    bytesPerRow: size * 4,
    space: colorSpace,
    bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue
) else {
    exit(1)
}

ctx.setAllowsAntialiasing(true)
ctx.setShouldAntialias(true)

// macOS squircle-like rounded app icon canvas (inset 84px per Apple HIG)
let iconRect = CGRect(x: 84, y: 84, width: 856, height: 856)
let bgPath = CGPath(roundedRect: iconRect, cornerWidth: 192, cornerHeight: 192, transform: nil)

// Deep anodized graphite vertical gradient
ctx.saveGState()
ctx.addPath(bgPath)
ctx.clip()
let bgColors = [
    CGColor(red: 0.145, green: 0.165, blue: 0.205, alpha: 1.0),
    CGColor(red: 0.085, green: 0.098, blue: 0.122, alpha: 1.0),
] as CFArray
if let grad = CGGradient(colorsSpace: colorSpace, colors: bgColors, locations: [0.0, 1.0]) {
    ctx.drawLinearGradient(grad, start: CGPoint(x: 512, y: 940), end: CGPoint(x: 512, y: 84), options: [])
}
ctx.restoreGState()

// Hairline rim
ctx.setStrokeColor(CGColor(red: 1.0, green: 1.0, blue: 1.0, alpha: 0.14))
ctx.setLineWidth(4)
ctx.addPath(bgPath)
ctx.strokePath()

// Keyboard chassis inside icon
let kbRect = CGRect(x: 184, y: 312, width: 656, height: 400)
let kbPath = CGPath(roundedRect: kbRect, cornerWidth: 42, cornerHeight: 42, transform: nil)
ctx.setFillColor(CGColor(red: 0.19, green: 0.215, blue: 0.265, alpha: 1.0))
ctx.addPath(kbPath)
ctx.fillPath()
ctx.setStrokeColor(CGColor(red: 1.0, green: 1.0, blue: 1.0, alpha: 0.16))
ctx.setLineWidth(3)
ctx.addPath(kbPath)
ctx.strokePath()

// Top subtle hardware LED accent bar (cobalt blue)
let ledRect = CGRect(x: 230, y: 668, width: 472, height: 10)
let ledPath = CGPath(roundedRect: ledRect, cornerWidth: 5, cornerHeight: 5, transform: nil)
ctx.setFillColor(CGColor(red: 0.357, green: 0.608, blue: 1.0, alpha: 0.95))
ctx.addPath(ledPath)
ctx.fillPath()

// Rotary metallic knob at top-right of keyboard chassis
let knobRect = CGRect(x: 734, y: 634, width: 68, height: 68)
ctx.setFillColor(CGColor(red: 0.78, green: 0.82, blue: 0.89, alpha: 1.0))
ctx.fillEllipse(in: knobRect)
ctx.setFillColor(CGColor(red: 0.26, green: 0.29, blue: 0.35, alpha: 1.0))
ctx.fillEllipse(in: knobRect.insetBy(dx: 12, dy: 12))

// Crisp tactile 75% keycap grid (4 rows)
let rows: [(y: CGFloat, keys: [(x: CGFloat, w: CGFloat, accent: Bool)])] = [
    (562, [(224, 62, false), (298, 62, false), (372, 62, false), (446, 62, false), (520, 62, false), (594, 62, false), (668, 62, false), (742, 58, false)]),
    (484, [(224, 84, false), (320, 62, false), (394, 62, false), (468, 62, false), (542, 62, false), (616, 62, false), (690, 110, false)]),
    (406, [(224, 108, false), (344, 62, false), (418, 62, false), (492, 62, false), (566, 62, false), (640, 88, false), (740, 60, false)]),
    (338, [(224, 72, false), (308, 72, false), (392, 206, false), (610, 56, true), (678, 56, false), (744, 56, false)]),
]

for row in rows {
    for k in row.keys {
        let r = CGRect(x: k.x, y: row.y, width: k.w, height: 56)
        let p = CGPath(roundedRect: r, cornerWidth: 12, cornerHeight: 12, transform: nil)
        if k.accent {
            ctx.setFillColor(CGColor(red: 0.357, green: 0.608, blue: 1.0, alpha: 1.0))
        } else {
            ctx.setFillColor(CGColor(red: 0.90, green: 0.92, blue: 0.95, alpha: 0.92))
        }
        ctx.addPath(p)
        ctx.fillPath()
    }
}

guard let image = ctx.makeImage() else { exit(1) }
let rep = NSBitmapImageRep(cgImage: image)
guard let pngData = rep.representation(using: .png, properties: [:]) else { exit(1) }
try pngData.write(to: URL(fileURLWithPath: outPath))
