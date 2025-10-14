<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Rooms
        Schema::table('rooms', function (Blueprint $table) {
            $table->foreignId('tenant_id')->after('id')->nullable()->constrained('tenants')->onDelete('cascade');
            $table->index('tenant_id');
        });

        // Customers
        Schema::table('customers', function (Blueprint $table) {
            $table->foreignId('tenant_id')->after('id')->nullable()->constrained('tenants')->onDelete('cascade');
            $table->index('tenant_id');
            // Supprimer l'index unique global sur email s'il existe
            $table->dropUnique(['email']);
            // Ajouter un index unique par tenant
            $table->unique(['tenant_id', 'email'], 'unique_email_per_tenant');
        });

        // Bookings
        Schema::table('bookings', function (Blueprint $table) {
            $table->foreignId('tenant_id')->after('id')->nullable()->constrained('tenants')->onDelete('cascade');
            $table->index('tenant_id');
        });

        // Payments (si la table existe)
        if (Schema::hasTable('payments')) {
            Schema::table('payments', function (Blueprint $table) {
                $table->foreignId('tenant_id')->after('id')->nullable()->constrained('tenants')->onDelete('cascade');
                $table->index('tenant_id');
            });
        }
    }

    public function down(): void
    {
        Schema::table('rooms', function (Blueprint $table) {
            $table->dropForeign(['tenant_id']);
            $table->dropIndex(['tenant_id']);
            $table->dropColumn('tenant_id');
        });

        Schema::table('customers', function (Blueprint $table) {
            $table->dropUnique('unique_email_per_tenant');
            $table->dropForeign(['tenant_id']);
            $table->dropIndex(['tenant_id']);
            $table->dropColumn('tenant_id');
            $table->unique('email');
        });

        Schema::table('bookings', function (Blueprint $table) {
            $table->dropForeign(['tenant_id']);
            $table->dropIndex(['tenant_id']);
            $table->dropColumn('tenant_id');
        });

        if (Schema::hasTable('payments')) {
            Schema::table('payments', function (Blueprint $table) {
                $table->dropForeign(['tenant_id']);
                $table->dropIndex(['tenant_id']);
                $table->dropColumn('tenant_id');
            });
        }
    }
};
