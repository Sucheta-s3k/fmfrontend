import React, { lazy } from 'react';
import { AdminSidebar } from '../../components/admin/AdminSidebar';
import { AdminHeader } from '../../components/admin/AdminHeader';

const CMS = lazy(() => import('../../../components/CMS.jsx'));
const CmsGate = lazy(() => import('../../../components/CmsGate.jsx'));

export const AdminCmsPage = () => (
  <div id="app-shell" className="min-h-screen flex flex-col md:flex-row">
    <AdminSidebar />
    <div className="flex-1 flex flex-col min-w-0 bg-[#F8F9FD] dark:bg-[#0F172A]">
      <AdminHeader />
      <CmsGate>
        <CMS />
      </CmsGate>
    </div>
  </div>
);
