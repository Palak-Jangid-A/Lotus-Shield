import { Navigate, Route, Routes } from 'react-router-dom'
import { SimulationProvider } from './context/SimulationContext'
import { AppShell } from './components/layout/AppShell'
import Overview from './pages/Overview'
import SolarPanel3D from './pages/SolarPanel3D'
import PerformanceMonitoring from './pages/PerformanceMonitoring'
import DustDetection from './pages/DustDetection'
import CleaningSimulation from './pages/CleaningSimulation'
import FaultDiagnosis from './pages/FaultDiagnosis'
import Analytics from './pages/Analytics'
import LotusEffect from './pages/LotusEffect'

export default function App() {
  return (
    <SimulationProvider>
      <Routes>
        <Route element={<AppShell />}>
          <Route path="/" element={<Overview />} />
          <Route path="/panel-3d" element={<SolarPanel3D />} />
          <Route path="/performance" element={<PerformanceMonitoring />} />
          <Route path="/dust" element={<DustDetection />} />
          <Route path="/cleaning" element={<CleaningSimulation />} />
          <Route path="/faults" element={<FaultDiagnosis />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/lotus" element={<LotusEffect />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </SimulationProvider>
  )
}
