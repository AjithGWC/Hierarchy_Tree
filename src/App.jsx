import { useState } from "react";
import "./App.css";
import ChartComponent from "./components/ChartComponent";

function App() {
  const [count, setCount] = useState(0);

  return (
    <div>
      <h2 style={{ textAlign: "center" }}>Force Directed Chart</h2>
      <ChartComponent />
    </div>
  );
}

export default App;
