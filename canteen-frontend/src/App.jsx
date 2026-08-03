import { useState, useEffect } from "react";
import {
  Container,
  Typography,
  AppBar,
  Toolbar,
  Button,
  Box,
  ThemeProvider,
  createTheme,
  CssBaseline,
  Snackbar,
  Alert,
  Badge,
  IconButton,
  InputBase,
  Avatar,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  useMediaQuery,
  Tooltip,
} from "@mui/material";
import { Routes, Route, useNavigate, useLocation } from "react-router-dom";
import {
  Dashboard as DashboardIcon,
  RestaurantMenu as MenuIcon,
  ConfirmationNumber as TokenIcon,
  ReceiptLong as OrdersIcon,
  People as CustomersIcon,
  Settings as SettingsIcon,
  Search as SearchIcon,
  Notifications as NotificationsIcon,
  AddCircle as AddCircleIcon,
  Menu as MobileMenuIcon,
  Restaurant as RestaurantLogoIcon,
} from "@mui/icons-material";

import api from "./services/api";
import Home from "./pages/Home";
import ViewTokens from "./pages/ViewTokens";
import TokenForm from "./components/TokenForm";

const theme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: "#E23744", // Zomato/Swiggy Crimson Red
      light: "#FF5261",
      dark: "#B8222E",
      contrastText: "#FFFFFF",
    },
    secondary: {
      main: "#FF6B35", // Warm Orange Accent
      light: "#FF8C5A",
      dark: "#D94E1B",
      contrastText: "#FFFFFF",
    },
    background: {
      default: "#FFF8F5", // Soft Warm Peach
      paper: "#FFFFFF",
    },
    text: {
      primary: "#1C1C1C",
      secondary: "#696969",
    },
  },
  typography: {
    fontFamily: '"Outfit", "Plus Jakarta Sans", "Roboto", "Helvetica", sans-serif',
    h4: {
      fontWeight: 800,
      letterSpacing: "-0.5px",
    },
    h5: {
      fontWeight: 700,
    },
    h6: {
      fontWeight: 700,
    },
    button: {
      fontWeight: 600,
      textTransform: "none",
    },
  },
  shape: {
    borderRadius: 20,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          padding: "8px 20px",
          fontWeight: 600,
          boxShadow: "none",
          "&:hover": {
            boxShadow: "0 6px 20px rgba(226, 55, 68, 0.25)",
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 20,
          boxShadow: "0 10px 30px rgba(226, 55, 68, 0.06)",
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 20,
          boxShadow: "0 10px 30px rgba(226, 55, 68, 0.06)",
        },
      },
    },
  },
});

const SIDEBAR_WIDTH = 260;

function App() {
  const [tokens, setTokens] = useState([]);
  const [editToken, setEditToken] = useState(null);
  const [preSelectedItem, setPreSelectedItem] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [notification, setNotification] = useState({ open: false, message: "", severity: "success" });
  const [mobileOpen, setMobileOpen] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const isMobile = useMediaQuery("(max-width:960px)");

  const showNotification = (message, severity = "success") => {
    setNotification({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setNotification((prev) => ({ ...prev, open: false }));
  };

  // Fetch all tokens
  const fetchTokens = async () => {
    try {
      const response = await api.get("/tokens");
      setTokens(response.data);
    } catch (error) {
      console.error("Error fetching tokens:", error);
      showNotification("Failed to fetch tokens from server", "error");
    }
  };

  useEffect(() => {
    fetchTokens();
  }, []);

  const handleOpenIssueModal = (item = null) => {
    setEditToken(null);
    setPreSelectedItem(item);
    setIsFormOpen(true);
  };

  const handleCloseModal = () => {
    setEditToken(null);
    setPreSelectedItem(null);
    setIsFormOpen(false);
  };

  const handleSelectEditToken = (token) => {
    setEditToken(token);
    setPreSelectedItem(null);
    setIsFormOpen(true);
  };

  const pendingCount = tokens.filter((t) => (t?.status || "Pending") === "Pending").length;

  const currentDateFormatted = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  const currentHour = new Date().getHours();
  const greetingText =
    currentHour < 12 ? "Good Morning Admin" : currentHour < 18 ? "Good Afternoon Admin" : "Good Evening Admin";

  const sidebarMenuItems = [
    { label: "Dashboard", path: "/", icon: <DashboardIcon /> },
    { label: "Menu", path: "/", sectionId: "menu-section", icon: <MenuIcon /> },
    { label: "Tokens", path: "/tokens", icon: <TokenIcon />, badge: pendingCount },
    { label: "Orders", path: "/", sectionId: "orders-section", icon: <OrdersIcon /> },
    { label: "Customers", path: "/", sectionId: "customers-section", icon: <CustomersIcon /> },
    { label: "Settings", path: "/", sectionId: "settings-section", icon: <SettingsIcon /> },
  ];

  const handleNavigation = (item) => {
    if (item.path !== location.pathname) {
      navigate(item.path);
    }
    if (item.sectionId) {
      setTimeout(() => {
        const elem = document.getElementById(item.sectionId);
        if (elem) {
          elem.scrollIntoView({ behavior: "smooth" });
        }
      }, 100);
    }
    if (isMobile) {
      setMobileOpen(false);
    }
  };

  const drawerContent = (
    <Box sx={{ height: "100%", display: "flex", flexDirection: "column", bgcolor: "#FFFFFF", p: 2 }}>
      {/* Brand Logo */}
      <Box display="flex" alignItems="center" gap={1.5} sx={{ p: 2, mb: 2 }}>
        <Box
          sx={{
            width: 44,
            height: 44,
            borderRadius: "14px",
            background: "linear-gradient(135deg, #E23744 0%, #FF6B35 100%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 6px 18px rgba(226, 55, 68, 0.3)",
          }}
        >
          <RestaurantLogoIcon sx={{ color: "#FFFFFF", fontSize: 26 }} />
        </Box>
        <Typography variant="h6" fontWeight="800" sx={{ color: "#E23744", letterSpacing: "-0.5px" }}>
          Smart Canteen
        </Typography>
      </Box>

      {/* Navigation Links */}
      <List sx={{ flexGrow: 1, display: "flex", flexDirection: "column", gap: 1 }}>
        {sidebarMenuItems.map((item) => {
          const isActive =
            (item.path === "/" && location.pathname === "/" && !item.sectionId) ||
            (item.path === "/tokens" && location.pathname === "/tokens");

          return (
            <ListItem key={item.label} disablePadding>
              <ListItemButton
                className={`sidebar-item ${isActive ? "active" : ""}`}
                onClick={() => handleNavigation(item)}
                sx={{
                  py: 1.5,
                  px: 2.5,
                  borderRadius: "14px",
                }}
              >
                <ListItemIcon sx={{ minWidth: 40, color: isActive ? "#FFFFFF" : "#E23744" }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={item.label}
                  primaryTypographyProps={{
                    fontWeight: isActive ? "700" : "600",
                    fontSize: "0.95rem",
                  }}
                />
                {item.badge > 0 && (
                  <Badge
                    badgeContent={item.badge}
                    color="secondary"
                    sx={{
                      "& .MuiBadge-badge": {
                        fontWeight: "700",
                        bgcolor: isActive ? "#FFFFFF" : "#FF6B35",
                        color: isActive ? "#E23744" : "#FFFFFF",
                      },
                    }}
                  />
                )}
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>

      {/* Issue Token Quick Button in Sidebar */}
      <Box sx={{ p: 1, mt: "auto" }}>
        <Button
          fullWidth
          variant="contained"
          color="primary"
          startIcon={<AddCircleIcon />}
          onClick={() => handleOpenIssueModal()}
          sx={{
            py: 1.5,
            borderRadius: "16px",
            background: "linear-gradient(135deg, #E23744 0%, #FF6B35 100%)",
            fontSize: "0.95rem",
            fontWeight: "700",
            boxShadow: "0 8px 24px rgba(226, 55, 68, 0.3)",
          }}
        >
          Create Token
        </Button>
      </Box>
    </Box>
  );

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "#FFF8F5" }}>
        {/* Desktop Permanent Sidebar */}
        {!isMobile && (
          <Box
            component="nav"
            sx={{
              width: SIDEBAR_WIDTH,
              flexShrink: 0,
              borderRight: "1px solid #FFE4DD",
              position: "fixed",
              height: "100vh",
              zIndex: 1200,
            }}
          >
            {drawerContent}
          </Box>
        )}

        {/* Mobile Temporary Drawer */}
        {isMobile && (
          <Drawer
            variant="temporary"
            open={mobileOpen}
            onClose={() => setMobileOpen(false)}
            ModalProps={{ keepMounted: true }}
            sx={{
              "& .MuiDrawer-paper": { boxSizing: "border-box", width: SIDEBAR_WIDTH },
            }}
          >
            {drawerContent}
          </Drawer>
        )}

        {/* Main Content Workspace */}
        <Box
          sx={{
            flexGrow: 1,
            ml: isMobile ? 0 : `${SIDEBAR_WIDTH}px`,
            width: isMobile ? "100%" : `calc(100% - ${SIDEBAR_WIDTH}px)`,
            display: "flex",
            flexDirection: "column",
            minHeight: "100vh",
          }}
        >
          {/* Top Navbar */}
          <AppBar
            position="sticky"
            elevation={0}
            sx={{
              bgcolor: "#FFFFFF",
              color: "#1C1C1C",
              borderBottom: "1px solid #FFE4DD",
              py: 0.5,
            }}
          >
            <Toolbar sx={{ justifyContent: "space-between", gap: 2 }}>
              {/* Mobile Drawer Hamburger */}
              {isMobile && (
                <IconButton edge="start" onClick={() => setMobileOpen(true)} sx={{ color: "#E23744", mr: 1 }}>
                  <MobileMenuIcon />
                </IconButton>
              )}

              {/* Greeting & Date */}
              <Box>
                <Typography variant="h6" fontWeight="800" sx={{ color: "#1C1C1C", lineHeight: 1.2 }}>
                  {greetingText} 👋
                </Typography>
                <Typography variant="caption" sx={{ color: "#696969", fontWeight: "600" }}>
                  {currentDateFormatted}
                </Typography>
              </Box>

              {/* Search Bar */}
              <Box
                sx={{
                  display: { xs: "none", sm: "flex" },
                  alignItems: "center",
                  bgcolor: "#FFF0EB",
                  px: 2,
                  py: 0.8,
                  borderRadius: "30px",
                  width: { sm: "240px", md: "340px" },
                  border: "1px solid #FFD8CC",
                  transition: "all 0.3s ease",
                  "&:focus-within": {
                    borderColor: "#E23744",
                    bgcolor: "#FFFFFF",
                    boxShadow: "0 0 0 3px rgba(226, 55, 68, 0.15)",
                  },
                }}
              >
                <SearchIcon sx={{ color: "#E23744", mr: 1, fontSize: 20 }} />
                <InputBase
                  placeholder="Search token, dish name..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  sx={{ width: "100%", fontSize: "0.9rem", fontWeight: "500" }}
                />
              </Box>

              {/* Header Right Actions */}
              <Box display="flex" alignItems="center" gap={1.5}>
                <Button
                  variant="contained"
                  onClick={() => handleOpenIssueModal()}
                  startIcon={<AddCircleIcon />}
                  sx={{
                    background: "linear-gradient(135deg, #E23744 0%, #FF6B35 100%)",
                    color: "#FFFFFF",
                    fontWeight: "800",
                    borderRadius: "24px",
                    px: 2.5,
                    py: 1,
                    boxShadow: "0 6px 18px rgba(226, 55, 68, 0.25)",
                    "&:hover": {
                      background: "linear-gradient(135deg, #FF6B35 0%, #E23744 100%)",
                    },
                  }}
                >
                  Create Token
                </Button>

                <Tooltip title="Notifications">
                  <IconButton
                    sx={{
                      bgcolor: "#FFF0EB",
                      color: "#E23744",
                      "&:hover": { bgcolor: "#FFE4DD" },
                    }}
                  >
                    <Badge badgeContent={pendingCount} color="error">
                      <NotificationsIcon />
                    </Badge>
                  </IconButton>
                </Tooltip>

                {/* Admin Profile Avatar */}
                <Box display="flex" alignItems="center" gap={1} sx={{ cursor: "pointer" }}>
                  <Avatar
                    sx={{
                      bgcolor: "#FF6B35",
                      color: "#FFFFFF",
                      fontWeight: "700",
                      width: 40,
                      height: 40,
                      boxShadow: "0 4px 12px rgba(255, 107, 53, 0.3)",
                    }}
                  >
                    A
                  </Avatar>
                  <Box sx={{ display: { xs: "none", lg: "block" } }}>
                    <Typography variant="subtitle2" fontWeight="700" sx={{ lineHeight: 1.1 }}>
                      Admin
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Manager
                    </Typography>
                  </Box>
                </Box>
              </Box>
            </Toolbar>
          </AppBar>

          {/* Main Body View */}
          <Container maxWidth="xl" sx={{ mt: 3, mb: 6, flexGrow: 1, px: { xs: 2, md: 4 } }}>
            <Routes>
              <Route
                path="/"
                element={
                  <Home
                    fetchTokens={fetchTokens}
                    editToken={editToken}
                    setEditToken={setEditToken}
                    tokens={tokens}
                    searchTerm={searchTerm}
                    setSearchTerm={setSearchTerm}
                    showNotification={showNotification}
                    isFormOpen={isFormOpen}
                    setIsFormOpen={setIsFormOpen}
                    handleOpenIssueModal={handleOpenIssueModal}
                    handleCloseModal={handleCloseModal}
                    handleSelectEditToken={handleSelectEditToken}
                  />
                }
              />

              <Route
                path="/tokens"
                element={
                  <ViewTokens
                    tokens={tokens}
                    setEditToken={handleSelectEditToken}
                    fetchTokens={fetchTokens}
                    searchTerm={searchTerm}
                    setSearchTerm={setSearchTerm}
                    showNotification={showNotification}
                  />
                }
              />
            </Routes>

            {/* Multi-Item Token Form Dialog */}
            <TokenForm
              open={isFormOpen || Boolean(editToken)}
              onClose={handleCloseModal}
              fetchTokens={fetchTokens}
              editToken={editToken}
              setEditToken={setEditToken}
              preSelectedItem={preSelectedItem}
              tokens={tokens}
              showNotification={showNotification}
            />

            <Snackbar
              open={notification.open}
              autoHideDuration={4000}
              onClose={handleCloseSnackbar}
              anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
            >
              <Alert onClose={handleCloseSnackbar} severity={notification.severity} variant="filled" sx={{ width: "100%" }}>
                {notification.message}
              </Alert>
            </Snackbar>
          </Container>
        </Box>
      </Box>
    </ThemeProvider>
  );
}

export default App;