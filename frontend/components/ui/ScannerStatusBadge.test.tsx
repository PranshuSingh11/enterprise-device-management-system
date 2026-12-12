
import { render, screen } from "@testing-library/react";
import ScannerStatusBadge from "./ScannerStatusBadge";

describe("ScannerStatusBadge", () => {
  it("renders the scanner status", () => {
    render(<ScannerStatusBadge status="Active" />);

    expect(screen.getByText("Active")).toBeInTheDocument();
  });

  it("applies the active status styling", () => {
    render(<ScannerStatusBadge status="Active" />);

    expect(screen.getByText("Active")).toHaveClass(
      "bg-green-50",
      "text-green-700"
    );
  });

  it("uses fallback styling for an unknown status", () => {
    render(<ScannerStatusBadge status="unknown" />);

    expect(screen.getByText("unknown")).toHaveClass(
      "bg-gray-100",
      "text-gray-600"
    );
  });
});
