<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class Incident extends Model {
 protected $fillable=['monitor_id','title','status','opened_at','resolved_at'];
 protected function casts(): array { return ['opened_at'=>'datetime','resolved_at'=>'datetime']; }
 public function monitor(){ return $this->belongsTo(Monitor::class); }
}
