import { Navigate, Route, Routes } from 'react-router-dom'
import { Site } from './site/Site'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Site />} />
      <Route path="/qubit" element={<Site />} />
      <Route path="/atomo" element={<Navigate to="/" replace />} />
      <Route path="/fundo" element={<Site />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
