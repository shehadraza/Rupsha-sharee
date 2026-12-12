
import styles from "./offer-ticker.module.css";

const messages = [
  "Woven by hand, worn for a lifetime",
  "THE RACK — Browse the full rail of silks",
  "BRIDAL — Heirloom bridal silks for the day that matters",
  "THE LOOMS — Handwoven in Kanchipuram, one saree at a time",
  "TRY THE LOOK — Eight Kanjivaram looks, styled head to toe",
  "PURE ZARI — Silver-core zari woven into every temple border",
];

export default function OfferTicker() {
  return (
    <div className={styles.ticker}>
      <div className={styles.trackArea}>
        <div className={styles.track}>
          {[0, 1].map((copy) => (
            <div
              className={styles.messageGroup}
              key={copy}
              aria-hidden={copy === 1}
            >
              {messages.map((message) => {
                const [heading, ...rest] = message.split(" — ");

                return (
                  <span className={styles.message} key={message}>
                    {rest.length > 0 ? (
                      <>
                        <strong>{heading}</strong>
                        <span>{rest.join(" — ")}</span>
                      </>
                    ) : (
                      <span>{message}</span>
                    )}
                    <b className={styles.diamond}>◆</b>
                  </span>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <div className={styles.credit}>
        Developed by <strong>Shehad Raza</strong>
        <span> · RUPSHA Demo Project</span>
      </div>
    </div>
  );
}
