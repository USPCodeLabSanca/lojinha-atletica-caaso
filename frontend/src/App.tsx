import { Route, Routes } from 'react-router'
import HomePage from './routes/HomePage/homepage'

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
    </Routes>
  )
}

export default App
