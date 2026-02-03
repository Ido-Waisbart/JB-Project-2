import { Box } from "@mui/material";
import { Menu } from "../Menu/Menu";
import { Routing } from "../Routing/Routing";
import "./Layout.css";

export function Layout() {
    return (
        <Box className="Layout" width="100%" minHeight="100vh" paddingBottom="20vh" marginTop="10vh">
            <nav>
                <Menu />
            </nav>

            <main>
                <Routing />
            </main>
        </Box>
    );
}
