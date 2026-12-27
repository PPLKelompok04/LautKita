"use client";

// Cadangan kalau error terjadi di layout utama. Tidak ikut globals.css, jadi gayanya ditulis langsung.
export default function GlobalError({ error, retry }) {
  return (
    <html lang="id">
      <body style={{ margin: 0, fontFamily: "system-ui, sans-serif", background: "#f4f9fc", color: "#1b2430" }}>
        <title>Gangguan - LautKita</title>
        <main style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
          <div style={{ maxWidth: 420, textAlign: "center", background: "#fff", border: "1px solid #dbe7ef", borderRadius: 16, padding: 32 }}>
            <h1 style={{ fontSize: 20, margin: "0 0 8px" }}>LautKita sedang mengalami gangguan</h1>
            <p style={{ fontSize: 14, color: "#5b6b7a", margin: "0 0 16px" }}>Coba muat ulang halaman beberapa saat lagi.</p>
            {error?.digest && <p style={{ fontSize: 11, color: "#5b6b7a" }}>Kode error: {error.digest}</p>}
            <button
              type="button"
              onClick={() => retry()}
              style={{ background: "#13678a", color: "#fff", border: 0, borderRadius: 12, padding: "10px 20px", fontSize: 14, cursor: "pointer" }}
            >
              Coba lagi
            </button>
          </div>
        </main>
      </body>
    </html>
  );
}
