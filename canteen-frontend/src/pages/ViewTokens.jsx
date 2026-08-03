import { Box, Typography, Paper } from "@mui/material";
import { ConfirmationNumber as ConfirmationNumberIcon } from "@mui/icons-material";
import TokenTable from "../components/TokenTable";

function ViewTokens({
  tokens,
  setEditToken,
  fetchTokens,
  searchTerm,
  setSearchTerm,
  showNotification,
}) {
  return (
    <Box display="flex" flexDirection="column" gap={3} className="animate-fade-in">
      <Paper
        elevation={0}
        sx={{
          p: 3.5,
          borderRadius: "24px",
          background: "linear-gradient(135deg, #E23744 0%, #FF6B35 100%)",
          color: "#FFFFFF",
          display: "flex",
          alignItems: "center",
          gap: 2,
          boxShadow: "0 10px 30px rgba(226, 55, 68, 0.2)",
        }}
      >
        <Box
          sx={{
            width: 56,
            height: 56,
            borderRadius: "18px",
            bgcolor: "rgba(255, 255, 255, 0.2)",
            backdropFilter: "blur(10px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <ConfirmationNumberIcon sx={{ fontSize: 32, color: "#FFFFFF" }} />
        </Box>
        <Box>
          <Typography variant="h5" fontWeight="800">
            Token Directory & Order Logs
          </Typography>
          <Typography variant="body2" sx={{ opacity: 0.9, mt: 0.3 }}>
            Real-time management of pending food tokens, kitchen orders, and completed transactions.
          </Typography>
        </Box>
      </Paper>

      <TokenTable
        tokens={tokens}
        setEditToken={setEditToken}
        fetchTokens={fetchTokens}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        showNotification={showNotification}
      />
    </Box>
  );
}

export default ViewTokens;