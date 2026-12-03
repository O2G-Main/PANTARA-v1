import type { Factors } from "@/lib/engine/score";
import type { Weights } from "@/lib/demo/types";
import { percent, number } from "@/lib/format";
import { MATCH_FACTORS } from "@/lib/recommendation-presentation";
import styles from "./recommendation-score.module.css";

export function RecommendationScore({ value, inverse = false }: { value: number; inverse?: boolean }) {
  return <div className={`${styles.score} ${inverse ? styles.inverse : ""}`}>
    <span>Kecocokan tugas</span><strong>{percent(value)}</strong>
  </div>;
}

export function RecommendationFactors({ factors, weights }: { factors: Factors; weights: Weights }) {
  return <div className={styles.explanation}>
    <p>Empat faktor mendukung kecocokan. Risiko benturan tenggat menjadi pengurang.</p>
    <dl className={styles.factors}>{MATCH_FACTORS.map(({ key, label, description, risk }) => <div key={key} className={risk ? styles.risk : undefined}>
      <dt>{label}</dt><dd><div className={styles.rating}><strong>{percent(factors[key])}</strong><span>{risk ? "Bobot pengurang" : "Bobot"} {percent(weights[key])}</span></div>
      <div className={styles.bar} aria-hidden="true"><span style={{ width: `${factors[key] * 100}%` }} /></div>
      <p>{description}</p></dd>
    </div>)}</dl>
    <p className={styles.note}>Persentase kecocokan membantu membandingkan penerima untuk tugas ini. Angka ini bukan peluang keberhasilan atau penilaian kinerja.</p>
  </div>;
}

export function RecommendationWeights({ weights, bonus = 0 }: { weights: Weights; bonus?: number }) {
  return <div className={styles.explanation}>
    <dl className={styles.weights}>{MATCH_FACTORS.map(({ key, label, risk }) => <div key={key}>
      <dt>{label}{risk && <span>Pengurang</span>}</dt><dd>{percent(weights[key])}</dd>
    </div>)}</dl>
    {bonus > 0 && <p>Anggota yang belum pernah menyelesaikan tugas sejenis mendapat bonus {number(bonus * 100)} poin pada skala kecocokan 0 sampai 100.</p>}
    <p className={styles.note}>Nilai tiap faktor dikalikan bobotnya, lalu dijumlahkan. Risiko mengurangi hasil. Bobot ini merupakan aturan awal yang perlu dikalibrasi dengan penggunaan nyata.</p>
  </div>;
}
