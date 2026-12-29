import Foundation

extension String {
    /// Without a trailing ellipsis and any space before it: Apple writes the mark as ⋯ in
    /// Traditional Chinese, and German sets a space before it.
    var withoutEllipsis: String {
        guard let last, "…⋯".contains(last) else { return self }
        return String(dropLast()).trimmingCharacters(in: .whitespaces)
    }
}
