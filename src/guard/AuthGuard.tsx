import React from "react";
import CookieService from "../service/cookie/CookieService.ts";

interface AuthGuardProps {
    element: React.ReactElement;
}

export const AuthGuard: React.FC<AuthGuardProps> = ({ element }) => {
    const isAuthenticated = !!CookieService.getToken("authToken");

    if (!isAuthenticated) {
        document.cookie = "currentApp=PHARMACY; path=/; secure; samesite=None";
        window.location.href = "http://localhost:4200/";
        return null;
    }

    return element;
};