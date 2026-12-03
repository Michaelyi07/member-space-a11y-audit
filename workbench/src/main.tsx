import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createHashRouter, RouterProvider } from 'react-router-dom';
import Shell from './Shell';
import CommandPalette from './components/CommandPalette';
import LoginPage from './pages/LoginPage';
import { MemberListPage, Member360Page } from './pages/MemberPages';
import { SopExecPage, OpportunityKanbanPage, BdFunnelPage } from './pages/BizPages';
import { QuotationPage, RoomStatusPage, DashboardPage } from './pages/OpsPages';
import {
  KnowledgeQaPage, ReviewQueuePage, SettingsPage,
  MessagesPage, TasksPage, ResourcesPage,
} from './pages/WorkPages';
import './styles.css';

const router = createHashRouter([
  {
    path: '/',
    element: <Shell />,
    children: [
      { index: true, element: <MemberListPage /> },
      { path: 'members', element: <MemberListPage /> },
      { path: 'member-360', element: <Member360Page /> },
      { path: 'sop-exec', element: <SopExecPage /> },
      { path: 'opportunity-kanban', element: <OpportunityKanbanPage /> },
      { path: 'bd-funnel', element: <BdFunnelPage /> },
      { path: 'quotation', element: <QuotationPage /> },
      { path: 'room-status', element: <RoomStatusPage /> },
      { path: 'dashboard', element: <DashboardPage /> },
      { path: 'knowledge-qa', element: <KnowledgeQaPage /> },
      { path: 'review-queue', element: <ReviewQueuePage /> },
      { path: 'settings', element: <SettingsPage /> },
      { path: 'messages', element: <MessagesPage /> },
      { path: 'tasks', element: <TasksPage /> },
      { path: 'resources', element: <ResourcesPage /> },
    ],
  },
  { path: '/login', element: <LoginPage /> },
]);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
    {/* global ⌘K palette available on every page including 登录 */}
    <CommandPalette />
  </StrictMode>
);
