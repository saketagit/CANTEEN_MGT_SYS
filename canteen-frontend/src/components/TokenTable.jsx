import { useState } from "react";
import {
  Paper,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Button,
  TextField,
  Box,
  Typography,
  Chip,
  Grid,
  Card,
  CardContent,
  Tabs,
  Tab,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  InputAdornment,
  IconButton,
  Tooltip,
  TablePagination,
} from "@mui/material";
import {
  Search as SearchIcon,
  Clear as ClearIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  CheckCircle as CheckCircleIcon,
  HourglassTop as HourglassTopIcon,
  Receipt as ReceiptIcon,
  PendingActions as PendingActionsIcon,
  TaskAlt as TaskAltIcon,
  CurrencyRupee as CurrencyRupeeIcon,
} from "@mui/icons-material";
import api from "../services/api";

function TokenTable({
  tokens = [],
  setEditToken,
  fetchTokens,
  searchTerm = "",
  setSearchTerm,
  showNotification,
}) {
  const [statusFilter, setStatusFilter] = useState("All");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedTokenToDelete, setSelectedTokenToDelete] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Quick toggle status between Pending & Served
  const handleToggleStatus = async (token) => {
    if (!token || !token._id) return;
    const currentStatus = token.status || "Pending";
    const newStatus = currentStatus === "Served" ? "Pending" : "Served";
    try {
      await api.put(`/token/${token._id}`, { status: newStatus });
      if (showNotification) {
        showNotification(`Token #${token.tokenNo} marked as ${newStatus}`, "success");
      }
      fetchTokens();
    } catch (error) {
      console.error(error);
      if (showNotification) {
        showNotification("Failed to update status", "error");
      }
    }
  };

  const handleOpenDeleteDialog = (token) => {
    setSelectedTokenToDelete(token);
    setDeleteDialogOpen(true);
  };

  const handleCloseDeleteDialog = () => {
    setSelectedTokenToDelete(null);
    setDeleteDialogOpen(false);
  };

  const handleConfirmDelete = async () => {
    if (!selectedTokenToDelete || !selectedTokenToDelete._id) return;
    try {
      await api.delete(`/token/${selectedTokenToDelete._id}`);
      if (showNotification) {
        showNotification(`Token #${selectedTokenToDelete.tokenNo} deleted successfully`, "success");
      }
      fetchTokens();
    } catch (error) {
      console.error(error);
      if (showNotification) {
        showNotification("Failed to delete token", "error");
      }
    } finally {
      handleCloseDeleteDialog();
    }
  };

  // Helper to format item summary for a token
  const getItemSummary = (token) => {
    if (Array.isArray(token.items) && token.items.length > 0) {
      return token.items
        .map((i) => (i.quantity > 1 ? `${i.itemName} (x${i.quantity})` : i.itemName))
        .join(", ");
    }
    if (token.itemName) {
      const qty = token.quantity || 1;
      return qty > 1 ? `${token.itemName} (x${qty})` : token.itemName;
    }
    return "No Items";
  };

  // Metrics calculation
  const safeTokens = Array.isArray(tokens) ? tokens : [];
  const totalTokens = safeTokens.length;
  const pendingCount = safeTokens.filter((t) => (t?.status || "Pending") === "Pending").length;
  const servedCount = safeTokens.filter((t) => t?.status === "Served").length;
  const totalRevenue = safeTokens.reduce((sum, t) => {
    if (t?.totalAmount !== undefined && t?.totalAmount !== null) {
      return sum + Number(t.totalAmount);
    }
    const price = Number(t?.price) || 0;
    const qty = Number(t?.quantity) || 1;
    return sum + price * qty;
  }, 0);

  // Search and status filter
  const filteredTokens = safeTokens.filter((token) => {
    if (!token) return false;

    const summary = getItemSummary(token).toLowerCase();
    const tokenNo = token.tokenNo !== undefined && token.tokenNo !== null ? String(token.tokenNo) : "";
    const status = token.status ? String(token.status) : "Pending";
    const search = (searchTerm || "").toLowerCase();

    // Check individual items if present
    const itemsMatch = Array.isArray(token.items)
      ? token.items.some((i) => (i.itemName || "").toLowerCase().includes(search))
      : false;

    const matchesSearch =
      summary.includes(search) ||
      tokenNo.includes(search) ||
      status.toLowerCase().includes(search) ||
      itemsMatch;

    const matchesStatus = statusFilter === "All" || status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const paginatedTokens = filteredTokens.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return "N/A";
      return d.toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return "N/A";
    }
  };

  return (
    <Box sx={{ mt: 1 }}>
      {/* Summary Analytics Cards */}
      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card elevation={0} sx={{ borderRadius: "20px", border: "1px solid #FFE4DD", bgcolor: "#FFFFFF" }}>
            <CardContent sx={{ p: 2.5, "&:last-child": { pb: 2.5 } }}>
              <Box display="flex" justifyContent="space-between" alignItems="center">
                <Box>
                  <Typography variant="caption" sx={{ color: "#696969", fontWeight: "700", textTransform: "uppercase" }}>
                    Today's Orders
                  </Typography>
                  <Typography variant="h4" fontWeight="800" sx={{ color: "#1C1C1C", mt: 0.5 }}>
                    {totalTokens}
                  </Typography>
                </Box>
                <Box sx={{ width: 50, height: 50, borderRadius: "16px", bgcolor: "#FFF0EB", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <ReceiptIcon sx={{ fontSize: 26, color: "#E23744" }} />
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card elevation={0} sx={{ borderRadius: "20px", border: "1px solid #FFE4DD", bgcolor: "#FFFFFF" }}>
            <CardContent sx={{ p: 2.5, "&:last-child": { pb: 2.5 } }}>
              <Box display="flex" justifyContent="space-between" alignItems="center">
                <Box>
                  <Typography variant="caption" sx={{ color: "#696969", fontWeight: "700", textTransform: "uppercase" }}>
                    Pending Tokens
                  </Typography>
                  <Typography variant="h4" fontWeight="800" sx={{ color: "#FF6B35", mt: 0.5 }}>
                    {pendingCount}
                  </Typography>
                </Box>
                <Box sx={{ width: 50, height: 50, borderRadius: "16px", bgcolor: "#FFF4EE", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <PendingActionsIcon sx={{ fontSize: 26, color: "#FF6B35" }} />
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card elevation={0} sx={{ borderRadius: "20px", border: "1px solid #FFE4DD", bgcolor: "#FFFFFF" }}>
            <CardContent sx={{ p: 2.5, "&:last-child": { pb: 2.5 } }}>
              <Box display="flex" justifyContent="space-between" alignItems="center">
                <Box>
                  <Typography variant="caption" sx={{ color: "#696969", fontWeight: "700", textTransform: "uppercase" }}>
                    Served Orders
                  </Typography>
                  <Typography variant="h4" fontWeight="800" sx={{ color: "#10B981", mt: 0.5 }}>
                    {servedCount}
                  </Typography>
                </Box>
                <Box sx={{ width: 50, height: 50, borderRadius: "16px", bgcolor: "#E8F5E9", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <TaskAltIcon sx={{ fontSize: 26, color: "#10B981" }} />
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card elevation={0} sx={{ borderRadius: "20px", border: "1px solid #FFE4DD", bgcolor: "#FFFFFF" }}>
            <CardContent sx={{ p: 2.5, "&:last-child": { pb: 2.5 } }}>
              <Box display="flex" justifyContent="space-between" alignItems="center">
                <Box>
                  <Typography variant="caption" sx={{ color: "#696969", fontWeight: "700", textTransform: "uppercase" }}>
                    Today's Revenue
                  </Typography>
                  <Typography variant="h4" fontWeight="800" sx={{ color: "#E23744", mt: 0.5 }}>
                    ₹{totalRevenue.toFixed(2)}
                  </Typography>
                </Box>
                <Box sx={{ width: 50, height: 50, borderRadius: "16px", bgcolor: "#FFF0EB", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <CurrencyRupeeIcon sx={{ fontSize: 26, color: "#E23744" }} />
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Main Table Paper Container */}
      <Paper elevation={0} sx={{ borderRadius: "24px", border: "1px solid #FFE4DD", p: 3, bgcolor: "#FFFFFF" }}>
        <Box display="flex" flexWrap="wrap" justifyContent="space-between" alignItems="center" gap={2} sx={{ mb: 3 }}>
          <TextField
            placeholder="Search Token #, Item Name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm && setSearchTerm(e.target.value)}
            size="small"
            sx={{
              width: { xs: "100%", sm: "320px" },
              "& .MuiOutlinedInput-root": { borderRadius: "16px" },
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ color: "#E23744" }} />
                </InputAdornment>
              ),
              endAdornment: searchTerm && (
                <InputAdornment position="end">
                  <IconButton size="small" onClick={() => setSearchTerm && setSearchTerm("")}>
                    <ClearIcon fontSize="small" />
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />

          <Tabs
            value={statusFilter}
            onChange={(e, val) => setStatusFilter(val)}
            indicatorColor="primary"
            textColor="primary"
            sx={{
              minHeight: 40,
              "& .MuiTabs-indicator": { bgcolor: "#E23744", height: 3, borderRadius: "3px" },
            }}
          >
            <Tab label={`All (${safeTokens.length})`} value="All" sx={{ fontWeight: 700 }} />
            <Tab label={`Pending (${pendingCount})`} value="Pending" sx={{ fontWeight: 700 }} />
            <Tab label={`Served (${servedCount})`} value="Served" sx={{ fontWeight: 700 }} />
          </Tabs>
        </Box>

        {/* Data Table */}
        <Box sx={{ overflowX: "auto", borderRadius: "16px", border: "1px solid #FFE4DD" }}>
          <Table sx={{ minWidth: 700 }}>
            <TableHead sx={{ bgcolor: "#FFF0EB" }}>
              <TableRow>
                <TableCell sx={{ fontWeight: "800", color: "#1C1C1C" }}>Token Number</TableCell>
                <TableCell sx={{ fontWeight: "800", color: "#1C1C1C" }}>Item Summary</TableCell>
                <TableCell sx={{ fontWeight: "800", color: "#1C1C1C" }}>Grand Total</TableCell>
                <TableCell sx={{ fontWeight: "800", color: "#1C1C1C" }}>Status</TableCell>
                <TableCell sx={{ fontWeight: "800", color: "#1C1C1C" }}>Created Date</TableCell>
                <TableCell align="center" sx={{ fontWeight: "800", color: "#1C1C1C" }}>Actions</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {paginatedTokens.length > 0 ? (
                paginatedTokens.map((token, index) => {
                  const status = token.status || "Pending";
                  const isServed = status === "Served";
                  const itemCount = Array.isArray(token.items) ? token.items.length : 1;
                  const itemSummaryText = getItemSummary(token);
                  const grandTotalAmount =
                    token.totalAmount !== undefined && token.totalAmount !== null
                      ? Number(token.totalAmount)
                      : (Number(token.price) || 0) * (Number(token.quantity) || 1);
                  const isEven = index % 2 === 0;

                  return (
                    <TableRow
                      key={token._id || Math.random()}
                      className={`table-row-hover ${isEven ? "table-row-even" : "table-row-odd"}`}
                    >
                      {/* Token Number */}
                      <TableCell>
                        <Chip
                          label={`#${token.tokenNo ?? "N/A"}`}
                          sx={{
                            fontWeight: "800",
                            bgcolor: "#FFF0EB",
                            color: "#E23744",
                            border: "1px solid #FFD8CC",
                          }}
                        />
                      </TableCell>

                      {/* Item Summary */}
                      <TableCell sx={{ fontWeight: "700", color: "#1C1C1C", maxWidth: 300 }}>
                        <Tooltip title={itemSummaryText} arrow>
                          <Box display="flex" alignItems="center" gap={1}>
                            {itemCount > 1 && (
                              <Chip
                                label={`${itemCount} items`}
                                size="small"
                                sx={{
                                  bgcolor: "#FF6B35",
                                  color: "#FFFFFF",
                                  fontWeight: "800",
                                  height: 20,
                                  fontSize: "0.7rem",
                                }}
                              />
                            )}
                            <Typography
                              variant="body2"
                              fontWeight="700"
                              sx={{
                                color: "#1C1C1C",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap",
                              }}
                            >
                              {itemSummaryText}
                            </Typography>
                          </Box>
                        </Tooltip>
                      </TableCell>

                      {/* Grand Total */}
                      <TableCell sx={{ fontWeight: "800", color: "#E23744" }}>
                        ₹{grandTotalAmount.toFixed(2)}
                      </TableCell>

                      {/* Status */}
                      <TableCell>
                        <Chip
                          icon={isServed ? <CheckCircleIcon style={{ color: "#10B981" }} /> : <HourglassTopIcon style={{ color: "#FF6B35" }} />}
                          label={status}
                          size="small"
                          sx={{
                            fontWeight: "700",
                            bgcolor: isServed ? "#E8F5E9" : "#FFF4EE",
                            color: isServed ? "#10B981" : "#FF6B35",
                            border: `1px solid ${isServed ? "#C8E6C9" : "#FFE4DD"}`,
                          }}
                        />
                      </TableCell>

                      {/* Created Date */}
                      <TableCell sx={{ fontSize: "0.85rem", color: "#696969", fontWeight: "500" }}>
                        {formatDate(token.createdAt)}
                      </TableCell>

                      {/* Actions */}
                      <TableCell align="center">
                        <Box display="flex" justifyContent="center" gap={1}>
                          <Tooltip title={isServed ? "Mark Pending" : "Mark Served"}>
                            <Button
                              variant="outlined"
                              size="small"
                              onClick={() => handleToggleStatus(token)}
                              sx={{
                                minWidth: "36px",
                                px: 1,
                                borderRadius: "10px",
                                borderColor: isServed ? "#FFD8CC" : "#C8E6C9",
                                color: isServed ? "#FF6B35" : "#10B981",
                              }}
                            >
                              {isServed ? <HourglassTopIcon fontSize="small" /> : <CheckCircleIcon fontSize="small" />}
                            </Button>
                          </Tooltip>

                          <Tooltip title="Edit Token">
                            <Button
                              variant="outlined"
                              size="small"
                              onClick={() => setEditToken && setEditToken(token)}
                              sx={{ minWidth: "36px", px: 1, borderRadius: "10px", borderColor: "#FFD8CC", color: "#E23744" }}
                            >
                              <EditIcon fontSize="small" />
                            </Button>
                          </Tooltip>

                          <Tooltip title="Delete Complete Token">
                            <Button
                              variant="outlined"
                              color="error"
                              size="small"
                              onClick={() => handleOpenDeleteDialog(token)}
                              sx={{ minWidth: "36px", px: 1, borderRadius: "10px" }}
                            >
                              <DeleteIcon fontSize="small" />
                            </Button>
                          </Tooltip>
                        </Box>
                      </TableCell>
                    </TableRow>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                    <Typography variant="h6" color="text.secondary">
                      No Tokens Found
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Try adjusting your search query or filter tab.
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Box>

        {/* Table Pagination */}
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={filteredTokens.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          sx={{ mt: 1, color: "#696969" }}
        />
      </Paper>

      {/* Delete Confirmation Modal Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={handleCloseDeleteDialog}
        PaperProps={{ sx: { borderRadius: "20px", p: 1 } }}
      >
        <DialogTitle sx={{ fontWeight: "800", color: "#E23744" }}>
          Confirm Complete Token Deletion
        </DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ color: "#1C1C1C", fontWeight: "500" }}>
            Are you sure you want to delete Token #{selectedTokenToDelete?.tokenNo} ({selectedTokenToDelete ? getItemSummary(selectedTokenToDelete) : ""})? This will permanently delete the entire token and all items associated with it.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ p: 2, pt: 0 }}>
          <Button onClick={handleCloseDeleteDialog} sx={{ color: "#696969", fontWeight: "600" }}>
            Cancel
          </Button>
          <Button onClick={handleConfirmDelete} color="error" variant="contained" sx={{ borderRadius: "12px", fontWeight: "700" }}>
            Delete Complete Token
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default TokenTable;