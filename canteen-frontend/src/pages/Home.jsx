import { useState } from "react";
import {
  Box,
  Button,
  Typography,
  Paper,
  Grid,
  Card,
  CardMedia,
  CardContent,
  Chip,
} from "@mui/material";
import {
  AddCircleOutline as AddCircleOutlineIcon,
  RestaurantMenu as RestaurantMenuIcon,
  FiberManualRecord as DotIcon,
  LocalFireDepartment as HotIcon,
  ConfirmationNumber as TokenIcon,
} from "@mui/icons-material";

import TokenTable from "../components/TokenTable";
import CanteenCharts from "../components/CanteenCharts";

// Import Local Food Images
import heroBannerImg from "../assets/hero-banner.jpg";
import chickenBiryaniImg from "../assets/chicken-biryani.jpg";
import muttonBiryaniImg from "../assets/mutton-biryani.jpg";
import vegFriedRiceImg from "../assets/veg-friedrice.jpg";
import chickenFriedRiceImg from "../assets/chicken-friedrice.jpg";
import eggFriedRiceImg from "../assets/Egg-friedrice.jpg";
import vegNoodlesImg from "../assets/veg-noodles.png";
import chickenNoodlesImg from "../assets/chicken-noodles.jpg";
import curdRiceImg from "../assets/curd-rice.jpg";

// Predefined Featured Menu Items list matching target prompt specifications exactly
const INITIAL_MENU_ITEMS = [
  {
    id: 1,
    name: "Chicken Biryani",
    category: "Biryani",
    price: 220,
    type: "non-veg",
    image: chickenBiryaniImg,
    inStock: true,
    rating: 4.8,
  },
  {
    id: 2,
    name: "Mutton Biryani",
    category: "Biryani",
    price: 280,
    type: "non-veg",
    image: muttonBiryaniImg,
    inStock: true,
    rating: 4.9,
  },
  {
    id: 3,
    name: "Veg Fried Rice",
    category: "Rice",
    price: 140,
    type: "veg",
    image: vegFriedRiceImg,
    inStock: true,
    rating: 4.5,
  },
  {
    id: 4,
    name: "Chicken Fried Rice",
    category: "Rice",
    price: 170,
    type: "non-veg",
    image: chickenFriedRiceImg,
    inStock: true,
    rating: 4.7,
  },
  {
    id: 5,
    name: "Egg Fried Rice",
    category: "Rice",
    price: 150,
    type: "non-veg",
    image: eggFriedRiceImg,
    inStock: true,
    rating: 4.6,
  },
  {
    id: 6,
    name: "Veg Noodles",
    category: "Noodles",
    price: 130,
    type: "veg",
    image: vegNoodlesImg,
    inStock: true,
    rating: 4.4,
  },
  {
    id: 7,
    name: "Chicken Noodles",
    category: "Noodles",
    price: 160,
    type: "non-veg",
    image: chickenNoodlesImg,
    inStock: true,
    rating: 4.8,
  },
  {
    id: 8,
    name: "Curd Rice",
    category: "Rice",
    price: 90,
    type: "veg",
    image: curdRiceImg,
    inStock: true,
    rating: 4.6,
  },
];

function Home({
  fetchTokens,
  tokens = [],
  searchTerm,
  setSearchTerm,
  showNotification,
  handleOpenIssueModal,
  handleSelectEditToken,
}) {
  const [selectedCategory, setSelectedCategory] = useState("All");

  // Filter Menu Cards
  const categories = ["All", "Biryani", "Rice", "Noodles"];
  const filteredMenuItems = INITIAL_MENU_ITEMS.filter((item) => {
    const matchesCat = selectedCategory === "All" || item.category.toLowerCase() === selectedCategory.toLowerCase();
    const matchesSearch = !searchTerm || item.name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <Box display="flex" flexDirection="column" gap={4} className="animate-fade-in">
      {/* HERO SECTION */}
      <Paper
        elevation={0}
        sx={{
          position: "relative",
          borderRadius: "24px",
          overflow: "hidden",
          minHeight: "260px",
          display: "flex",
          alignItems: "center",
          backgroundImage: `linear-gradient(135deg, rgba(28, 28, 28, 0.88) 0%, rgba(226, 55, 68, 0.75) 100%), url(${heroBannerImg})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          color: "#FFFFFF",
          p: { xs: 3, md: 5 },
          boxShadow: "0 15px 35px rgba(226, 55, 68, 0.2)",
        }}
      >
        <Box sx={{ maxWidth: "600px", zIndex: 1 }}>
          <Chip
            icon={<HotIcon sx={{ color: "#FF6B35 !important" }} />}
            label="Premium Food & Fast Service"
            sx={{
              bgcolor: "rgba(255, 255, 255, 0.15)",
              backdropFilter: "blur(10px)",
              color: "#FFFFFF",
              fontWeight: "700",
              mb: 2,
              px: 1,
            }}
          />
          <Typography variant="h4" fontWeight="800" sx={{ fontSize: { xs: "1.8rem", md: "2.5rem" }, mb: 1 }}>
            Welcome to Smart Canteen
          </Typography>
          <Typography variant="h6" fontWeight="500" sx={{ opacity: 0.95, mb: 3, fontSize: { xs: "1rem", md: "1.15rem" } }}>
            Fresh Food • Fast Service • Delicious Every Time
          </Typography>

          <Button
            variant="contained"
            size="large"
            onClick={() => handleOpenIssueModal()}
            startIcon={<AddCircleOutlineIcon />}
            sx={{
              background: "linear-gradient(135deg, #FF6B35 0%, #E23744 100%)",
              color: "#FFFFFF",
              fontWeight: "800",
              px: 3.5,
              py: 1.4,
              borderRadius: "16px",
              fontSize: "1rem",
              boxShadow: "0 8px 24px rgba(255, 107, 53, 0.4)",
              "&:hover": {
                background: "linear-gradient(135deg, #E23744 0%, #FF6B35 100%)",
                transform: "translateY(-2px)",
              },
            }}
          >
            Create Token
          </Button>
        </Box>
      </Paper>

      {/* MENU SECTION WITH CATEGORY FILTERS */}
      <Box id="menu-section">
        <Box display="flex" flexWrap="wrap" justifyContent="space-between" alignItems="center" gap={2} mb={3}>
          <Box display="flex" alignItems="center" gap={1.5}>
            <RestaurantMenuIcon sx={{ color: "#E23744", fontSize: 32 }} />
            <Typography variant="h5" fontWeight="800" sx={{ color: "#1C1C1C" }}>
              Explore Canteen Menu
            </Typography>
          </Box>

          {/* Category Chips */}
          <Box display="flex" gap={1} flexWrap="wrap">
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat;
              return (
                <Chip
                  key={cat}
                  label={cat}
                  clickable
                  onClick={() => setSelectedCategory(cat)}
                  sx={{
                    px: 2,
                    py: 2.2,
                    fontSize: "0.95rem",
                    fontWeight: "700",
                    borderRadius: "20px",
                    bgcolor: isSelected ? "#E23744" : "#FFFFFF",
                    color: isSelected ? "#FFFFFF" : "#1C1C1C",
                    border: isSelected ? "none" : "1px solid #FFE4DD",
                    boxShadow: isSelected ? "0 6px 18px rgba(226, 55, 68, 0.3)" : "none",
                    "&:hover": {
                      bgcolor: isSelected ? "#E23744" : "#FFF0EB",
                    },
                  }}
                />
              );
            })}
          </Box>
        </Box>

        {/* Menu Cards Grid */}
        <Grid container spacing={3}>
          {filteredMenuItems.map((item) => {
            return (
              <Grid item xs={12} sm={6} md={4} lg={3} key={item.id}>
                <Card className="food-card" elevation={0} sx={{ bgcolor: "#FFFFFF", height: "100%", display: "flex", flexDirection: "column" }}>
                  <Box className="food-card-img-wrapper">
                    <CardMedia
                      component="img"
                      image={item.image}
                      alt={item.name}
                      className="food-card-img"
                    />

                    {/* Veg / Non-Veg Indicator Badge */}
                    <Box
                      sx={{
                        position: "absolute",
                        top: 12,
                        left: 12,
                        bgcolor: "#FFFFFF",
                        borderRadius: "8px",
                        p: 0.5,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
                      }}
                    >
                      <DotIcon sx={{ color: item.type === "veg" ? "#10B981" : "#E23744", fontSize: 18 }} />
                    </Box>

                    {/* In Stock Badge */}
                    <Chip
                      label="Available"
                      size="small"
                      sx={{
                        position: "absolute",
                        top: 12,
                        right: 12,
                        bgcolor: "rgba(16, 185, 129, 0.9)",
                        color: "#FFFFFF",
                        fontWeight: "700",
                        fontSize: "0.75rem",
                      }}
                    />
                  </Box>

                  <CardContent sx={{ p: 2.5, flexGrow: 1, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                    <Box>
                      <Typography variant="subtitle2" color="text.secondary" fontWeight="600">
                        {item.category}
                      </Typography>
                      <Typography variant="h6" fontWeight="700" sx={{ mb: 1, color: "#1C1C1C" }}>
                        {item.name}
                      </Typography>
                    </Box>

                    <Box mt={2}>
                      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                        <Typography variant="h6" fontWeight="800" sx={{ color: "#E23744" }}>
                          ₹{item.price}
                        </Typography>
                      </Box>

                      {/* Select & Create Token Button */}
                      <Button
                        fullWidth
                        variant="contained"
                        onClick={() => handleOpenIssueModal(item)}
                        startIcon={<TokenIcon />}
                        sx={{
                          bgcolor: "#E23744",
                          color: "#FFFFFF",
                          fontWeight: "700",
                          borderRadius: "14px",
                          py: 1,
                          "&:hover": {
                            bgcolor: "#FF6B35",
                          },
                        }}
                      >
                        Create Token
                      </Button>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      </Box>

      {/* ANALYTICS CHARTS SECTION */}
      <CanteenCharts tokens={tokens} />

      {/* TOKEN DIRECTORY TABLE */}
      <Box id="orders-section">
        <TokenTable
          tokens={tokens}
          setEditToken={handleSelectEditToken}
          fetchTokens={fetchTokens}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          showNotification={showNotification}
        />
      </Box>
    </Box>
  );
}

export default Home;