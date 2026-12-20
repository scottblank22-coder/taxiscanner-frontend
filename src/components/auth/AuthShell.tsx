import Link from "next/link";
import Image from "next/image";

export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <main
      style={{
        minHeight: "100vh",
        background:
          "linear-gradient(180deg, #EAF7FF 0%, #F8FBFF 42%, #FFFFFF 100%)",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "22px 24px",
        }}
      >
        <Link href="/" aria-label="TaxiScanner home">
          <Image
            src="/images/logo.png"
            alt="TaxiScanner Logo"
            width={180}
            height={50}
            priority
            style={{ height: "50px", width: "180px", objectFit: "contain" }}
          />
        </Link>
        <Link
          href="/"
          style={{
            color: "#197DF1",
            fontWeight: 700,
            textDecoration: "none",
            fontSize: "15px",
          }}
        >
          Back to compare
        </Link>
      </div>
      <div
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "24px 16px 48px",
        }}
      >
        {children}
      </div>
    </main>
  );
}
