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

        // Define permissions (you can add more as needed)
        Permission::firstOrCreate(['name' => 'manage tickets']);
        Permission::firstOrCreate(['name' => 'view own tickets']);
        Permission::firstOrCreate(['name' => 'create tickets']);

        // Assign permissions to roles
        $adminRole->givePermissionTo(['manage tickets', 'view own tickets', 'create tickets']);
        $customerRole->givePermissionTo(['view own tickets', 'create tickets']);

        // Create or find an Admin user
        $adminUser = User::firstOrCreate(
            ['email' => 'test@example.com'],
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
    }
}
