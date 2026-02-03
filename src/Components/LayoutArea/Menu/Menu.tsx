import { NavLink } from "react-router-dom";
import "./Menu.css";
import { AppBar, Box, Stack } from "@mui/material";
import SearchIcon from '@mui/icons-material/Search';
import { Search, SearchIconWrapper, StyledInputBase } from "../Search/Search";
import { coinSlice } from "../../../Redux/CoinSlice";
import { store } from "../../../Redux/Store";

export function Menu() {
    function onSearchChange(event: React.ChangeEvent<HTMLInputElement>): void {
        const filter = event.target.value;
        let action = coinSlice.actions.filterCoins(filter);
        store.dispatch(action);
    }

    return (
        <AppBar position="fixed">
            <Stack className="Menu"
                width="100vw" minHeight="10vh"
                direction="row" spacing={5} justifyContent="center" alignItems="center"
            >
                <NavLink to="/home">Home</NavLink>
                <span> | </span>
                <NavLink to="/realtime">Real-Time Graphs</NavLink>
                <span> | </span>
                <NavLink to="/ai">AI Recommendations</NavLink>
                <span> | </span>
                <NavLink to="/about">About</NavLink>
                <span> | </span>
                <Box width="20vw">
                    <Search onChange={onSearchChange}>
                        <SearchIconWrapper>
                            <SearchIcon />
                        </SearchIconWrapper>
                        <StyledInputBase
                            placeholder="Search…"
                            inputProps={{ 'aria-label': 'search' }}
                        />
                    </Search>
                </Box>
            </Stack>
        </AppBar>
    );
}
