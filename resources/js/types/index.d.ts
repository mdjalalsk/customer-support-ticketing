import { InertiaLinkProps } from '@inertiajs/react';
import { LucideIcon } from 'lucide-react';

export interface Auth {
    user: User;
}

export interface BreadcrumbItem {
    title: string;
    href: string;
}

export interface NavGroup {
    title: string;
    items: NavItem[];
}

export interface NavItem {
    title: string;
    href: NonNullable<InertiaLinkProps['href']>;
    icon?: LucideIcon | null;
    isActive?: boolean;
}

export interface SharedData {
    name: string;
    quote: { message: string; author: string };
    auth: Auth;
    sidebarOpen: boolean;
    [key: string]: unknown;
}

export interface User {
    id: number;
    name: string;
    email: string;
    avatar?: string;
    email_verified_at: string | null;
    two_factor_enabled?: boolean;
    created_at: string;
    updated_at: string;
    roles: Array<{ id: number; name: string }>; // Added roles property
    [key: string]: unknown; // This allows for additional properties...
}

export interface Ticket {
    id: number;
    title: string;
    description: string;
    status: 'open' | 'in_progress' | 'closed';
    priority: 'low' | 'medium' | 'high';
    user_id: number;
    assigned_to: number | null;
    created_at: string;
    updated_at: string;
    user: User;
    assignedAgent: User | null;
    messages: TicketMessage[];
    comments: TicketComment[];
}

export interface TicketMessage {
    id: number;
    ticket_id: number;
    user_id: number;
    message: string;
    created_at: string;
    updated_at: string;
    user: User;
}

export interface TicketComment {
    id: number;
    ticket_id: number;
    user_id: number;
    comment: string;
    created_at: string;
    updated_at: string;
    user: User;
}

declare global {
    interface Window {
        Echo: import('laravel-echo').Echo;
        route: (name: string, params?: any) => string;
    }
}
