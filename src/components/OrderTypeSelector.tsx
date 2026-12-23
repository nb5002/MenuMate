import type { CSSProperties } from "react";
import { theme } from "../theme";
import type { OrderType } from "../types";

// color = main accent, tint = the same color as RGB, for see-through effects
const options: { type: OrderType; icon: string; title: string; text: string; color: string; tint: string }[] = [
  { type: "dine_in", icon: "🍴", title: "Dine In", text: "Eat here at your table", color: "#d4a24c", tint: "212, 162, 76" },
  { type: "takeout", icon: "🛍️", title: "Take Out", text: "Pick up and go", color: "#d9774b", tint: "217, 119, 75" },
];

const styles = `
  .order-option {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 20px;
    text-align: left;
    cursor: pointer;
    font-family: inherit;
    color: ${theme.colors.text};
    background: linear-gradient(135deg, rgba(var(--tint), 0.22), ${theme.colors.bgCard} 70%);
    border: 1px solid rgba(var(--tint), 0.55);
    border-radius: ${theme.radius.lg};
    box-shadow: ${theme.shadow.card};
    transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease, background 0.2s ease;
  }
  @media (hover: hover) {
    .order-option:hover {
      transform: translateY(-3px);
      border-color: var(--color);
      box-shadow: 0 10px 28px rgba(var(--tint), 0.3);
    }
  }
  .order-option:focus-visible { outline: 3px solid var(--color); outline-offset: 3px; }
  .order-option:active {
    transform: scale(0.98);
    border-color: var(--color);
    background: rgba(var(--tint), 0.3);
  }
`;

export function OrderTypeSelector({ onSelect }: { onSelect: (type: OrderType) => void }) {
  return (
    <div>
      <style>{styles}</style>

      <div style={{ textAlign: "center", padding: "40px 16px 24px" }}>
        <h1 style={{ color: theme.colors.accent, fontSize: 32, margin: 0, fontFamily: theme.font.heading }}>
          How would you like to eat?
        </h1>
        <p style={{ color: theme.colors.textMuted, fontStyle: "italic", marginTop: 8 }}>
          Choose your dining preference to get started.
        </p>
      </div>

      <div style={{ maxWidth: 500, margin: "0 auto", padding: "0 16px", display: "flex", flexDirection: "column", gap: 16 }}>
        {options.map((option) => (
          <button
            key={option.type}
            type="button"
            className="order-option"
            onClick={() => onSelect(option.type)}
            style={{ "--color": option.color, "--tint": option.tint } as CSSProperties}
          >
            <span
              style={{
                width: 52,
                height: 52,
                flexShrink: 0,
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 24,
                background: `rgba(${option.tint}, 0.25)`,
              }}
            >
              {option.icon}
            </span>

            <span style={{ flex: 1 }}>
              <span style={{ display: "block", fontSize: 18, fontWeight: 700, color: option.color }}>{option.title}</span>
              <span style={{ display: "block", marginTop: 4, color: theme.colors.textMuted }}>{option.text}</span>
            </span>

            <span style={{ color: option.color, fontSize: 20 }}>→</span>
          </button>
        ))}
      </div>
    </div>
  );
}