import { Box, Typography } from "@mui/material";
import RealTimeChart from "../../RealTimeChartArea/RealTimeChart/RealTimeChart";
import "./RealTimeReport.css";

export function RealTimeReport() {
    return (
        <div className="RealTimeReport">
            <Box sx={{ 
                display: 'flex', 
                justifyContent: 'center', 
                alignItems: 'center',
                padding: '2rem 0',
                width: '100%'
            }}>
                <Typography variant="h3" component="h1" sx={{ fontSize: { xs: '2rem', md: '3rem' } }}>
                    Real Time Cryptocurrency Report
                </Typography>
            </Box>

            <RealTimeChart/>

        </div>
    );
}
