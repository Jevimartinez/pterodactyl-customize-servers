<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('ext_customize_servers_preferences', function (Blueprint $table) {
            $table->unsignedInteger('user_id')->primary();
            $table->foreign('user_id', 'csv_user_fk')->references('id')->on('users')->cascadeOnDelete();
            $table->unsignedInteger('revision');
            $table->json('settings');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ext_customize_servers_preferences');
    }
};
