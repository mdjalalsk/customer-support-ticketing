import { AppContent } from '@/components/app-content';
import { AppShell } from '@/components/app-shell';
import { AppSidebar } from '@/components/app-sidebar';
import { AppSidebarHeader } from '@/components/app-sidebar-header';
import { type BreadcrumbItem } from '@/types';
import { type PropsWithChildren } from 'react';
import { usePage } from '@inertiajs/react';
import { type PageProps } from '@inertiajs/core';
import { type User } from '@/types';

interface AppSidebarLayoutProps extends PageProps {
    breadcrumbs?: BreadcrumbItem[];
}

export default function AppSidebarLayout({
    children,
    breadcrumbs = [],
}: PropsWithChildren<AppSidebarLayoutProps>) {
    const { auth } = usePage().props;

    return (
        <AppShell variant="sidebar">
            <AppSidebar user={auth.user} />
            <AppContent variant="sidebar" className="overflow-x-hidden">
                <AppSidebarHeader breadcrumbs={breadcrumbs} />
                {children}
            </AppContent>
        </AppShell>
    );
}
