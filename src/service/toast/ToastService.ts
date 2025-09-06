import { toast, type ToastOptions } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const defaultOptions: ToastOptions = {
    position: "top-right",
    autoClose: 5000,
    hideProgressBar: false,
    closeOnClick: true,
    pauseOnHover: true,
    draggable: true,
    progress: undefined,
    theme: "light",
};

const ToastService = {
    success(message: string, options?: ToastOptions) {
        toast.success(message, { ...defaultOptions, ...options });
    },
    error(message: string, options?: ToastOptions) {
        toast.error(message, { ...defaultOptions, ...options });
    },
    info(message: string, options?: ToastOptions) {
        toast.info(message, { ...defaultOptions, ...options });
    },
    warning(message: string, options?: ToastOptions) {
        toast.warning(message, { ...defaultOptions, ...options });
    },
};

export default ToastService;