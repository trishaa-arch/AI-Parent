import { createContext, useContext } from "react";
 
interface ChildContextType {
  selectedChildId: string | null;
  setSelectedChildId: (id: string) => void;
}
 
export const ChildContext = createContext<ChildContextType>({
  selectedChildId: null,
  setSelectedChildId: () => {},
});
 
export const useChild = () => useContext(ChildContext);
 