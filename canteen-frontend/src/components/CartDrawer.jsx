import {
  Drawer,
  Box,
  Typography,
  IconButton,
  Button,
  Divider,
  Paper,
  Chip,
  Tooltip,
} from "@mui/material";
import {
  Close as CloseIcon,
  Add as AddIcon,
  Remove as RemoveIcon,
  Delete as DeleteIcon,
  ShoppingCart as ShoppingCartIcon,
  ConfirmationNumber as ConfirmationNumberIcon,
  RemoveShoppingCart as ClearCartIcon,
} from "@mui/icons-material";

// Import Local Default Images for thumbnails
import chickenBiryaniImg from "../assets/chicken-biryani.jpg";

function CartDrawer({
  open = false,
  onClose,
  cart = [],
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onCheckout,
}) {
  const totalItemsCount = cart.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);
  const itemsTotal = cart.reduce((sum, item) => sum + (Number(item.price) || 0) * (Number(item.quantity) || 1), 0);

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          width: { xs: "100%", sm: 420 },
          bgcolor: "#FFF8F5",
          display: "flex",
          flexDirection: "column",
        },
      }}
    >
      {/* Drawer Header */}
      <Box
        sx={{
          p: 2.5,
          bgcolor: "#FFFFFF",
          borderBottom: "1px solid #FFE4DD",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Box display="flex" alignItems="center" gap={1.5}>
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: "12px",
              bgcolor: "#FFF0EB",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <ShoppingCartIcon sx={{ color: "#E23744", fontSize: 22 }} />
          </Box>
          <Box>
            <Typography variant="h6" fontWeight="800" sx={{ color: "#1C1C1C", lineHeight: 1.1 }}>
              Shopping Cart
            </Typography>
            <Typography variant="caption" sx={{ color: "#696969", fontWeight: "600" }}>
              {totalItemsCount} {totalItemsCount === 1 ? "item" : "items"} selected
            </Typography>
          </Box>
        </Box>

        <Box display="flex" alignItems="center" gap={1}>
          {cart.length > 0 && (
            <Tooltip title="Clear Cart">
              <IconButton size="small" onClick={onClearCart} sx={{ color: "#696969" }}>
                <ClearCartIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          )}
          <IconButton onClick={onClose} sx={{ color: "#1C1C1C" }}>
            <CloseIcon />
          </IconButton>
        </Box>
      </Box>

      {/* Cart Content Body */}
      <Box sx={{ flexGrow: 1, overflowY: "auto", p: 2.5, display: "flex", flexDirection: "column", gap: 2 }}>
        {cart.length > 0 ? (
          cart.map((item) => {
            const itemQty = Number(item.quantity) || 1;
            const itemPrice = Number(item.price) || 0;
            const subtotal = itemPrice * itemQty;

            return (
              <Paper
                key={item.id || item.itemName || item.name}
                elevation={0}
                sx={{
                  p: 2,
                  borderRadius: "18px",
                  bgcolor: "#FFFFFF",
                  border: "1px solid #FFE4DD",
                  display: "flex",
                  gap: 2,
                  alignItems: "center",
                  boxShadow: "0 6px 18px rgba(226, 55, 68, 0.04)",
                }}
              >
                {/* 50x50 Food Thumbnail */}
                <Box
                  component="img"
                  src={item.image || chickenBiryaniImg}
                  alt={item.name || item.itemName}
                  sx={{
                    width: 56,
                    height: 56,
                    borderRadius: "14px",
                    objectFit: "cover",
                    flexShrink: 0,
                    boxShadow: "0 4px 10px rgba(0,0,0,0.08)",
                  }}
                />

                {/* Info & Quantity Stepper */}
                <Box flexGrow={1}>
                  <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                    <Typography variant="subtitle2" fontWeight="800" sx={{ color: "#1C1C1C", lineHeight: 1.2 }}>
                      {item.name || item.itemName}
                    </Typography>
                    <IconButton
                      size="small"
                      onClick={() => onRemoveItem(item.id || item.name || item.itemName)}
                      sx={{ color: "#E23744", p: 0.3 }}
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Box>

                  <Typography variant="caption" color="text.secondary" fontWeight="600" display="block" sx={{ mb: 1 }}>
                    ₹{itemPrice} per item
                  </Typography>

                  <Box display="flex" justifyContent="space-between" alignItems="center">
                    {/* Quantity Stepper */}
                    <Box
                      display="flex"
                      alignItems="center"
                      bgcolor="#FFF0EB"
                      borderRadius="16px"
                      px={0.5}
                      py={0.2}
                      border="1px solid #FFD8CC"
                    >
                      <IconButton
                        size="small"
                        onClick={() => onUpdateQty(item.id || item.name || item.itemName, -1)}
                        sx={{ color: "#E23744", p: 0.3 }}
                      >
                        <RemoveIcon fontSize="small" />
                      </IconButton>
                      <Typography fontWeight="800" sx={{ px: 1, fontSize: "0.85rem", color: "#1C1C1C" }}>
                        {itemQty}
                      </Typography>
                      <IconButton
                        size="small"
                        onClick={() => onUpdateQty(item.id || item.name || item.itemName, 1)}
                        sx={{ color: "#E23744", p: 0.3 }}
                      >
                        <AddIcon fontSize="small" />
                      </IconButton>
                    </Box>

                    {/* Item Subtotal */}
                    <Typography variant="subtitle1" fontWeight="800" sx={{ color: "#E23744" }}>
                      ₹{subtotal.toFixed(2)}
                    </Typography>
                  </Box>
                </Box>
              </Paper>
            );
          })
        ) : (
          /* EMPTY CART VIEW */
          <Box
            sx={{
              flexGrow: 1,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center",
              py: 8,
              px: 3,
            }}
          >
            <Box
              sx={{
                width: 90,
                height: 90,
                borderRadius: "50%",
                bgcolor: "#FFF0EB",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                mb: 2,
              }}
            >
              <ShoppingCartIcon sx={{ fontSize: 48, color: "#FF6B35" }} />
            </Box>
            <Typography variant="h6" fontWeight="800" sx={{ color: "#1C1C1C", mb: 0.5 }}>
              Your cart is empty
            </Typography>
            <Typography variant="body2" color="text.secondary" fontWeight="500" sx={{ maxWidth: 260 }}>
              Add delicious food from today's menu to generate your canteen token.
            </Typography>
          </Box>
        )}
      </Box>

      {/* Cart Footer & Order Summary */}
      {cart.length > 0 && (
        <Box
          sx={{
            p: 2.5,
            bgcolor: "#FFFFFF",
            borderTop: "1px solid #FFE4DD",
            boxShadow: "0 -6px 20px rgba(0,0,0,0.04)",
          }}
        >
          <Box sx={{ mb: 2 }}>
            <Box display="flex" justifyContent="space-between" mb={0.8}>
              <Typography variant="body2" color="text.secondary" fontWeight="600">
                Items Total ({totalItemsCount})
              </Typography>
              <Typography variant="body2" fontWeight="700">
                ₹{itemsTotal.toFixed(2)}
              </Typography>
            </Box>

            <Divider sx={{ my: 1, borderColor: "#FFE4DD" }} />

            <Box display="flex" justifyContent="space-between" alignItems="center">
              <Typography variant="subtitle1" fontWeight="800" sx={{ color: "#1C1C1C" }}>
                Grand Total
              </Typography>
              <Typography variant="h5" fontWeight="900" sx={{ color: "#E23744" }}>
                ₹{itemsTotal.toFixed(2)}
              </Typography>
            </Box>
          </Box>

          {/* Checkout CTA */}
          <Button
            fullWidth
            variant="contained"
            size="large"
            onClick={onCheckout}
            startIcon={<ConfirmationNumberIcon />}
            sx={{
              py: 1.4,
              borderRadius: "16px",
              background: "linear-gradient(135deg, #E23744 0%, #FF6B35 100%)",
              fontWeight: "800",
              fontSize: "1rem",
              boxShadow: "0 8px 24px rgba(226, 55, 68, 0.3)",
            }}
          >
            Generate Food Token
          </Button>
        </Box>
      )}
    </Drawer>
  );
}

export default CartDrawer;
