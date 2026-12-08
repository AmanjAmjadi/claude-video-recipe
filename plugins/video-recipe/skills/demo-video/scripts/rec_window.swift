// Records ONE app window (not the whole screen) with ScreenCaptureKit until <outdir>/stop exists.
//
//   swift rec_window.swift --list                       # show capturable windows: app | title | size
//   swift rec_window.swift <outdir> <app> <title-prefix> # record that window to <outdir>/window.mov
//
// Writes <outdir>/window_start_ms (epoch ms of the first recorded frame) — that is timeline zero.
// Stop it with:  touch <outdir>/stop
// Other windows on top of it do not show up in the recording (it records the window's own pixels).
// Browser windows include the tab strip and toolbar: crop them away later (compose --crop).
import AppKit
import Foundation
import ScreenCaptureKit

_ = NSApplication.shared  // without this ScreenCaptureKit aborts with CGS_REQUIRE_INIT

final class Rec: NSObject, SCRecordingOutputDelegate, SCStreamDelegate {
    let dir: String
    var done = false
    init(dir: String) { self.dir = dir }
    func recordingOutputDidStartRecording(_ r: SCRecordingOutput) {
        let ms = Int(Date().timeIntervalSince1970 * 1000)
        try? "\(ms)".write(toFile: dir + "/window_start_ms", atomically: true, encoding: .utf8)
        print("recording started \(ms)")
    }
    func recordingOutputDidFinishRecording(_ r: SCRecordingOutput) { print("recording saved"); done = true }
    func recordingOutput(_ r: SCRecordingOutput, didFailWithError e: Error) { print("failed: \(e)"); done = true }
    func stream(_ s: SCStream, didStopWithError e: Error) { print("stream stopped: \(e)"); done = true }
}

func spin(_ seconds: Double, until cond: () -> Bool = { false }) {
    let end = Date().addingTimeInterval(seconds)
    while Date() < end && !cond() { RunLoop.main.run(until: Date().addingTimeInterval(0.1)) }
}

let args = CommandLine.arguments
var finished = false

if args.count == 2 && args[1] == "--list" {
    Task { @MainActor in
        let c = try await SCShareableContent.excludingDesktopWindows(true, onScreenWindowsOnly: false)
        for w in c.windows where (w.title ?? "") != "" && w.frame.width > 200 {
            print("\(w.owningApplication?.applicationName ?? "?") | \(w.title ?? "") | \(Int(w.frame.width))x\(Int(w.frame.height))")
        }
        finished = true
    }
    spin(20) { finished }
    exit(0)
}

guard args.count == 4 else {
    print("usage: swift rec_window.swift --list | <outdir> <app name> <window title prefix>")
    exit(2)
}
let dir = args[1], app = args[2], prefix = args[3]
let rec = Rec(dir: dir)
var stream: SCStream?
var failed = false

Task { @MainActor in
    do {
        let c = try await SCShareableContent.excludingDesktopWindows(true, onScreenWindowsOnly: false)
        guard let w = c.windows.first(where: {
            ($0.title ?? "").hasPrefix(prefix) && $0.owningApplication?.applicationName == app
        }) else { print("window not found: \(app) | \(prefix)…  (try --list)"); failed = true; return }
        print("window \(w.windowID) frame \(w.frame)")
        let cfg = SCStreamConfiguration()
        cfg.width = Int(w.frame.width * 2); cfg.height = Int(w.frame.height * 2)  // Retina pixels
        cfg.minimumFrameInterval = CMTime(value: 1, timescale: 30)
        cfg.showsCursor = true
        let s = SCStream(filter: SCContentFilter(desktopIndependentWindow: w), configuration: cfg, delegate: rec)
        let rc = SCRecordingOutputConfiguration()
        rc.outputURL = URL(fileURLWithPath: dir + "/window.mov")
        rc.outputFileType = .mov
        rc.videoCodecType = .h264
        try s.addRecordingOutput(SCRecordingOutput(configuration: rc, delegate: rec))
        try await s.startCapture()
        stream = s
    } catch { print("could not start: \(error)"); failed = true }
}

spin(20) { stream != nil || failed }
if failed || stream == nil { exit(1) }
spin(3 * 3600) { FileManager.default.fileExists(atPath: dir + "/stop") }
Task { try? await stream?.stopCapture() }
spin(20) { rec.done }
