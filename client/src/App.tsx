import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import CampaignDetail from "./pages/CampaignDetail";
import "./App.css";

function App() {
	return (
		<Router>
			<div className="app-container">
				<Navbar />
				
				<main className="main-content">
					<Routes>
						<Route path="/" element={<Home />} />
						<Route path="/campaign/:id" element={<CampaignDetail />} />
						<Route path="/admin/dashboard" element={<div className="container section"><h2>Dashboard Admin (Segera Datang)</h2></div>} />
					</Routes>
				</main>

				<footer className="footer">
					<div className="container footer-content">
						<p>&copy; {new Date().getFullYear()} WakafBareng. Platform tepercaya untuk membangun umat.</p>
					</div>
				</footer>
			</div>
		</Router>
	);
}

export default App;
