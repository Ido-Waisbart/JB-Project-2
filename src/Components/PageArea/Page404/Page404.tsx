import { Box, Typography, Button } from "@mui/material";
import { Link } from "react-router-dom";
import "./Page404.css";

export function Page404() {
    return (
        <Box className="Page404" sx={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            minHeight: "60vh",
            gap: "2rem",
            padding: "2rem"
        }}>
            <Typography variant="h1" component="h1" sx={{ fontSize: { xs: '4rem', md: '6rem' }, fontWeight: 'bold' }}>
                404
            </Typography>
            <Typography variant="h4" component="h2" sx={{ textAlign: 'center' }}>
                Page Not Found
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ textAlign: 'center', maxWidth: '500px' }}>
                The page you're looking for doesn't exist or has been moved.
            </Typography>
            <Button 
                component={Link} 
                to="/home" 
                variant="contained" 
                color="primary"
                sx={{ marginTop: '1rem' }}
            >
                Go to Home
            </Button>
        </Box>
    );
}
