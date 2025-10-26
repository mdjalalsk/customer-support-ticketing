import AppLayout from '@/layouts/app-layout';
import { Head, useForm, usePage } from '@inertiajs/react';
import { type PageProps } from '@inertiajs/core';
import { type BreadcrumbItem, type User, type Role } from '@/types';
import { FormEventHandler } from 'react';

interface EditUserProps extends PageProps {
    user: User;
    roles: Role[];
    userRoles: string[];
}

export default function Edit() {
    const { user, roles, userRoles } = usePage<EditUserProps>().props;

    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: 'Admin',
            href: '#',
        },
        {
            title: 'Users',
            href: '/admin/users',
        },
        {
            title: `Edit ${user.name}`,
            href: `/admin/users/${user.id}/edit`,
        },
    ];

    const { data, setData, put, processing, errors } = useForm({
        name: user.name || '',
        email: user.email || '',
        password: '',
        roles: userRoles || ([] as string[]),
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        put(route('admin.users.update', user.id));
    };

    const handleRoleChange = (roleName: string) => {
        setData((prevData) => ({
            ...prevData,
            roles: prevData.roles.includes(roleName)
                ? prevData.roles.filter((name) => name !== roleName)
                : [...prevData.roles, roleName],
        }));
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit User - ${user.name}`} />
            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <h2 className="text-2xl font-semibold leading-tight">Edit User: {user.name}</h2>
                <div className="relative min-h-screen flex-1 overflow-hidden rounded-xl border border-sidebar-border/70 p-4 md:min-h-min dark:border-sidebar-border">
                    <form onSubmit={submit} className="space-y-6">
                        <div>
                            <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Name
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
                            <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Email
                            </label>
                            <input
                                id="email"
                                type="email"
                                name="email"
                                value={data.email}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50 dark:bg-gray-700 dark:border-gray-600 dark:text-white p-2"
                                onChange={(e) => setData('email', e.target.value)}
                                required
                            />
                            {errors.email && <div className="text-sm text-red-600">{errors.email}</div>}
                        </div>

                        <div>
                            <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Password (leave blank to keep current)
                            </label>
                            <input
                                id="password"
                                type="password"
                                name="password"
                                value={data.password}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50 dark:bg-gray-700 dark:border-gray-600 dark:text-white p-2"
                                onChange={(e) => setData('password', e.target.value)}
                            />
                            {errors.password && <div className="text-sm text-red-600">{errors.password}</div>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Roles
                            </label>
                            <div className="mt-2 grid grid-cols-2 gap-4">
                                {roles.map((role) => (
                                    <div key={role.id} className="flex items-center">
                                        <input
                                            type="checkbox"
                                            id={`role-${role.id}`}
                                            name="roles[]"
                                            value={role.name}
                                            checked={data.roles.includes(role.name)}
                                            onChange={() => handleRoleChange(role.name)}
                                            className="rounded border-gray-300 text-blue-600 shadow-sm focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600"
                                        />
                                        <label htmlFor={`role-${role.id}`} className="ml-2 text-sm text-gray-700 dark:text-gray-300">
                                            {role.name}
                                        </label>
                                    </div>
                                ))}
                            </div>
                            {errors.roles && <div className="text-sm text-red-600">{errors.roles}</div>}
                        </div>

                        <div className="flex items-center justify-end">
                            <button
                                type="submit"
                                className="inline-flex items-center rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50"
                                disabled={processing}
                            >
                                Update User
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
