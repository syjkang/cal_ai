import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import Calories from './pages/Calories';
import Entries from './pages/Entries';
import Todos from './pages/Todos';
import Calendar from './pages/Calendar';

function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/calories" element={<Calories />} />
          <Route path="/entries" element={<Entries />} />
          <Route path="/todos" element={<Todos />} />
          <Route path="/calendar" element={<Calendar />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;
