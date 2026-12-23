import { useNavigate, useLocation } from "react-router-dom";
import { PageShell } from "../components/ui";
import { OrderTypeSelector } from "../components/OrderTypeSelector";
import type { OrderType } from "../types";
import { saveDraft } from "../orderDraft";
import { theme } from "../theme";
import bg from "../assets/menumate-bg.webp";

// Tall phone screens crop the sides of the image, so show its corners at the top and bottom
const mobileDecor = `
  .order-bg { position: relative; isolation: isolate; }
  @media (orientation: portrait) {
    .order-bg::before, .order-bg::after {
      content: "";
      position: absolute;
      left: 0;
      right: 0;
      height: 24%;
      z-index: -1;
      background: url(${bg}) no-repeat;
      background-size: 220% auto;
    }
    .order-bg::before {
      top: 0;
      background-position: left top;
      -webkit-mask-image: linear-gradient(to bottom, black 55%, transparent);
      mask-image: linear-gradient(to bottom, black 55%, transparent);
    }
    .order-bg::after {
      bottom: 0;
      background-position: right bottom;
      -webkit-mask-image: linear-gradient(to top, black 55%, transparent);
      mask-image: linear-gradient(to top, black 55%, transparent);
    }
  }
`;

export default function OrderTypePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const tableFromQr = location.state?.tableNumber || null;

  const handleSelect = (orderType: OrderType) => {
    saveDraft(tableFromQr ? { orderType, tableNumber: String(tableFromQr) } : { orderType });
    navigate("/menu", { state: { orderType, tableNumber: tableFromQr } });
  };

  return (
    <PageShell>
      <style>{mobileDecor}</style>
      {/* same background image as the landing page */}
      <div
        className="order-bg"
        style={{
          minHeight: "100svh",
          backgroundColor: theme.colors.bg,
          backgroundImage: `url(${bg})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          paddingBottom: 40,
          boxSizing: "border-box",
        }}
      >
        <OrderTypeSelector onSelect={handleSelect} />
      </div>
    </PageShell>
  );
}