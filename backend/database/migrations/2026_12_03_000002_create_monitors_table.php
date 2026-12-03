<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
return new class extends Migration {
 public function up(): void { Schema::create('monitors',function(Blueprint $table){$table->id();$table->foreignId('user_id')->constrained()->cascadeOnDelete();$table->string('name',120);$table->string('url',2048);$table->string('method',8)->default('GET');$table->unsignedSmallInteger('interval_seconds')->default(60);$table->unsignedTinyInteger('timeout_seconds')->default(10);$table->unsignedSmallInteger('expected_status')->default(200);$table->boolean('is_active')->default(true);$table->string('status',20)->default('pending');$table->timestamp('last_checked_at')->nullable();$table->timestamp('next_check_at')->nullable()->index();$table->timestamps();$table->index(['user_id','is_active']);}); }
 public function down(): void { Schema::dropIfExists('monitors'); }
};
