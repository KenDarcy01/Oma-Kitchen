import SwiftUI
import Capacitor

public struct CapacitorView: UIViewControllerRepresentable {
    public func makeUIViewController(context: Context) -> CAPBridgeViewController {
        CookbookViewController()
    }

    public func updateUIViewController(_ vc: CAPBridgeViewController, context: Context) {}
}

/// The cookbook is a multi-page static export (recipes/index.html, recipe/index.html, ...),
/// but Capacitor's default router sends every extension-less path to the root index.html,
/// as a single-page app would want. This router serves a folder's own index.html when it exists.
class CookbookViewController: CAPBridgeViewController {
    override func router() -> Router {
        CookbookRouter()
    }
}

struct CookbookRouter: Router {
    var basePath: String = ""

    func route(for path: String) -> String {
        let pathUrl = URL(fileURLWithPath: path)
        guard pathUrl.pathExtension.isEmpty else {
            return basePath + path
        }
        let trimmed = path.hasSuffix("/") ? String(path.dropLast()) : path
        let pageIndex = basePath + trimmed + "/index.html"
        if !trimmed.isEmpty, FileManager.default.fileExists(atPath: pageIndex) {
            return pageIndex
        }
        return basePath + "/index.html"
    }
}
