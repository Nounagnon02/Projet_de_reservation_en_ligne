<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        //
        Schema::create('customers', function (Blueprint $table) {
            $table->id();
            $table->string('role');
            $table->string('firstname');
            $table->string('lastname');
            $table->string('birth_town');
            $table->string('email')->unique()->nullable();
            $table->date('birth_day');
            $table->enum("sex", ['M', 'F']);
            $table->string('phone_number', 20);
            $table->string('identifiant')->unique();
            $table->string('password1');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations
     */
    public function down(): void
    {
        //
        Schema::dropIfExists('customers');
    }
};
