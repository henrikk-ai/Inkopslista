// Ersätter Capacitors CapacitorView.swift (kopieras in av script/setup-native.mjs).
// Innehåller SwiftUI-vyn, en controller som registrerar tillägget, och tillägget Bildlasare
// som läser text i en bild med Apples Vision direkt i telefonen.

import SwiftUI
import Capacitor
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
        let sheets = (call.getArray("sheets", String.self) ?? []).compactMap { Data(base64Encoded: $0).flatMap { UIImage(data: $0)?.cgImage } }

        DispatchQueue.global(qos: .userInitiated).async {
            let passes = Textlasning.passes(image, words: words)
            let clean = sheets.flatMap { Textlasning.sheet($0, words: words) }
            if passes.isEmpty && clean.isEmpty {
                call.reject("Bilden gick inte att läsa.")
            } else {
                call.resolve(["passes": passes, "sheet": clean])
            }
        }
    }
}
