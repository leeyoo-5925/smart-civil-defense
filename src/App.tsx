import { useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import AppShell from '@/components/layout/AppShell';
import Dashboard from '@/pages/Dashboard';
import DigitalTwin from '@/pages/DigitalTwin';
import Monitor from '@/pages/Monitor';
import WorkOrder from '@/pages/WorkOrder';
import Inspection from '@/pages/Inspection';
import RenovationSimulation from '@/pages/RenovationSimulation';
import AiAssistant from '@/pages/AiAssistant';
import PlanEditor from '@/pages/PlanEditor';
import Simulation3D from '@/pages/Simulation3D';
import SupervisionMap from '@/pages/SupervisionMap';
import PublicService from '@/pages/PublicService';
import Ledger from '@/pages/Ledger';
import Rectification from '@/pages/Rectification';
import PlanImport from '@/pages/PlanImport';
import PlanSlice from '@/pages/PlanSlice';
import PlanOrg from '@/pages/PlanOrg';
import ConvertOverview from '@/pages/ConvertOverview';
import ConvertSpecial from '@/pages/ConvertSpecial';
import ConvertSchedule from '@/pages/ConvertSchedule';
import ConvertReverse from '@/pages/ConvertReverse';
import PublicAdmin from '@/pages/PublicAdmin';
import Ontology from '@/pages/Ontology';
import ConvertLedger from '@/pages/ConvertLedger';
import Fuse from '@/pages/Fuse';
import Reality from '@/pages/Reality';
import DomainPlaceholder from '@/components/ui/DomainPlaceholder';
import {
  PLAN_MATCH_CONFIG,
} from '@/data/hopPages';
import { useAppStore } from '@/store/appStore';

function App() {
  // 全局每秒时钟 tick
  useEffect(() => {
    const timer = window.setInterval(() => useAppStore.getState().tick(), 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <HashRouter>
      <Routes>
        <Route element={<AppShell />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/twin" element={<DigitalTwin />} />
          <Route path="/monitor" element={<Monitor />} />
          <Route path="/workorder" element={<WorkOrder />} />
          <Route path="/inspection" element={<Inspection />} />
          <Route path="/renovation" element={<RenovationSimulation />} />
          <Route path="/assistant" element={<AiAssistant />} />
          <Route path="/plan" element={<PlanEditor />} />
          <Route path="/simulation" element={<Simulation3D />} />
          <Route path="/supervision" element={<SupervisionMap />} />
          <Route path="/ledger" element={<Ledger />} />
          <Route path="/rectify" element={<Rectification />} />
          <Route path="/public" element={<PublicService />} />
          <Route path="/public-admin" element={<PublicAdmin />} />
          <Route path="/plan-import" element={<PlanImport />} />
          <Route path="/plan-slice" element={<PlanSlice />} />
          <Route path="/plan-org" element={<PlanOrg />} />
          <Route path="/plan-match" element={<DomainPlaceholder {...PLAN_MATCH_CONFIG} />} />
          <Route path="/convert" element={<ConvertOverview />} />
          <Route path="/convert-special" element={<ConvertSpecial />} />
          <Route path="/convert-ledger" element={<ConvertLedger />} />
          <Route path="/convert-schedule" element={<ConvertSchedule />} />
          <Route path="/convert-reverse" element={<ConvertReverse />} />
          <Route path="/ontology" element={<Ontology />} />
          <Route path="/fuse" element={<Fuse />} />
          <Route path="/reality" element={<Reality />} />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}

export default App;
