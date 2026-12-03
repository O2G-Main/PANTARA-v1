import type { Candidate } from "@/lib/engine/score";
import type { CandidateExplanations } from "@/lib/recommendation-contract";
import styles from "./recommendation-score.module.css";

export function CandidateExplanation({ candidate, explanations }: { candidate: Candidate; explanations?: CandidateExplanations }) {
  const narrative = explanations?.items.find(item => item.memberId === candidate.member.id);
  if (narrative) return <section className={styles.narrative} aria-label={`Penjelasan untuk ${candidate.member.name}`}>
    <h3>Ringkasan penjelasan <span>AI</span></h3>
    <p>{narrative.summary}</p>
    <details className="disclosure"><summary>Bukti yang digunakan</summary><ul>
      {narrative.reasonIndexes.map(index => <li key={`r${index}`}>{candidate.reasons[index]}</li>)}
      {narrative.cautionIndexes.map(index => <li key={`c${index}`}>{candidate.cautions[index]}</li>)}
    </ul></details>
  </section>;
  if (!explanations) return null;
  return <p className={styles.narrativeStatus} role="status">{explanations.status === "pending" ? "Ringkasan sedang disiapkan. Alasan perhitungan sudah tersedia di bawah." : "Ringkasan belum tersedia. Gunakan alasan perhitungan di bawah untuk membandingkan penerima."}</p>;
}
