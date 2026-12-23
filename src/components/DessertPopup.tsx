import type { MenuItem } from "../types";
import { theme } from "../theme";
import { Card, Button } from "./ui";

type Props = {
  desserts: MenuItem[];
  selectedId: number | null; // null means "None"
  onSelect: (id: number | null) => void;
  onContinue: () => void;
  onBack: () => void;
};

export function DessertPopup({ desserts, selectedId, onSelect, onContinue, onBack }: Props) {
  const options = [{ id: null, label: "None" }].concat(
    desserts.map((d) => ({ id: d.id as any, label: `${d.name} – ₱${d.price}` }))
  );

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0, 0, 0, 0.75)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
        zIndex: 1000,
      }}
    >
      <div style={{ width: "100%", maxWidth: 420, maxHeight: "90vh", overflowY: "auto" }}>
        <Card style={{ textAlign: "left" }}>
          <h2 style={{ fontFamily: theme.font.heading, fontSize: 22, margin: "0 0 6px" }}>Add a Dessert?</h2>
          <p style={{ margin: "0 0 16px", fontSize: 13, color: theme.colors.textMuted }}>
            Pick one, or choose None to continue.
          </p>

          {options.map((option) => (
            <label
              key={option.label}
              style={{
                display: "flex",
                gap: 10,
                padding: 12,
                marginBottom: 8,
                cursor: "pointer",
                borderRadius: theme.radius.sm,
                border: `1px solid ${selectedId === option.id ? theme.colors.accent : theme.colors.border}`,
              }}
            >
              <input
                type="radio"
                name="dessert"
                checked={selectedId === option.id}
                onChange={() => onSelect(option.id)}
                style={{ accentColor: theme.colors.accent }}
              />
              {option.label}
            </label>
          ))}

          <div style={{ display: "flex", gap: 12, marginTop: 16 }}>
            <Button variant="secondary" onClick={onBack} style={{ flex: 1 }}>Back</Button>
            <Button onClick={onContinue} style={{ flex: 1 }}>Continue</Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
