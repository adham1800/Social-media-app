import toast from "react-hot-toast";

export function errorHandler(error) {
    const response = error.response;
    let message = "Something Wrong!";
    if (response) {
        const data = response.data;
        if (data) {
            if (Array.isArray(data.messages)) {
                return data.messages.map((m) => toast.error(m));
            } else if (data.message) {
                return toast.error(data.message);
            }
        }
    }
    return toast.error(message);
}