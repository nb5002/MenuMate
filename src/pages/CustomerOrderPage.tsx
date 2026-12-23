import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { getAllMenuItems } from "../api/menuApi";
import { createOrder } from "../api/ordersApi";
import type { MenuItem, OrderType } from "../types";
import { theme } from "../theme";
import { PageShell, TopBar, Card, Button, Input, Badge } from "../components/ui";
import { OrderTypeSelector } from "../components/OrderTypeSelector";
import { DessertPopup } from "../components/DessertPopup";
import { loadDraft, saveDraft, clearDraft } from "../orderDraft";
import { MAX_TABLES, getTableError } from "../tableConfig";

// The same - / number / + control is used on the cards and in the review pop-up
function QuantityControl({ value, onMinus, onPlus }: { value: number; onMinus: () => void; onPlus: () => void }) {
  const buttonStyle = {
    width: 32,
    height: 32,
    borderRadius: theme.radius.sm,
    border: `1px solid ${theme.colors.border}`,
    background: theme.colors.bgInput,
    color: theme.colors.text,
    cursor: "pointer",
    fontSize: 16,
  };

  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
      <button type="button" aria-label="Decrease" onClick={onMinus} style={buttonStyle}>−</button>
      <span style={{ minWidth: 24, textAlign: "center", fontWeight: 600 }}>{value}</span>
      <button type="button" aria-label="Increase" onClick={onPlus} style={buttonStyle}>+</button>
    </div>
  );
}

export default function CustomerOrderPage() {
  const [draft] = useState(loadDraft); // what was saved before a refresh
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [quantities, setQuantities] = useState<Record<number, number>>(draft.quantities || {});
  const [customerName, setCustomerName] = useState(draft.customerName || "");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [showTypeSelector, setShowTypeSelector] = useState(false);
  const [showReview, setShowReview] = useState(draft.showReview || false); // is the review pop-up open?

  const [dessertId, setDessertId] = useState<number | null>(draft.dessertId ?? null);
  const [showDessert, setShowDessert] = useState(false); // is the dessert pop-up open?

  const [editing, setEditing] = useState(false); // +/- shown in the review pop-up?

  const navigate = useNavigate();
  const location = useLocation();

  const tableFromQr = location.state?.tableNumber || "";
  const [orderType, setOrderType] = useState<OrderType>(draft.orderType || location.state?.orderType || "dine_in");
  const [tableNumber, setTableNumber] = useState<string>(draft.tableNumber || String(tableFromQr));

  // Save the order every time something changes
  useEffect(() => {
    saveDraft({ orderType, tableNumber, customerName, quantities, showReview, dessertId });
  }, [orderType, tableNumber, customerName, quantities, showReview, dessertId]);

  useEffect(() => {
    async function fetchMenu() {
      const response = await getAllMenuItems();
      setMenuItems(response.data.filter((item) => item.isAvailable));
    }
    fetchMenu();
  }, []);

  // Checked on every keystroke, but stays quiet while the field is empty
  const tableError = orderType === "dine_in" && tableNumber ? getTableError(tableNumber) : "";

  const handleQuantityChange = (menuItemId: number, value: number) => {
    setQuantities((prev) => ({ ...prev, [menuItemId]: value }));
  };

  // Desserts are the menu items the Admin put in the "Dessert" category
  const desserts = menuItems.filter((item) => item.category.trim().toLowerCase().startsWith("dessert"));
  const chosenDessert = desserts.find((item) => item.id === dessertId);

  // Quantity on the card, plus one if it was chosen in the dessert pop-up
  const quantityOf = (item: MenuItem) => (quantities[item.id] || 0) + (item.id === chosenDessert?.id ? 1 : 0);

  const selectedItems = menuItems
    .filter((item) => quantityOf(item) > 0)
    .map((item) => ({ item, quantity: quantityOf(item) }));

  const closeReview = () => {
    setShowReview(false);
    setEditing(false);
  };

  const decreaseInReview = (item: MenuItem) => {
    // removing the very last piece closes the pop-up
    if (selectedItems.length === 1 && quantityOf(item) === 1) closeReview();

    const onCard = quantities[item.id] || 0;
    if (onCard > 0) handleQuantityChange(item.id, onCard - 1);
    else setDessertId(null); // it only came from the dessert pop-up
  };

  // NEW: runs when "Submit Order" is clicked. Checks the form, then opens the review pop-up.
  const handleReview = () => {
    setMessage("");

    if (!customerName.trim()) {
      setMessage("Please fill in your name.");
      return;
    }

    if (orderType === "dine_in" && !tableNumber.trim()) {
      setMessage("Please fill in your table number.");
      return;
    }

    if (orderType === "dine_in" && getTableError(tableNumber)) {
      setMessage(getTableError(tableNumber));
      return;
    }

    if (!menuItems.some((item) => (quantities[item.id] || 0) > 0)) {
      setMessage("Please select at least one item.");
      return;
    }

    // No desserts on the menu? Skip straight to the review.
    if (desserts.length > 0) setShowDessert(true);
    else setShowReview(true);
  };

  // CHANGED: this used to be handleSubmit. It now runs only when "Confirm Order" is clicked.
  const handleConfirm = async () => {
    // Check again: the review pop-up can be restored after a refresh
    if (orderType === "dine_in" && getTableError(tableNumber)) {
      setShowReview(false);
      setMessage(getTableError(tableNumber));
      return;
    }

    const items = selectedItems.map(({ item, quantity }) => ({
      menuItemId: item.id,
      quantity,
    }));

    setSubmitting(true);
    try {
      const response = await createOrder({
        customerName,
        orderType,
        tableNumber: orderType === "dine_in" ? Number(tableNumber) : null,
        items,
      });
      clearDraft(); // order sent, so start fresh next time
      navigate(`/order-confirmation/${response.data.orderId}`);
    } catch (err) {
      setShowReview(false);
      setMessage("Failed to place order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const total = selectedItems.reduce((sum, { item, quantity }) => sum + quantity * item.price, 0);

  // Inline "Change order type" view — items and name stay intact underneath
  if (showTypeSelector) {
    return (
      <PageShell>
        <TopBar
          title="Change Order Type"
          right={
            <Button variant="secondary" onClick={() => setShowTypeSelector(false)}>
              ← Back
            </Button>
          }
        />
        <OrderTypeSelector
          onSelect={(type) => {
            setOrderType(type);
            setShowTypeSelector(false);
          }}
        />
      </PageShell>
    );
  }

  return (
    <PageShell>
      <TopBar title="Place an Order" right={<Button variant="secondary" onClick={() => navigate("/menu")}>← Back to Menu</Button>} />

      <div style={{ padding: "24px 16px", maxWidth: 900, margin: "0 auto" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
          <Badge
            text={orderType === "dine_in" ? "🍴 Dine In" : "🛍️ Take Out"}
            color={theme.colors.accent}
          />
          <span
            onClick={() => setShowTypeSelector(true)}
            style={{
              textDecoration: "underline",
              cursor: "pointer",
              color: theme.colors.textMuted,
              fontSize: 13,
            }}
          >
            Change
          </span>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginBottom: 24 }}>
          <div style={{ flex: "1 1 220px" }}>
            <Input placeholder="Your Name" value={customerName} onChange={setCustomerName} />
          </div>
          {orderType === "dine_in" && (
            <div style={{ flex: "1 1 120px" }}>
              <Input
                placeholder={`Table # (1-${MAX_TABLES})`}
                type="number"
                value={tableNumber}
                onChange={(value) => {
                  setTableNumber(value);
                  setMessage("");
                }}
              />
              {tableError && (
                <p style={{ margin: "6px 0 0", fontSize: 13, color: theme.colors.danger }}>{tableError}</p>
              )}
            </div>
          )}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 16 }}>
          {menuItems.map((item) => (
            <Card key={item.id}>
               <div
                style={{
                  width: "100%",
                  height: 120,
                  borderRadius: theme.radius.sm,
                  marginBottom: 10,
                  background:
                    item.imageUrl && item.imageUrl !== "string" && item.imageUrl !== "?"
                      ? `url(${item.imageUrl}) center/cover`
                      : theme.colors.bgInput,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: theme.colors.textFaint,
                  fontSize: 12,
                }}
              >
                {!(item.imageUrl && item.imageUrl !== "string" && item.imageUrl !== "?") && "No Image"}
              </div>

              
              <h3 style={{ margin: "0 0 8px", fontSize: 15 }}>{item.name}</h3>
              <p style={{ margin: "0 0 10px", color: theme.colors.accent, fontWeight: 600 }}>₱{item.price}</p>
              <QuantityControl
                value={quantities[item.id] || 0}
                onMinus={() => handleQuantityChange(item.id, Math.max(0, (quantities[item.id] || 0) - 1))}
                onPlus={() => handleQuantityChange(item.id, (quantities[item.id] || 0) + 1)}
              />
            </Card>
          ))}
        </div>

        <div style={{ marginTop: 24, fontSize: 18 }}>
          <strong>Order Total: ₱{total}</strong>
        </div>

        {message && <p style={{ marginTop: 12, color: theme.colors.danger }}>{message}</p>}

        {/* CHANGED: the button now opens the review pop-up instead of sending the order */}
        <Button onClick={handleReview} disabled={submitting} style={{ marginTop: 16, width: "100%", maxWidth: 300 }}>
          Submit Order
        </Button>
      </div>

      {showDessert && (
        <DessertPopup
          desserts={desserts}
          selectedId={chosenDessert?.id ?? null}
          onSelect={setDessertId}
          onBack={() => setShowDessert(false)}
          onContinue={() => {
            setShowDessert(false);
            setShowReview(true);
          }}
        />
      )}

      {/* NEW: the review pop-up */}
      {showReview && selectedItems.length > 0 && (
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
              <h2
                style={{
                  fontFamily: theme.font.heading,
                  color: theme.colors.text,
                  fontSize: 22,
                  margin: "0 0 6px",
                }}
              >
                Review Your Order
              </h2>
              <p style={{ margin: "0 0 16px", fontSize: 13, color: theme.colors.textMuted }}>
                Please check your details before submitting.
              </p>

              <div style={{ fontSize: 14, marginBottom: 12, lineHeight: 1.8 }}>
                <div>
                  <span style={{ color: theme.colors.textMuted }}>Name: </span>
                  <strong>{customerName}</strong>
                </div>
                <div>
                  <span style={{ color: theme.colors.textMuted }}>Order type: </span>
                  <strong>{orderType === "dine_in" ? "Dine In" : "Take Out"}</strong>
                </div>
                {orderType === "dine_in" && (
                  <div>
                    <span style={{ color: theme.colors.textMuted }}>Table: </span>
                    <strong>{tableNumber}</strong>
                  </div>
                )}
              </div>

              <hr style={{ border: "none", borderTop: `1px solid ${theme.colors.border}`, margin: "12px 0" }} />

              {selectedItems.map(({ item, quantity }) => (
                <div
                  key={item.id}
                  style={{
                    padding: "8px 0",
                    borderBottom: `1px solid ${theme.colors.border}`,
                    fontSize: 14,
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                    <span>
                      {!editing && `${quantity}x `}
                      <span style={{ fontWeight: 600 }}>{item.name}</span>
                    </span>
                    <span>₱{(item.price * quantity).toFixed(2)}</span>
                  </div>

                  {editing && (
                    <div style={{ width: 130, marginTop: 8 }}>
                      <QuantityControl
                        value={quantity}
                        onMinus={() => decreaseInReview(item)}
                        onPlus={() => handleQuantityChange(item.id, (quantities[item.id] || 0) + 1)}
                      />
                    </div>
                  )}
                </div>
              ))}

              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 14 }}>
                <strong>Total</strong>
                <strong style={{ color: theme.colors.accent, fontSize: 18 }}>₱{total.toFixed(2)}</strong>
              </div>

              <div style={{ display: "flex", gap: 12, marginTop: 20 }}>
                <Button
                  variant="secondary"
                  onClick={() => setEditing(!editing)}
                  disabled={submitting}
                  style={{ flex: 1 }}
                >
                  {editing ? "Done Editing" : "Edit Order"}
                </Button>
                <Button onClick={handleConfirm} disabled={submitting} style={{ flex: 1 }}>
                  {submitting ? "Placing Order..." : "Confirm Order"}
                </Button>
              </div>

              <Button variant="ghost" onClick={closeReview} disabled={submitting} style={{ width: "100%", marginTop: 8 }}>
                ← Add more items
              </Button>
            </Card>
          </div>
        </div>
      )}
    </PageShell>
  );
}