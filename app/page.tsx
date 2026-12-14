import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "../lib/auth";

export default async function Home() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }
  
  const moduleGroups = [
    {
      title: "KUNDEN & VERTRIEB",
      modules: [
        ["Kontakte", "Käufer, Verkäufer und allgemeine Kontakte verwalten", "/kontakte", "♙"],
        ["Interessenten", "Suchprofile und Immobilienwünsche verwalten", "/interessenten", "⌕"],
        ["Anfragen", "Neue Kunden- und Objektanfragen bearbeiten", null, "✉"],
      ],
    },
    {
      title: "IMMOBILIEN",
      modules: [
        ["Immobilien", "Objekte und Vermarktung verwalten", "/immobilien", "⌂"],
        ["Dokumente", "Dokumente zentral verwalten", "/dokumente", "▤"],
        ["Exposés", "Premium- und Online-Exposés erstellen", "/expose", "▧"],
        ["Immobilienportale", "Objekte gezielt an Portale übertragen", null, "↗"],
      ],
    },
    {
      title: "ORGANISATION",
      modules: [
        ["Aufgaben", "Aufgaben und Wiedervorlagen organisieren", null, "☑"],
        ["Kalender", "Teamtermine und Besichtigungen koordinieren", null, "▦"],
        ["E-Mail", "Persönliche und allgemeine Postfächer verwalten", null, "✉"],
      ],
    },
    {
      title: "UNTERNEHMEN & VERWALTUNG",
      modules: [
        ["Provisionen", "Provisionen und Abrechnungen verwalten", null, "€"],
        ["Auswertungen", "Vertrieb und Mitarbeiterstatistiken", null, "▥"],
        ...(user.role === "ADMIN"
          ? [
              ["Mitarbeiter", "Mitarbeiter und Benutzerkonten verwalten", "/mitarbeiter", "♟"],
              ["CRM-Einstellungen", "Berechtigungen und Systemeinstellungen verwalten", null, "⚙"],
            ]
          : []),
      ],
    },
  ] as const;

  return (
    <main style={{
      minHeight: "100vh",
      background: "#f3f5f8",
      fontFamily: "Arial, sans-serif",
      color: "#172033"
    }}>
      <header style={{
        background: "#14243a",
        color: "white",
        padding: "24px 40px"
      }}>
        <h1 style={{ margin: 0 }}>ImmoFinaPro</h1>
        <p style={{ marginBottom: 0 }}>
          Ihre Immobilien. Ihr Team. Ihre Übersicht.
        </p>
      </header>

      <section style={{ padding: 40 }}>
        <h2>Willkommen bei ImmoFinaPro</h2>
        <p>Die zentrale Plattform für Ihre Immobilienvermittlung.</p>

        <div style={{ marginTop: 30 }}>
  {moduleGroups.map((group) => (
    <section key={group.title} style={{ marginBottom: 36 }}>
      <h2 style={{
        fontSize: 14,
        fontWeight: 700,
        letterSpacing: "0.08em",
        color: "#475569",
        marginBottom: 16
      }}>
        {group.title}
      </h2>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
        gap: 20
      }}>
        {group.modules.map(([title, description, href, symbol]) => {
          const content = (
            <article style={{
              background: "white",
              padding: 24,
              borderRadius: 12,
              boxShadow: "0 2px 10px rgba(0,0,0,0.05)",
              cursor: href ? "pointer" : "default",
              height: "100%",
              boxSizing: "border-box"
            }}>
              <div style={{
                color: "#2563eb",
                fontSize: 28,
                fontWeight: 700,
                marginBottom: 12
              }}>
                {symbol}
              </div>

              <h3 style={{ margin: "0 0 8px", fontSize: 18 }}>{title}</h3>
              <p style={{ margin: 0, color: "#64748b" }}>{description}</p>
              {href && <p style={{ color: "#2563eb", marginBottom: 0 }}>Öffnen →</p>}
            </article>
          );

          return href ? (
            <Link
              key={title}
              href={href}
              style={{ textDecoration: "none", color: "inherit" }}
            >
              {content}
            </Link>
          ) : (
            <div key={title}>{content}</div>
          );
        })}
      </div>
    </section>
  ))}
</div>
      </section>
    </main>
  );
}