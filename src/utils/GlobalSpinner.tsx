import React from "react";
import LoadingSpinner from "./LoadingSpinner";
import { useLoading } from "../context/LoadingContext";

const GlobalSpinner: React.FC = () => {
    const { isLoading } = useLoading();

    if (!isLoading) return null;

    return <LoadingSpinner message="Loading..." theme="dark" />;
};

export default GlobalSpinner;