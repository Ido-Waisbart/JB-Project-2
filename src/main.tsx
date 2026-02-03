import { createRoot } from 'react-dom/client'
import { Layout } from './Components/LayoutArea/Layout/Layout'
import './index.css'
import { BrowserRouter } from 'react-router-dom'

import { ThemeProvider, CssBaseline, createTheme } from "@mui/material";
import React from 'react';
import { Provider } from 'react-redux';
import { store } from './Redux/Store';

const theme = createTheme({
    palette: {
        mode: "dark", // or "light"
        primary: {
            main: "#F5C857",
            light: "#FFEE91",
            dark: "#E2852E",
            contrastText: '#fff',
        },
        secondary: {
            main: "#ABE0F0",
        },
    },
    typography: {
        fontFamily: "Comfortaa, Inter, Arial, sans-serif",
    },
    shape: {
        borderRadius: 8,
    },
    components: {
        MuiGrid: {
            styleOverrides: {
                container: {
                    justifyContent: "center",
                    alignItems: "center",
                },
            },
        },
    },
});

// React.StrictMode helps catch potential problems during development
// For production error boundaries, consider adding an ErrorBoundary component
createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
        <BrowserRouter>
            <ThemeProvider theme={theme}>
                <CssBaseline />
                <Provider store={store}>
                    <Layout />
                </Provider>
            </ThemeProvider>
        </BrowserRouter>
    </React.StrictMode>
)
