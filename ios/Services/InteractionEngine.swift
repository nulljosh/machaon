import Foundation
import SwiftUI

enum Severity: Int, Comparable, Sendable {
    case minor = 0
    case moderate = 1
    case major = 2

    static func < (lhs: Severity, rhs: Severity) -> Bool {
        lhs.rawValue < rhs.rawValue
    }

    var label: String {
        switch self {
        case .minor: return "Minor"
        case .moderate: return "Moderate"
        case .major: return "Major"
        }
    }

    var color: Color {
        switch self {
        case .minor: return .yellow
        case .moderate: return .orange
        case .major: return .red
        }
    }
}

struct InteractionResult: Identifiable, Sendable {
    let id = UUID()
    let severity: Severity
    let description: String
}

// The same rules as findInteractions in src/data/interactions.js. The groups come from scripts/drug-classes.mjs.
enum InteractionEngine {
    private static let majorKeywords = [
        "fatal", "death", "dangerous", "avoid", "seizure", "life-threatening",
        "contraindicat", "serotonin syndrome", "respiratory depression", "hypertensive crisis", "major bleeding",
        "hyperkalemia", "toxicity risk"
    ]
    private static let moderateKeywords = [
        "potentiat", "reduce", "increase", "decrease", "bleeding",
        "additive", "hypotension", "toxicity", "inhibit", "enhance",
        "blunt", "double", "raise", "elevat", "lower", "worsen"
    ]

    static func classify(_ text: String) -> Severity {
        let lowered = text.lowercased()
        if majorKeywords.contains(where: lowered.contains) || lowered.matches("(blood thinners|warfarin|anticoagulants).*bleed") {
            return .major
        }
        return moderateKeywords.contains(where: lowered.contains) ? .moderate : .minor
    }

    /// "Turmeric / Curcumin" and "Dextromethorphan (OTC)" are written in warnings as one plain name.
    private static func names(of substance: BuiltInSubstance) -> [String] {
        substance.name.lowercased()
            .replacingOccurrences(of: "\\(.*?\\)", with: "", options: .regularExpression)
            .components(separatedBy: " / ")
            .map { $0.trimmingCharacters(in: .whitespaces) }
            .filter { !$0.isEmpty }
    }

    /// A warning is about a substance if it names it, or opens with a group it belongs to.
    static func mentions(_ warning: String, _ substance: BuiltInSubstance) -> Bool {
        let lowered = warning.lowercased()
        if names(of: substance).contains(where: {
            lowered.matches("(^|[^a-z0-9])\(NSRegularExpression.escapedPattern(for: $0))($|[^a-z0-9])")
        }) { return true }
        let target = target(of: warning)
        if substance.category == .medication, target.matches("\\b(most|oral) medications") { return true }
        return drugClasses.contains { $0.ids.contains(substance.id) && target.matches($0.words) }
    }

    /// What a warning is about: the words before its bracket.
    private static func target(of warning: String) -> String {
        String(warning.lowercased().prefix { $0 != "(" }).trimmingCharacters(in: .whitespaces)
    }

    static func check(_ a: BuiltInSubstance, _ b: BuiltInSubstance) -> [InteractionResult] {
        guard a.id != b.id else { return [] }
        var found = a.interactions.filter { mentions($0, b) }
        for warning in b.interactions where mentions(warning, a) && !found.contains(where: { $0.lowercased() == warning.lowercased() }) {
            found.append(warning)
        }
        var results = found.map { InteractionResult(severity: classify($0), description: $0) }

        // Both warn about the same third thing, such as MAOIs.
        for first in a.interactions {
            for second in b.interactions where target(of: first) == target(of: second) {
                let shared = target(of: first)
                if shared == a.name.lowercased() || shared == b.name.lowercased() { continue }
                if results.contains(where: { $0.description.lowercased().contains(shared) }) { continue }
                results.append(InteractionResult(
                    severity: classify(first + " " + second),
                    description: "Both interact with \(shared): \"\(first)\" / \"\(second)\""
                ))
            }
        }

        // Worst first, and otherwise in the order found: sorted(by:) alone does not promise that.
        return results.enumerated()
            .sorted { ($1.element.severity, $0.offset) < ($0.element.severity, $1.offset) }
            .map(\.element)
    }
}

private extension String {
    func matches(_ pattern: String) -> Bool { range(of: pattern, options: .regularExpression) != nil }
}
