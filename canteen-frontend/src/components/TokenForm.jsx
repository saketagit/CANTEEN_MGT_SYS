import { useState, useEffect } from "react";
import {
  TextField,
  Button,
  MenuItem,
  Grid,
  Box,
  Typography,
  InputAdornment,
  IconButton,
  Tooltip,
  Dialog,
  DialogContent,
  Autocomplete,
  CircularProgress,
  Chip,
  Paper,
  Divider,
} from "@mui/material";
import {
  AutoAwesome as AutoAwesomeIcon,
  ConfirmationNumber as ConfirmationNumberIcon,
  Fastfood as FastfoodIcon,
  CurrencyRupee as CurrencyRupeeIcon,
  Numbers as NumbersIcon,
  Close as CloseIcon,
  Print as PrintIcon,
  PictureAsPdf as PdfIcon,
  CheckCircle as CheckCircleIcon,
  RestartAlt as ResetIcon,
  QrCode2 as QrCodeIcon,
  QrCodeScanner as BarcodeIcon,
  Restaurant as RestaurantLogoIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
} from "@mui/icons-material";
import api from "../services/api";

// Import Local Food Images
import chickenBiryaniImg from "../assets/chicken-biryani.jpg";
import muttonBiryaniImg from "../assets/mutton-biryani.jpg";
import vegFriedRiceImg from "../assets/veg-friedrice.jpg";
import chickenFriedRiceImg from "../assets/chicken-friedrice.jpg";
import eggFriedRiceImg from "../assets/Egg-friedrice.jpg";
import vegNoodlesImg from "../assets/veg-noodles.png";
import chickenNoodlesImg from "../assets/chicken-noodles.jpg";
import curdRiceImg from "../assets/curd-rice.jpg";

const LOCAL_MENU_ITEMS = [
  { itemCode: "CB101", itemName: "Chicken Biryani", category: "Biryani", price: 220, type: "non-veg", image: chickenBiryaniImg },
  { itemCode: "MB102", itemName: "Mutton Biryani", category: "Biryani", price: 280, type: "non-veg", image: muttonBiryaniImg },
  { itemCode: "VFR103", itemName: "Veg Fried Rice", category: "Rice", price: 140, type: "veg", image: vegFriedRiceImg },
  { itemCode: "CFR104", itemName: "Chicken Fried Rice", category: "Rice", price: 170, type: "non-veg", image: chickenFriedRiceImg },
  { itemCode: "EFR105", itemName: "Egg Fried Rice", category: "Rice", price: 150, type: "non-veg", image: eggFriedRiceImg },
  { itemCode: "VN106", itemName: "Veg Noodles", category: "Noodles", price: 130, type: "veg", image: vegNoodlesImg },
  { itemCode: "CN107", itemName: "Chicken Noodles", category: "Noodles", price: 160, type: "non-veg", image: chickenNoodlesImg },
  { itemCode: "CR108", itemName: "Curd Rice", category: "Rice", price: 90, type: "veg", image: curdRiceImg },
  { itemCode: "CM109", itemName: "Chicken Meals", category: "Meals", price: 180, type: "non-veg", image: chickenFriedRiceImg },
  { itemCode: "VM110", itemName: "Veg Meals", category: "Meals", price: 120, type: "veg", image: vegFriedRiceImg },
];

function TokenForm({
  open = false,
  onClose,
  fetchTokens,
  editToken,
  setEditToken,
  preSelectedItem = null,
  tokens = [],
  showNotification,
}) {
  const [menuItems, setMenuItems] = useState(LOCAL_MENU_ITEMS);
  const [loadingMenu, setLoadingMenu] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [tokenNo, setTokenNo] = useState("");
  const [status, setStatus] = useState("Pending");
  const [itemRows, setItemRows] = useState([
    { id: 1, itemName: "", price: "", quantity: "1" },
  ]);

  const [errors, setErrors] = useState({});

  // Helper to get image for a dish name
  const getItemImage = (name) => {
    if (!name) return chickenBiryaniImg;
    const found = menuItems.find(
      (m) => m.itemName.toLowerCase() === name.toLowerCase()
    );
    return found?.image || chickenBiryaniImg;
  };

  // Calculate next auto token number
  const autoNextTokenNo = () => {
    if (!tokens || tokens.length === 0) return 101;
    const maxToken = Math.max(...tokens.map((t) => Number(t.tokenNo) || 0));
    return maxToken > 0 ? maxToken + 1 : 101;
  };

  // Fetch Menu items from GET /api/menu and merge image mappings
  const fetchMenuItems = async () => {
    setLoadingMenu(true);
    try {
      const response = await api.get("/menu");
      if (response.data && response.data.length > 0) {
        const merged = response.data.map((bItem) => {
          const matchedLocal = LOCAL_MENU_ITEMS.find(
            (l) => l.itemName.toLowerCase() === bItem.itemName.toLowerCase()
          );
          return {
            ...bItem,
            image: matchedLocal ? matchedLocal.image : chickenBiryaniImg,
            category: bItem.category || (matchedLocal ? matchedLocal.category : "General"),
          };
        });

        // Ensure all target items exist in menuItems list
        LOCAL_MENU_ITEMS.forEach((local) => {
          if (!merged.some((m) => m.itemName.toLowerCase() === local.itemName.toLowerCase())) {
            merged.push(local);
          }
        });

        setMenuItems(merged);
      } else {
        setMenuItems(LOCAL_MENU_ITEMS);
      }
    } catch (error) {
      console.error("Error fetching menu items:", error);
      setMenuItems(LOCAL_MENU_ITEMS);
    } finally {
      setLoadingMenu(false);
    }
  };

  useEffect(() => {
    if (open) {
      fetchMenuItems();
    }
  }, [open]);

  // Sync form state when editToken or preSelectedItem changes or dialog opens
  useEffect(() => {
    if (editToken) {
      setTokenNo(editToken.tokenNo || "");
      setStatus(editToken.status || "Pending");

      if (Array.isArray(editToken.items) && editToken.items.length > 0) {
        setItemRows(
          editToken.items.map((it, idx) => ({
            id: Date.now() + idx,
            itemName: it.itemName || "",
            price: it.price !== undefined ? String(it.price) : "",
            quantity: it.quantity !== undefined ? String(it.quantity) : "1",
          }))
        );
      } else if (editToken.itemName) {
        setItemRows([
          {
            id: Date.now(),
            itemName: editToken.itemName,
            price: editToken.price !== undefined ? String(editToken.price) : "",
            quantity: editToken.quantity !== undefined ? String(editToken.quantity) : "1",
          },
        ]);
      } else {
        setItemRows([
          { id: Date.now(), itemName: "", price: "", quantity: "1" },
        ]);
      }
      setPreviewOpen(false);
    } else {
      setTokenNo(autoNextTokenNo());
      setStatus("Pending");
      if (preSelectedItem) {
        setItemRows([
          {
            id: Date.now(),
            itemName: preSelectedItem.name || preSelectedItem.itemName || "",
            price: preSelectedItem.price ? String(preSelectedItem.price) : "",
            quantity: "1",
          },
        ]);
      } else {
        setItemRows([
          { id: Date.now(), itemName: "", price: "", quantity: "1" },
        ]);
      }
      setPreviewOpen(false);
    }
    setErrors({});
  }, [editToken, preSelectedItem, tokens.length, open]);

  // Add a new empty item row
  const handleAddItemRow = () => {
    setItemRows((prev) => [
      ...prev,
      { id: Date.now() + Math.random(), itemName: "", price: "", quantity: "1" },
    ]);
  };

  // Remove an item row
  const handleRemoveItemRow = (id) => {
    if (itemRows.length <= 1) return;
    setItemRows((prev) => prev.filter((row) => row.id !== id));
  };

  // Update item row fields
  const handleItemRowChange = (id, field, value) => {
    setItemRows((prevRows) =>
      prevRows.map((row) => {
        if (row.id !== id) return row;
        if (field === "itemName") {
          const matched = menuItems.find(
            (m) => m.itemName.toLowerCase() === (value || "").toLowerCase()
          );
          return {
            ...row,
            itemName: value,
            price: matched ? String(matched.price) : row.price,
          };
        }
        return { ...row, [field]: value };
      })
    );

    if (errors[`row_${id}`]) {
      setErrors((prev) => ({ ...prev, [`row_${id}`]: "" }));
    }
  };

  // Calculate Grand Total across all rows
  const calculateGrandTotal = () => {
    return itemRows
      .reduce((sum, row) => {
        const price = Number(row.price) || 0;
        const qty = Number(row.quantity) || 0;
        return sum + price * qty;
      }, 0)
      .toFixed(2);
  };

  const validate = () => {
    const newErrors = {};
    if (!tokenNo) newErrors.tokenNo = "Token Number is required";

    let hasValidRow = false;
    itemRows.forEach((row, idx) => {
      if (!row.itemName || !row.itemName.trim()) {
        newErrors[`row_${row.id}`] = `Item #${idx + 1}: Please select or enter an item name`;
      } else if (!row.price || Number(row.price) <= 0) {
        newErrors[`row_${row.id}`] = `Item #${idx + 1}: Valid price required`;
      } else if (!row.quantity || Number(row.quantity) <= 0) {
        newErrors[`row_${row.id}`] = `Item #${idx + 1}: Valid quantity required`;
      } else {
        hasValidRow = true;
      }
    });

    if (!hasValidRow && itemRows.length === 0) {
      newErrors.general = "At least one item is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleGenerateNextNo = () => {
    setTokenNo(autoNextTokenNo());
  };

  const handleResetForm = () => {
    setTokenNo(autoNextTokenNo());
    setStatus("Pending");
    setItemRows([
      { id: Date.now(), itemName: "", price: "", quantity: "1" },
    ]);
    setErrors({});
  };

  // Handle Generate Token: Send POST / PUT request to backend before showing receipt popup
  const handleGenerateToken = async () => {
    if (!validate()) return;
    setIsSaving(true);
    try {
      const formattedItems = itemRows.map((it) => {
        const p = Number(it.price) || 0;
        const q = Number(it.quantity) || 1;
        return {
          itemName: (it.itemName || "").trim(),
          price: p,
          quantity: q,
        };
      });

      // Request body strictly conforming to requirement:
      // { "tokenNo": Number, "items": [{ "itemName": "...", "price": Number, "quantity": Number }], "status": "Pending" }
      const payload = {
        tokenNo: Number(tokenNo),
        items: formattedItems,
        status: status || "Pending",
      };

      if (editToken) {
        await api.put(`/token/${editToken._id}`, payload);
        if (showNotification) showNotification("Token Updated Successfully", "success");
      } else {
        await api.post("/token", payload);
        if (showNotification) showNotification("Token Generated Successfully", "success");
      }

      // Refresh Token Records table & dashboard statistics
      if (fetchTokens) await fetchTokens();

      // Show receipt popup after successful POST/PUT
      setPreviewOpen(true);
    } catch (error) {
      console.error("Submit Error:", error);
      const errorMsg =
        error.response?.data?.message || error.message || "Failed to generate token";
      if (showNotification) {
        showNotification(errorMsg, "error");
      }
    } finally {
      setIsSaving(false);
    }
  };

  // Close receipt popup & reset form after viewing/printing receipt
  const handleDoneAndClose = () => {
    if (setEditToken) setEditToken(null);
    setTokenNo(autoNextTokenNo());
    setStatus("Pending");
    setItemRows([
      { id: Date.now(), itemName: "", price: "", quantity: "1" },
    ]);
    setErrors({});
    setPreviewOpen(false);
    if (onClose) onClose();
  };

  const handleCancel = () => {
    if (setEditToken) setEditToken(null);
    setTokenNo(autoNextTokenNo());
    setStatus("Pending");
    setItemRows([
      { id: Date.now(), itemName: "", price: "", quantity: "1" },
    ]);
    setErrors({});
    setPreviewOpen(false);
    if (onClose) onClose();
  };

  // Print Token Handler
  const handlePrintToken = () => {
    window.print();
  };

  // Format Date and Time for Receipt Preview
  const now = new Date();
  const receiptDateFormatted = now.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  const receiptTimeFormatted = now.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

  return (
    <>
      {/* Create / Edit Token Input Modal */}
      <Dialog
        open={open && !previewOpen}
        onClose={handleCancel}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: { borderRadius: "24px", overflow: "hidden", boxShadow: "0 20px 50px rgba(226, 55, 68, 0.18)" },
        }}
      >
        {/* Modal Header */}
        <Box sx={{ p: 2.5, px: 3, background: "linear-gradient(135deg, #E23744 0%, #FF6B35 100%)", color: "#FFFFFF" }}>
          <Box display="flex" alignItems="center" justifyContent="space-between">
            <Box display="flex" alignItems="center" gap={1.5}>
              <ConfirmationNumberIcon sx={{ fontSize: 28, color: "#FFFFFF" }} />
              <Typography variant="h6" fontWeight="800">
                {editToken ? `Edit Token #${tokenNo}` : "Generate Multi-Item Food Token"}
              </Typography>
            </Box>
            <IconButton onClick={handleCancel} sx={{ color: "#FFFFFF" }}>
              <CloseIcon />
            </IconButton>
          </Box>
        </Box>

        {/* Modal Content */}
        <DialogContent sx={{ p: 3.5, bgcolor: "#FFFFFF" }}>
          <Grid container spacing={3}>
            {/* Token Number */}
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Token Number"
                name="tokenNo"
                type="number"
                value={tokenNo}
                onChange={(e) => {
                  setTokenNo(e.target.value);
                  if (errors.tokenNo) setErrors((prev) => ({ ...prev, tokenNo: "" }));
                }}
                error={!!errors.tokenNo}
                helperText={errors.tokenNo}
                InputProps={{
                  sx: { borderRadius: "14px" },
                  startAdornment: (
                    <InputAdornment position="start">
                      <ConfirmationNumberIcon sx={{ color: "#E23744" }} />
                    </InputAdornment>
                  ),
                  endAdornment: !editToken && (
                    <InputAdornment position="end">
                      <Tooltip title="Auto Next Token #">
                        <IconButton onClick={handleGenerateNextNo} edge="end" sx={{ color: "#FF6B35" }}>
                          <AutoAwesomeIcon />
                        </IconButton>
                      </Tooltip>
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>

            {/* Order Status */}
            <Grid item xs={12} sm={6}>
              <TextField
                select
                fullWidth
                label="Order Status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                InputProps={{ sx: { borderRadius: "14px" } }}
              >
                <MenuItem value="Pending">🕒 Pending</MenuItem>
                <MenuItem value="Served">✅ Served</MenuItem>
              </TextField>
            </Grid>

            {/* MULTI-ITEM FOOD ROWS HEADER */}
            <Grid item xs={12}>
              <Box display="flex" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                <Typography variant="subtitle1" fontWeight="800" sx={{ color: "#1C1C1C" }}>
                  Selected Food Items ({itemRows.length})
                </Typography>
                <Typography variant="caption" sx={{ color: "#696969", fontWeight: "600" }}>
                  Add multiple items to a single token
                </Typography>
              </Box>
              <Divider sx={{ mb: 2, borderColor: "#FFE4DD" }} />

              {/* ITEM ROWS LIST */}
              <Box display="flex" flexDirection="column" gap={2}>
                {itemRows.map((row, index) => {
                  const selectedOption =
                    menuItems.find(
                      (m) => m.itemName.toLowerCase() === (row.itemName || "").toLowerCase()
                    ) || (row.itemName ? row.itemName : null);

                  const rowPrice = Number(row.price) || 0;
                  const rowQty = Number(row.quantity) || 0;
                  const rowSubtotal = (rowPrice * rowQty).toFixed(2);
                  const rowError = errors[`row_${row.id}`];

                  return (
                    <Paper
                      key={row.id}
                      elevation={0}
                      sx={{
                        p: 2,
                        borderRadius: "16px",
                        bgcolor: "#FFF8F5",
                        border: rowError ? "1.5px solid #E23744" : "1px solid #FFE4DD",
                        transition: "all 0.2s ease",
                      }}
                    >
                      <Grid container spacing={2} alignItems="center">
                        {/* Row Label / Item Index */}
                        <Grid item xs={12} sm={1.2} display="flex" alignItems="center">
                          <Chip
                            label={`Item ${index + 1}`}
                            size="small"
                            sx={{ fontWeight: "800", bgcolor: "#FFF0EB", color: "#E23744" }}
                          />
                        </Grid>

                        {/* Food Name (Autocomplete with Image, Name, Price) */}
                        <Grid item xs={12} sm={4.5}>
                          <Autocomplete
                            freeSolo
                            options={menuItems}
                            value={selectedOption}
                            onChange={(event, newValue) => {
                              if (typeof newValue === "string") {
                                handleItemRowChange(row.id, "itemName", newValue);
                              } else if (newValue && typeof newValue === "object") {
                                handleItemRowChange(row.id, "itemName", newValue.itemName);
                              } else {
                                handleItemRowChange(row.id, "itemName", "");
                              }
                            }}
                            onInputChange={(event, newInputValue, reason) => {
                              if (reason === "input") {
                                handleItemRowChange(row.id, "itemName", newInputValue);
                              }
                            }}
                            getOptionLabel={(option) => {
                              if (typeof option === "string") return option;
                              return option.itemName || "";
                            }}
                            filterOptions={(options, state) => {
                              const query = state.inputValue.trim().toLowerCase();
                              if (!query) return options;
                              return options.filter((item) =>
                                item.itemName.toLowerCase().includes(query)
                              );
                            }}
                            renderOption={(props, option) => (
                              <Box
                                component="li"
                                {...props}
                                key={option._id || option.itemCode || option.itemName}
                                sx={{
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "space-between",
                                  gap: 2,
                                  py: 1.2,
                                  px: 2,
                                  borderBottom: "1px solid #FFF0EB",
                                  "&:hover": { bgcolor: "#FFF0EB !important" },
                                }}
                              >
                                <Box display="flex" alignItems="center" gap={1.5}>
                                  <Box
                                    component="img"
                                    src={option.image || chickenBiryaniImg}
                                    alt={option.itemName}
                                    sx={{
                                      width: 44,
                                      height: 44,
                                      borderRadius: "10px",
                                      objectFit: "cover",
                                      flexShrink: 0,
                                    }}
                                  />
                                  <Typography variant="subtitle2" fontWeight="700" sx={{ color: "#1C1C1C" }}>
                                    {option.itemName}
                                  </Typography>
                                </Box>

                                <Typography variant="subtitle2" fontWeight="800" sx={{ color: "#E23744" }}>
                                  ₹{option.price}
                                </Typography>
                              </Box>
                            )}
                            renderInput={(params) => (
                              <TextField
                                {...params}
                                fullWidth
                                label="Food Name"
                                placeholder="Type 'c', 'v', 'm', 'e'..."
                                size="small"
                                InputProps={{
                                  ...params.InputProps,
                                  sx: { borderRadius: "12px", bgcolor: "#FFFFFF" },
                                  startAdornment: (
                                    <>
                                      <InputAdornment position="start">
                                        <FastfoodIcon sx={{ color: "#E23744", fontSize: 18 }} />
                                      </InputAdornment>
                                      {params.InputProps.startAdornment}
                                    </>
                                  ),
                                  endAdornment: (
                                    <>
                                      {loadingMenu ? <CircularProgress color="inherit" size={16} /> : null}
                                      {params.InputProps.endAdornment}
                                    </>
                                  ),
                                }}
                              />
                            )}
                          />
                        </Grid>

                        {/* Price (Readonly, Auto Filled) */}
                        <Grid item xs={6} sm={2}>
                          <TextField
                            fullWidth
                            size="small"
                            label="Price (₹)"
                            type="number"
                            value={row.price}
                            InputProps={{
                              readOnly: true,
                              sx: { borderRadius: "12px", bgcolor: "#FFFFFF" },
                              startAdornment: (
                                <InputAdornment position="start">
                                  <CurrencyRupeeIcon sx={{ color: "#E23744", fontSize: 18 }} />
                                </InputAdornment>
                              ),
                            }}
                            sx={{
                              "& .MuiInputBase-input.Mui-readOnly": {
                                backgroundColor: "#FFF8F5",
                                fontWeight: "800",
                                color: "#E23744",
                                cursor: "not-allowed",
                              },
                            }}
                          />
                        </Grid>

                        {/* Quantity */}
                        <Grid item xs={6} sm={2}>
                          <TextField
                            fullWidth
                            size="small"
                            label="Quantity"
                            type="number"
                            inputProps={{ min: 1 }}
                            value={row.quantity}
                            onChange={(e) => handleItemRowChange(row.id, "quantity", e.target.value)}
                            InputProps={{
                              sx: { borderRadius: "12px", bgcolor: "#FFFFFF" },
                              startAdornment: (
                                <InputAdornment position="start">
                                  <NumbersIcon sx={{ color: "#E23744", fontSize: 18 }} />
                                </InputAdornment>
                              ),
                            }}
                          />
                        </Grid>

                        {/* Subtotal & Delete Action */}
                        <Grid item xs={12} sm={2.3} display="flex" alignItems="center" justifyContent="space-between">
                          <Box textAlign="right" flexGrow={1} mr={1}>
                            <Typography variant="caption" color="text.secondary" fontWeight="600" display="block">
                              Subtotal
                            </Typography>
                            <Typography variant="subtitle1" fontWeight="800" sx={{ color: "#E23744" }}>
                              ₹{rowSubtotal}
                            </Typography>
                          </Box>

                          <Tooltip title="Remove item">
                            <span>
                              <IconButton
                                size="small"
                                color="error"
                                disabled={itemRows.length <= 1}
                                onClick={() => handleRemoveItemRow(row.id)}
                                sx={{ bgcolor: "#FFFFFF", border: "1px solid #FFD8CC" }}
                              >
                                <DeleteIcon fontSize="small" />
                              </IconButton>
                            </span>
                          </Tooltip>
                        </Grid>

                        {rowError && (
                          <Grid item xs={12}>
                            <Typography variant="caption" color="error" fontWeight="600">
                              {rowError}
                            </Typography>
                          </Grid>
                        )}
                      </Grid>
                    </Paper>
                  );
                })}
              </Box>

              {/* ADD ANOTHER ITEM BUTTON */}
              <Box mt={2}>
                <Button
                  variant="outlined"
                  startIcon={<AddIcon />}
                  onClick={handleAddItemRow}
                  sx={{
                    borderRadius: "14px",
                    px: 3,
                    py: 1,
                    borderColor: "#FF6B35",
                    color: "#FF6B35",
                    fontWeight: "700",
                    "&:hover": {
                      borderColor: "#E23744",
                      bgcolor: "#FFF0EB",
                    },
                  }}
                >
                  + Add Another Item
                </Button>
              </Box>
            </Grid>

            {/* Highlighted Estimated Total Bill Summary Card */}
            <Grid item xs={12}>
              <Paper
                elevation={0}
                sx={{
                  p: 2.5,
                  bgcolor: "#FFF0EB",
                  border: "2px dashed #FFB4A2",
                  borderRadius: "18px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Box>
                  <Typography variant="subtitle2" color="text.secondary" fontWeight="700">
                    Estimated Total Summary
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Sum(price × quantity of all rows)
                  </Typography>
                </Box>

                <Typography variant="h4" fontWeight="800" sx={{ color: "#E23744" }}>
                  ₹{calculateGrandTotal()}
                </Typography>
              </Paper>
            </Grid>

            {/* Action Buttons */}
            <Grid item xs={12} display="flex" justifyContent="flex-end" gap={2} mt={1}>
              <Button
                variant="outlined"
                color="inherit"
                size="large"
                startIcon={<ResetIcon />}
                onClick={handleResetForm}
                sx={{ borderRadius: "14px", px: 3, borderColor: "#FFD8CC", color: "#696969" }}
              >
                Reset
              </Button>

              <Button
                variant="outlined"
                color="inherit"
                size="large"
                onClick={handleCancel}
                sx={{ borderRadius: "14px", px: 3 }}
              >
                Cancel
              </Button>

              <Button
                variant="contained"
                size="large"
                disabled={isSaving}
                startIcon={isSaving ? <CircularProgress size={20} color="inherit" /> : <ConfirmationNumberIcon />}
                onClick={handleGenerateToken}
                sx={{
                  borderRadius: "14px",
                  px: 4,
                  background: "linear-gradient(135deg, #E23744 0%, #FF6B35 100%)",
                  fontWeight: "800",
                  fontSize: "1rem",
                }}
              >
                {isSaving ? "Saving..." : editToken ? "Update Token" : "Generate Token"}
              </Button>
            </Grid>
          </Grid>
        </DialogContent>
      </Dialog>

      {/* Professional Restaurant Token Receipt Preview Dialog */}
      <Dialog
        open={previewOpen}
        onClose={handleCancel}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: { borderRadius: "24px", overflow: "hidden", boxShadow: "0 20px 50px rgba(0,0,0,0.2)" },
        }}
      >
        <DialogContent sx={{ p: 3, bgcolor: "#FFF8F5" }}>
          {/* Printable Receipt Card Area */}
          <Paper
            className="printable-receipt-area"
            elevation={0}
            sx={{
              p: 3,
              borderRadius: "20px",
              bgcolor: "#FFFFFF",
              border: "2px dashed #FFB4A2",
              textAlign: "center",
              boxShadow: "0 10px 30px rgba(226, 55, 68, 0.08)",
            }}
          >
            {/* Restaurant Brand Header */}
            <Box display="flex" flexDirection="column" alignItems="center" gap={0.5} mb={2}>
              <Box
                sx={{
                  width: 44,
                  height: 44,
                  borderRadius: "14px",
                  background: "linear-gradient(135deg, #E23744 0%, #FF6B35 100%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 6px 16px rgba(226, 55, 68, 0.3)",
                }}
              >
                <RestaurantLogoIcon sx={{ color: "#FFFFFF", fontSize: 26 }} />
              </Box>
              <Typography variant="h6" fontWeight="900" sx={{ color: "#E23744", letterSpacing: "-0.5px", mt: 0.5 }}>
                🍽 SMART CANTEEN
              </Typography>
              <Chip
                label="Food Token Receipt"
                size="small"
                sx={{ bgcolor: "#FFF0EB", color: "#FF6B35", fontWeight: "800", fontSize: "0.75rem" }}
              />
            </Box>

            <Divider sx={{ borderStyle: "dashed", borderColor: "#FFD8CC", my: 1.5 }} />

            {/* Token Number Display */}
            <Box sx={{ my: 1.5 }}>
              <Typography variant="caption" sx={{ color: "#696969", fontWeight: "700", textTransform: "uppercase" }}>
                Token No
              </Typography>
              <Typography variant="h3" fontWeight="900" sx={{ color: "#E23744", letterSpacing: "-1px" }}>
                #{tokenNo}
              </Typography>
            </Box>

            {/* Date and Time */}
            <Box display="flex" justifyContent="space-between" sx={{ bgcolor: "#FFF8F5", p: 1.2, borderRadius: "12px", mb: 2 }}>
              <Box textAlign="left">
                <Typography variant="caption" color="text.secondary" fontWeight="600">Date</Typography>
                <Typography variant="body2" fontWeight="700">{receiptDateFormatted}</Typography>
              </Box>
              <Box textAlign="right">
                <Typography variant="caption" color="text.secondary" fontWeight="600">Time</Typography>
                <Typography variant="body2" fontWeight="700">{receiptTimeFormatted}</Typography>
              </Box>
            </Box>

            <Divider sx={{ borderStyle: "dashed", borderColor: "#FFD8CC", my: 1.5 }} />

            {/* TABLE OF ALL ORDERED ITEMS */}
            <Box sx={{ my: 2, textAlign: "left" }}>
              <Typography variant="caption" sx={{ color: "#696969", fontWeight: "800", textTransform: "uppercase", display: "block", mb: 1 }}>
                Ordered Items ({itemRows.length})
              </Typography>

              {itemRows.map((row, i) => {
                const rQty = Number(row.quantity) || 1;
                const rPrice = Number(row.price) || 0;
                const rSubtotal = (rPrice * rQty).toFixed(2);
                const rImg = getItemImage(row.itemName);

                return (
                  <Box key={i} display="flex" justifyContent="space-between" alignItems="center" sx={{ py: 1, borderBottom: "1px dashed #FFE4DD" }}>
                    <Box display="flex" alignItems="center" gap={1.2}>
                      <Box
                        component="img"
                        src={rImg}
                        alt={row.itemName}
                        sx={{ width: 40, height: 40, borderRadius: "10px", objectFit: "cover" }}
                      />
                      <Box>
                        <Typography variant="subtitle2" fontWeight="800" sx={{ color: "#1C1C1C", lineHeight: 1.1 }}>
                          {row.itemName}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" fontWeight="600">
                          {rQty} × ₹{rPrice}
                        </Typography>
                      </Box>
                    </Box>

                    <Typography variant="subtitle2" fontWeight="800" sx={{ color: "#E23744" }}>
                      ₹{rSubtotal}
                    </Typography>
                  </Box>
                );
              })}
            </Box>

            {/* Status and Grand Total breakdown table */}
            <Box sx={{ bgcolor: "#FFF0EB", p: 2, borderRadius: "14px", mb: 2 }}>
              <Box display="flex" justifyContent="space-between" mb={0.5}>
                <Typography variant="body2" color="text.secondary" fontWeight="600">Status</Typography>
                <Chip label={status} size="small" sx={{ bgcolor: status === "Served" ? "#10B981" : "#FF6B35", color: "#FFFFFF", fontWeight: "700", height: 20, fontSize: "0.7rem" }} />
              </Box>

              <Divider sx={{ my: 1, borderColor: "#FFB4A2" }} />

              <Box display="flex" justifyContent="space-between" alignItems="center">
                <Typography variant="subtitle1" fontWeight="800" sx={{ color: "#1C1C1C" }}>Grand Total</Typography>
                <Typography variant="h5" fontWeight="900" sx={{ color: "#E23744" }}>₹{calculateGrandTotal()}</Typography>
              </Box>
            </Box>

            {/* Vector Barcode & QR Code Placeholders */}
            <Box display="flex" justifyContent="space-around" alignItems="center" sx={{ my: 2 }}>
              <Box display="flex" flexDirection="column" alignItems="center">
                <BarcodeIcon sx={{ fontSize: 44, color: "#1C1C1C" }} />
                <Typography variant="caption" sx={{ fontSize: "0.65rem", color: "#696969", fontWeight: "700" }}>BARCODE</Typography>
              </Box>
              <Box display="flex" flexDirection="column" alignItems="center">
                <QrCodeIcon sx={{ fontSize: 44, color: "#E23744" }} />
                <Typography variant="caption" sx={{ fontSize: "0.65rem", color: "#696969", fontWeight: "700" }}>SCAN QR</Typography>
              </Box>
            </Box>

            <Divider sx={{ borderStyle: "dashed", borderColor: "#FFD8CC", my: 1.5 }} />

            {/* Footer Message */}
            <Typography variant="subtitle2" fontWeight="800" sx={{ color: "#FF6B35", letterSpacing: "0.5px" }}>
              THANK YOU • VISIT AGAIN
            </Typography>
          </Paper>

          {/* Action Buttons (Non-Printable) */}
          <Box className="no-print" display="flex" flexDirection="column" gap={1.5} mt={3}>
            <Box display="flex" gap={1}>
              <Button
                fullWidth
                variant="outlined"
                color="inherit"
                startIcon={<PrintIcon />}
                onClick={handlePrintToken}
                sx={{ borderRadius: "14px", borderColor: "#FFD8CC", color: "#E23744", fontWeight: "700" }}
              >
                Print Token
              </Button>
              <Button
                fullWidth
                variant="outlined"
                color="inherit"
                startIcon={<PdfIcon />}
                onClick={handlePrintToken}
                sx={{ borderRadius: "14px", borderColor: "#FFD8CC", color: "#FF6B35", fontWeight: "700" }}
              >
                Download PDF
              </Button>
            </Box>

            <Button
              fullWidth
              variant="contained"
              size="large"
              startIcon={<CheckCircleIcon />}
              onClick={handleDoneAndClose}
              sx={{
                borderRadius: "14px",
                py: 1.3,
                background: "linear-gradient(135deg, #E23744 0%, #FF6B35 100%)",
                fontWeight: "800",
                fontSize: "1rem",
              }}
            >
              Done & Close
            </Button>

            <Button
              fullWidth
              variant="text"
              color="inherit"
              onClick={handleCancel}
              sx={{ color: "#696969", fontWeight: "600" }}
            >
              Cancel
            </Button>
          </Box>
        </DialogContent>
      </Dialog>
    </>
  );
}

export default TokenForm;