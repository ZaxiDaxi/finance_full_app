import { FinanceContext } from "./FinanceContext";
import { useContext } from "react";

export function useFinance() {
  return useContext(FinanceContext);
}