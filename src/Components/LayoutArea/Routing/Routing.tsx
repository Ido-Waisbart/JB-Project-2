import { Navigate, Route, Routes } from "react-router-dom";
import "./Routing.css";
import { Home } from "../../PageArea/Home/Home";
import { About } from "../../PageArea/About/About";
import { Page404 } from "../../PageArea/Page404/Page404";
import { RealTimeReport } from "../../PageArea/RealTimeReport/RealTimeReport";
import { AiRecommendation } from "../../PageArea/AiRecommendation/AiRecommendation";

export function Routing() {
    return (
        <div className="Routing">

            <Routes>
                <Route path="/" element={<Navigate to="/home" />} />
                <Route path="/home" element={<Home />} />
                <Route path="/realtime" element={<RealTimeReport />} />
                <Route path="/ai" element={<AiRecommendation />} />
                <Route path="/about" element={<About />} />
                <Route path="*" element={<Page404 />} />
            </Routes>

        </div>
    );
}
