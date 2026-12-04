import Link from "next/link";
import { hrSectionOf, PAGES, type PageRoute } from "@/lib/nav";
import styles from "./section-nav.module.css";

export function HrSectionNav({ route, month }: { route: PageRoute; month?: string }) {
  const section = hrSectionOf(route);
  if (!section) return null;

  return <nav className={styles.nav} aria-label={section.label}>
    {section.routes.map(href => href === route ? (
      <span key={href} className={styles.item} aria-current="page">{PAGES[href].label}</span>
    ) : (
      <Link key={href} className={styles.item} href={month ? { pathname: href, query: { month } } : href}>{PAGES[href].label}</Link>
    ))}
  </nav>;
}
