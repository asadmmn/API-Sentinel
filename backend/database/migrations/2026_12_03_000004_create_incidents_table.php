<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
return new class extends Migration {
 public function up(): void { Schema::create('incidents',function(Blueprint $table){$table->id();$table->foreignId('monitor_id')->constrained()->cascadeOnDelete();$table->string('title',180);$table->string('status',20)->default('open');$table->timestamp('opened_at');$table->timestamp('resolved_at')->nullable();$table->timestamps();$table->index(['monitor_id','status']);}); }
 public function down(): void { Schema::dropIfExists('incidents'); }
};
