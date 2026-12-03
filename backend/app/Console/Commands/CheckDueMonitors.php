<?php
namespace App\Console\Commands;
use App\Models\Monitor;
use App\Services\ApiMonitorChecker;
use Illuminate\Console\Command;
class CheckDueMonitors extends Command {
 protected $signature='monitors:check-due';
 protected $description='Run checks for active API monitors that are due';
 public function handle(ApiMonitorChecker $checker): int {
  $count=0;
  Monitor::query()->where('is_active',true)->where(fn($q)=>$q->whereNull('next_check_at')->orWhere('next_check_at','<=',now()))->orderBy('id')->chunkById(100,function($items)use($checker,&$count){foreach($items as $monitor){$checker->check($monitor);$count++;}});
  $this->info("Checked {$count} monitor(s).");return self::SUCCESS;
 }
}
