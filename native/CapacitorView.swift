// Ersätter Capacitors CapacitorView.swift (kopieras in av script/setup-native.mjs).
// Innehåller SwiftUI-vyn, en controller som registrerar tillägget, och tillägget Bildlasare
// som läser text i en bild med Apples Vision direkt i telefonen.

import SwiftUI
import Capacitor
import Vision
import UIKit

public struct CapacitorView: UIViewControllerRepresentable {
    public func makeUIViewController(context: Context) -> CAPBridgeViewController {
        ListBridgeViewController()
    }

    public func updateUIViewController(_ vc: CAPBridgeViewController, context: Context) {}
}

class ListBridgeViewController: CAPBridgeViewController {
    override open func capacitorDidLoad() {
        bridge?.registerPluginInstance(BildlasarePlugin())
    }
}

@objc(BildlasarePlugin)
public class BildlasarePlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "BildlasarePlugin"
    public let jsName = "Bildlasare"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "read", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "loadState", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "saveState", returnType: CAPPluginReturnPromise)
    ]
    private let key = "inkopslista"

    // MARK: Lagring (webbvyns egen lagring kan rensas av iOS)

    @objc func loadState(_ call: CAPPluginCall) {
        call.resolve(["json": UserDefaults.standard.string(forKey: key) ?? ""])
    }

    @objc func saveState(_ call: CAPPluginCall) {
        guard let json = call.getString("json") else {
            call.reject("Inget att spara.")
            return
        }
        UserDefaults.standard.set(json, forKey: key)
        call.resolve()
    }

    // MARK: Textigenkänning

    @objc func read(_ call: CAPPluginCall) {
        guard let base64 = call.getString("image"),
              let data = Data(base64Encoded: base64),
              let image = UIImage(data: data)?.cgImage else {
            call.reject("Bilden gick inte att öppna.")
            return
        }
        let words = call.getArray("words", String.self) ?? []

        DispatchQueue.global(qos: .userInitiated).async {
            let request = VNRecognizeTextRequest()
            request.recognitionLevel = .accurate
            request.usesLanguageCorrection = true
            request.customWords = words
            request.minimumTextHeight = 0
            // Svenska finns bara i nyare iOS. Saknas den används engelska, och ordlistan i appen rättar å, ä och ö.
            let supported = (try? request.supportedRecognitionLanguages()) ?? []
            let wanted = ["sv-SE", "en-US"].filter { supported.contains($0) }
            if !wanted.isEmpty { request.recognitionLanguages = wanted }

            do {
                try VNImageRequestHandler(cgImage: image, options: [:]).perform([request])
            } catch {
                call.reject("Bilden gick inte att läsa.")
                return
            }

            let lines: [[String: Any]] = (request.results ?? []).compactMap { observation in
                let candidates = observation.topCandidates(5)
                guard let first = candidates.first else { return nil }
                let box = observation.boundingBox // origo nere till vänster
                return [
                    "text": first.string,
                    "candidates": candidates.map { ["text": $0.string, "confidence": Double($0.confidence)] as [String: Any] },
                    "x": Double(box.minX),
                    "y": Double(1 - box.maxY),
                    "w": Double(box.width),
                    "h": Double(box.height)
                ]
            }
            call.resolve(["lines": lines])
        }
    }
}
