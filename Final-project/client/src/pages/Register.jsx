import React, { useRef, useState, useContext } from "react";
import { Button, Form, FormCheck, FormControl, FormGroup, FormLabel, Row, Col, Image } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import SIGNUP_IMAGE from "../assets/signup.avif";
import toast from "react-hot-toast";
import { API } from "../api/api";
import { ThemeContext } from "../context/ThemeContext";
import { errorHandler } from "../utils/error-handler";
export const Register = () => {

    const nameRef = useRef();
const emailRef = useRef();
const passwordRef = useRef();

const[isAgree, setIsAgree] = useState(false);
const { inputBg, inputBorder, textColor } = useContext(ThemeContext);

const go = useNavigate();

async function onSubmit(event) {
    event.preventDefault();

    try {
        const data={
            name:nameRef.current.value,
            email:emailRef.current.value,
            password:passwordRef.current.value
        };
        const url = '/api/v1/auth/register'
        const response = await API.post(url,data);
        toast.success(response.data?.message ?? "Account created successfully")
        go("/auth/login")
    }
    catch(error) {
        errorHandler(error);
    }
}
    return (<div> 
        
        <Row className="align-items-center">
            <Col md={6}>
        <h3 style={{ color: textColor }}>Get started Now</h3>
        <Form onSubmit={onSubmit}>
<FormGroup className="mb-3">
    <FormLabel className="fw-bold" htmlFor="name" style={{ color: textColor }}>
        Name
    </FormLabel>
    <FormControl 
    type="text" 
    name="name" 
    id="name" 
    placeholder="Enter your name"
    required
    ref={nameRef}
    style={{ backgroundColor: inputBg, borderColor: inputBorder, color: textColor }}/>
    
</FormGroup>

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
    style={{ backgroundColor: inputBg, borderColor: inputBorder, color: textColor }}/>
</FormGroup>

<FormGroup className="mb-3">
    <FormLabel className="fw-bold"  htmlFor="password" style={{ color: textColor }}>
        Password
    </FormLabel>
    <FormControl 
    type="password" 
    name="password" 
    id="password" 
    placeholder="Enter your password"
    required
    ref={passwordRef}
    style={{ backgroundColor: inputBg, borderColor: inputBorder, color: textColor }}/>
</FormGroup>

<FormGroup className="mb-3 d-flex gap-2 align-items-center">
    <FormCheck
    type="checkbox"
    name="policy"
    id="policy"
    required
    checked={isAgree}
    onChange={() => setIsAgree((prev) => !prev)}
    /><FormLabel className="fw-bold m-0 d-flex gap-2 align-items-center" htmlFor="policy" style={{ color: textColor }}>I agree to the <a href="" target="">terms and policy</a></FormLabel>
</FormGroup>
<Button disabled={!isAgree} type="submit" className="fw-bold w-100">Signup</Button>
        </Form>
        </Col>
        <Col md={6}>
            <Image src={SIGNUP_IMAGE} alt="Signup" rounded/>
            </Col>
        </Row>
        </div>);
}