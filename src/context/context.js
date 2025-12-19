import React, { Children, createContext } from "react";
import { useContext } from "react";
const DataContext = createContext({});
const context = ({ children }) => {

    return <DataContext.Provider value={{}}>{children}</DataContext.Provider>;
};

export default context;
