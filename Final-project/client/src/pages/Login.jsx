import { useRef, useState, useContext } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Form, FormGroup, FormLabel, FormControl, FormCheck, Button } from "react-bootstrap";
import toast from "react-hot-toast";
import { API } from "../api/api";
import { ThemeContext } from "../context/ThemeContext";
import { login } from "../store/slices/userSlice";
import { errorHandler } from "../utils/error-handler";

export const Login = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const emailRef = useRef();
    const passwordRef = useRef();
    const [keepSession, setKeepSession] = useState(false);
    const { inputBg, inputBorder, textColor } = useContext(ThemeContext);
    
    async function onSubmit(event) {
        event.preventDefault();
        try {
            const data = {
                email: emailRef.current.value,
                password: passwordRef.current.value
            };
            const url = '/api/v1/auth/login';
            const response = await API.post(url, data);
            // Always store token in localStorage for current session
            localStorage.setItem("token", response.data?.data?.token);
            dispatch(login(response.data?.data?.user));
            toast.success(response.data?.message);
            navigate("/");
        } catch (error) {
            errorHandler(error);
        }
    }
    
    return (
        <div>
            <Form onSubmit={onSubmit}>
                <h3 style={{ color: textColor }}>Welcome Back!</h3>
                <p className="mb-5" style={{ color: textColor }}>Sign in to continue</p>
                <FormGroup className="mb-3">
                    <FormLabel className="fw-bold" htmlFor="email" style={{ color: textColor }}>
                        Email
                    </FormLabel>
                    <FormControl 
                        type="email" 
                        name="email" 
                        id="email" 
                        placeholder="Enter your email"
                        required
                        ref={emailRef}
                        style={{ backgroundColor: inputBg, borderColor: inputBorder, color: textColor }}
                    />
                </FormGroup>

                <FormGroup className="mb-3">
                    <FormLabel className="fw-bold" htmlFor="password" style={{ color: textColor }}>
                        Password
                    </FormLabel>
                    <FormControl 
                        type="password" 
                        name="password" 
                        id="password" 
                        placeholder="Enter your password"
                        required
                        ref={passwordRef}
                        style={{ backgroundColor: inputBg, borderColor: inputBorder, color: textColor }}
                    />
                </FormGroup>
                <FormGroup className="mb-3 d-flex gap-2 align-items-center">
                    <FormCheck
                        type="checkbox"
                        name="store-session"
                        id="store-session"
                        checked={keepSession}
                        onChange={() => setKeepSession((prev) => !prev)}
                    />
                    <FormLabel className="fw-bold m-0 d-flex gap-2 align-items-center" htmlFor="store-session" style={{ color: textColor }}>
                        Keep me signed in
                    </FormLabel>
                </FormGroup>

                <Button type="submit" className="fw-bold w-100">Login</Button>
            </Form>
        </div>
    );
}

