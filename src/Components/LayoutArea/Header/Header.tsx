import { Box } from "@mui/material";
import "./Header.css";
import { Parallax } from "react-parallax";

const CustomParallax = () =>
    (<div className="container">
        <Parallax
            bgImage="CryptoniteBanner.png"
            bgImageAlt="Cryptonite Banner"
            strength={200}
            style={{
                height: "90vh",
                backgroundSize: "cover",
                backgroundRepeat: "no-repeat",
            }}>
        </Parallax>
    </div>);

export function Header() {
    return (
        <Box className="Header" minHeight="40vh" sx={{ marginTop: "0vh", marginBottom: "20vh", }}>
            <CustomParallax />
        </Box>
    );
}
