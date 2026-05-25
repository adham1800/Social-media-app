import React from "react";
import { Container } from "react-bootstrap";

export const Loading = () => {
    return <Container className="min-vh-100 d-flex align-items-center justify-content-center">
        <Spinner></Spinner>
    </Container>
}