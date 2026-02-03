import { Box } from "@mui/material";
import "./About.css";

export function About() {
    return (
        <Box className="About" paddingTop="10vh" sx={{
                display: "flex", justifyContent: "center", alignItems: "center",
            }} >
            <Box width="40%" sx={{
                display: "flex", flexDirection: "column", gap: "16px",
            }} >

                <Box>
                    <p>
                        This website was made by <span className="about-dev-text">Ido Waisbart</span>.
                    </p>
                    <Box sx={{
                        width: "100%",
                        display: "flex", justifyContent: "center", alignItems: "center",
                        margin: "16px 0",
                    }}>
                        <img src="me.jpg" style={{ height: "15vh", }} />
                    </Box>
                    <p>
                        It gives information and AI suggestions about all cryptocurrencies.
                    </p>
                </Box>

                <br />

                <h2>Home Page</h2>
                <p>
                    Use the <u>grid</u> to view the list of CryptoCurrencies.<br />
                    Each coin's card contains info about the value in USD, EUR and ILS.<br />
                    Select up to 5 coins here, to use them in the other pages of the website.<br />
                    Select more than 5, and you will be prompted to remove one selection.
                </p>
                <p>
                    Use the <u>search bar</u> to filter out coins based on their names and symbols.
                </p>

                <h2>Real-Time Graph Page</h2>
                <p>
                    View the coins selected in the home page in a real-time graph,<br />
                    depicting how the coins' values relate to each other as time goes on.
                </p>

                <h2>AI Recommendations Page</h2>
                <p>
                    Ask OpenAI's ChatGPT about the coins selected in the home page,<br />
                    and get recommendations about whether or not to invest in each of them.
                </p>

            </Box>
        </Box>
    );
}
