<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class CheckResult extends Model {
 protected $fillable=['monitor_id','is_successful','status_code','response_time_ms','error_message','checked_at'];
 protected function casts(): array { return ['is_successful'=>'boolean','checked_at'=>'datetime']; }
 public function monitor(){ return $this->belongsTo(Monitor::class); }
}
