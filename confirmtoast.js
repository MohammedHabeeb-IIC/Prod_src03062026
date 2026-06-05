import { ToastContainer, toast } from "react-toastify";
import "./confirmtoast.css";

const confirmToast = (message, onConfirm) => {
    toast(
        ({ closeToast }) => (
            <div className="confirm-toast-container">
                <p className="confirm-toast-message">{message}</p>

                <div className="confirm-toast-buttons">
                    <button
                        className="confirm-btn yes"
                        onClick={() => {
                            onConfirm();
                            closeToast();
                        }}
                    >
                        Yes
                    </button>

                    <button
                        className="confirm-btn no"
                        onClick={closeToast}
                    >
                        No
                    </button>
                </div>
            </div>
        ),
        {
            autoClose: false,
            closeOnClick: false,
            position: "top-center",  // Center of screen
            className: "confirm-toast-wrapper"
        }
    );
};

export default confirmToast;