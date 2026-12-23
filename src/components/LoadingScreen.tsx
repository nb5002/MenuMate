import { theme } from "../theme";

export function LoadingScreen({ message }: { message: string }) {
  return (
    <div
      role="status"
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 20,
        padding: 16,
        textAlign: "center",
      }}
    >
      <style>{"@keyframes spin { to { transform: rotate(360deg); } }"}</style>
      <div
        style={{
          width: "clamp(64px, 18vw, 88px)",
          aspectRatio: "1",
          borderRadius: "50%",
          border: `7px solid ${theme.colors.border}`,
          borderTopColor: theme.colors.accent,
          animation: "spin 0.9s linear infinite",
        }}
      />
      <p style={{ margin: 0, fontSize: 18, color: theme.colors.textMuted }}>{message}</p>
    </div>
  );
}