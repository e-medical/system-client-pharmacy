import "leaflet/dist/leaflet.css";
import "react-toastify/dist/ReactToastify.css";
import { ToastContainer } from "react-toastify";
import AppRoutes from "./routes.tsx";
import { setupInterceptors } from "./intetceptor/interceptor.ts";

function App() {
    return (
        <>
            <ToastContainer
                position="top-right"
                autoClose={5000}
                hideProgressBar={false}
                closeOnClick
                pauseOnHover
                draggable
                theme="light"
            />
            <AppRoutes />
        </>
    );
}

setupInterceptors();

export default App;