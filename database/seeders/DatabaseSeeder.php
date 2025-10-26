<?php

namespace Database\Seeders;

use App\Models\User;
// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Create roles
        $adminRole = Role::firstOrCreate(['name' => 'Admin']);
        $customerRole = Role::firstOrCreate(['name' => 'Customer']);
        $supportRole = Role::firstOrCreate(['name' => 'Support']);

        // Define permissions (you can add more as needed)
        Permission::firstOrCreate(['name' => 'manage tickets']);
        Permission::firstOrCreate(['name' => 'view own tickets']);
        Permission::firstOrCreate(['name' => 'create tickets']);
        Permission::firstOrCreate(['name' => 'assign tickets']);
        Permission::firstOrCreate(['name' => 'reply to tickets']);

        // Assign permissions to roles
        $adminRole->givePermissionTo(['manage tickets', 'view own tickets', 'create tickets', 'assign tickets', 'reply to tickets']);
        $customerRole->givePermissionTo(['view own tickets', 'create tickets', 'reply to tickets']);
        $supportRole->givePermissionTo(['view own tickets', 'reply to tickets', 'assign tickets']);

        // Create or find an Admin user
        $adminUser = User::firstOrCreate(
            ['email' => 'admin@example.com'],
            [
                'name' => 'Admin User',
                'password' => bcrypt('password'),
                'email_verified_at' => now(),
            ]
        );
        $adminUser->assignRole('Admin');

        // Create or find a Customer user
        $customerUser = User::firstOrCreate(
            ['email' => 'customer@example.com'],
            [
                'name' => 'Customer User',
                'password' => bcrypt('password'),
                'email_verified_at' => now(),
            ]
        );
        $customerUser->assignRole('Customer');

        // Create or find a Support user
        $supportUser = User::firstOrCreate(
            ['email' => 'support@example.com'],
            [
                'name' => 'Support User',
                'password' => bcrypt('password'),
                'email_verified_at' => now(),
            ]
        );
        $supportUser->assignRole('Support');
    }
}
