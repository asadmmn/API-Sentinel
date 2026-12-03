<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class Monitor extends Model {
 protected $fillable=['user_id','name','url','method','interval_seconds','timeout_seconds','expected_status','is_active','status','last_checked_at','next_check_at'];
 protected function casts(): array { return ['is_active'=>'boolean','last_checked_at'=>'datetime','next_check_at'=>'datetime']; }
 public function user(){ return $this->belongsTo(User::class); }
 public function checks(){ return $this->hasMany(CheckResult::class); }
 public function incidents(){ return $this->hasMany(Incident::class); }
}
