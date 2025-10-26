import AppLayout from '@/layouts/app-layout';
import { Head, useForm, usePage } from '@inertiajs/react';
import { type PageProps } from '@inertiajs/core';
import { type BreadcrumbItem, type Role, type Permission } from '@/types';
import { FormEventHandler } from 'react';

interface EditRoleProps extends PageProps {
    role: Role;
    permissions: Permission[];
    rolePermissions: string[];
}

export default function Edit() {
    const { role, permissions, rolePermissions } = usePage<EditRoleProps>().props;

    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: 'Admin',
            href: '#',
        },
        {
            title: 'Roles',
            href: '/admin/roles',
        },
        {
            title: `Edit ${role.name}`,
            href: `/admin/roles/${role.id}/edit`,
        },
    ];

    const { data, setData, put, processing, errors } = useForm({
        name: role.name || '',
        permissions: rolePermissions || ([] as string[]),
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        put(route('admin.roles.update', role.id));
    };

    const handlePermissionChange = (permissionName: string) => {
        setData((prevData) => ({
            ...prevData,
            permissions: prevData.permissions.includes(permissionName)
                ? prevData.permissions.filter((name) => name !== permissionName)
                : [...prevData.permissions, permissionName],
        }));
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit Role - ${role.name}`} />
            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <h2 className="text-2xl font-semibold leading-tight">Edit Role: {role.name}</h2>
                <div className="relative min-h-screen flex-1 overflow-hidden rounded-xl border border-sidebar-border/70 p-4 md:min-h-min dark:border-sidebar-border">
                    <form onSubmit={submit} className="space-y-6">
                        <div>
                            <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Role Name
                            </label>
                            <input
                                id="name"
                                type="text"
                                name="name"
                                value={data.name}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50 dark:bg-gray-700 dark:border-gray-600 dark:text-white p-2"
                                onChange={(e) => setData('name', e.target.value)}
                                required
                            />
                            {errors.name && <div className="text-sm text-red-600">{errors.name}</div>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Permissions
                            </label>
                            <div className="mt-2 grid grid-cols-2 gap-4">
                                {permissions.map((permission) => (
                                    <div key={permission.id} className="flex items-center">
                                        <input
                                            type="checkbox"
                                            id={`permission-${permission.id}`}
                                            name="permissions[]"
                                            value={permission.name}
                                            checked={data.permissions.includes(permission.name)}
                                            onChange={() => handlePermissionChange(permission.name)}
                                            className="rounded border-gray-300 text-blue-600 shadow-sm focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600"
                                        />
                                        <label htmlFor={`permission-${permission.id}`} className="ml-2 text-sm text-gray-700 dark:text-gray-300">
                                            {permission.name}
                                        </label>
                                    </div>
                                ))}
                            </div>
                            {errors.permissions && <div className="text-sm text-red-600">{errors.permissions}</div>}
                        </div>

                        <div className="flex items-center justify-end">
                            <button
                                type="submit"
                                className="inline-flex items-center rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50"
                                disabled={processing}
                            >
                                Update Role
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
