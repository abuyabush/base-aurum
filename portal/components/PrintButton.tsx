"use client";

export default function PrintButton() {
  return (
    <button type="button" className="btn line" onClick={() => window.print()}>
      Print or save as PDF
    </button>
  );
}
