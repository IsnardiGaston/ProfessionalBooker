import "./App.css";
import { Layout } from "./Layout/Layout";
import CalendarioComponent from "./components/Calendario/CalendarioComponent";

function App() {
  return (
    <>
      <Layout />
      <h1 className="text-9xl">Calendario</h1>
      <CalendarioComponent />
    </>
  );
}

export default App;
