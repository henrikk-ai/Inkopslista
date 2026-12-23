// Läser handskriven text i en bild med Apples Vision, helt i telefonen.
// Bilden läses flera gånger med olika bearbetning. www/lexikon.js väger sedan ihop läsningarna.
// Filen läggs in i CapacitorView.swift av script/setup-native.mjs och har därför inget med gränssnittet att göra.

import Foundation
import Vision
import CoreImage
import CoreImage.CIFilterBuiltins

enum Textlasning {
    private static let context = CIContext()

    static func passes(_ image: CGImage, words: [String]) -> [[[String: Any]]] {
        let source = CIImage(cgImage: image)
        let long = max(source.extent.width, source.extent.height)
        let medium = scaled(source, min(1, 2016 / long))
        // Olika storlekar och en ljusutjämnad variant gör fel på olika ställen, så tillsammans blir de säkrare
        var versions = [medium, flattened(medium), scaled(source, min(1, 1210 / long))]
        if long > 2300 { versions.append(source) }
        return versions.compactMap { version in autoreleasepool { read(version, words: words) } }
    }

    /// Läser ett ark där www/rader.js har skrivit rent raderna, med och utan språkrättning.
    static func sheet(_ image: CGImage, words: [String]) -> [[[String: Any]]] {
        [true, false].compactMap { fix in autoreleasepool { read(CIImage(cgImage: image), words: words, correct: fix) } }
    }

    private static func read(_ image: CIImage, words: [String], correct: Bool = true) -> [[String: Any]]? {
        guard let cg = context.createCGImage(image, from: image.extent.integral) else { return nil }
        let request = VNRecognizeTextRequest()
        request.recognitionLevel = .accurate
        request.usesLanguageCorrection = correct
        request.customWords = words
        // Svenska finns från iOS 26. Annars används engelska, och ordlistan i appen rättar å, ä och ö.
        let supported = (try? request.supportedRecognitionLanguages()) ?? []
        let wanted = ["sv-SE", "en-US"].filter { supported.contains($0) }
        if !wanted.isEmpty { request.recognitionLanguages = wanted }
        do { try VNImageRequestHandler(cgImage: cg, options: [:]).perform([request]) } catch { return nil }

        return (request.results ?? []).compactMap { observation in
            let candidates = observation.topCandidates(5)
            guard let first = candidates.first else { return nil }
            let box = observation.boundingBox // origo nere till vänster
            return [
                "text": first.string,
                "candidates": candidates.map { ["text": $0.string, "confidence": Double($0.confidence)] as [String: Any] },
                "x": Double(box.minX), "y": Double(1 - box.maxY), "w": Double(box.width), "h": Double(box.height)
            ]
        }
    }

    private static func scaled(_ image: CIImage, _ factor: CGFloat) -> CIImage {
        guard factor < 0.99 else { return image }
        let filter = CIFilter.lanczosScaleTransform()
        filter.inputImage = image
        filter.scale = Float(factor)
        filter.aspectRatio = 1
        guard let out = filter.outputImage else { return image }
        return out.transformed(by: CGAffineTransform(translationX: -out.extent.minX, y: -out.extent.minY))
    }

    /// Jämnar ut skuggor och ojämnt ljus: bilden delas med sin egen suddade bakgrund och får sedan högre kontrast.
    private static func flattened(_ image: CIImage) -> CIImage {
        let area = image.extent
        let gray = CIFilter.colorControls()
        gray.inputImage = image
        gray.saturation = 0
        guard let base = gray.outputImage else { return image }
        let paper = CIFilter.morphologyMaximum()
        paper.inputImage = base.clampedToExtent()
        paper.radius = Float(area.width / 80)
        let blur = CIFilter.gaussianBlur()
        blur.inputImage = paper.outputImage
        blur.radius = Float(area.width / 50)
        let divide = CIFilter.divideBlendMode()
        divide.inputImage = blur.outputImage?.cropped(to: area)
        divide.backgroundImage = base
        let contrast = CIFilter.colorControls()
        contrast.inputImage = divide.outputImage?.cropped(to: area)
        contrast.saturation = 0
        contrast.contrast = 2.2
        contrast.brightness = -0.1
        return contrast.outputImage?.cropped(to: area) ?? image
    }
}
