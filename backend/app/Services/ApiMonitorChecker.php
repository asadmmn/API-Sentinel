<?php
namespace App\Services;
use App\Models\Monitor;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Throwable;
class ApiMonitorChecker {
 public function check(Monitor $monitor): void {
  $started=microtime(true);$code=null;$error=null;
  try {
   $this->assertPublicTarget($monitor->url);
   $response=Http::connectTimeout(min(5,$monitor->timeout_seconds))->timeout($monitor->timeout_seconds)->withUserAgent('API-Sentinel-Monitor/1.0')->send($monitor->method,$monitor->url);
   $code=$response->status();$ok=$code===$monitor->expected_status;
   if(!$ok)$error='Unexpected HTTP status: '.$code;
  } catch(Throwable $e) {
   $ok=false;$error=mb_substr($e->getMessage(),0,500);
   Log::warning('API Sentinel check failed',['monitor_id'=>$monitor->id,'error'=>$error]);
  }
  $at=now();$elapsed=(int)round((microtime(true)-$started)*1000);
  $monitor->checks()->create(['is_successful'=>$ok,'status_code'=>$code,'response_time_ms'=>$elapsed,'error_message'=>$error,'checked_at'=>$at]);
  $monitor->forceFill(['status'=>$ok?'operational':'degraded','last_checked_at'=>$at,'next_check_at'=>$at->copy()->addSeconds($monitor->interval_seconds)])->save();
  $incident=$monitor->incidents()->where('status','open')->latest('opened_at')->first();
  if(!$ok&&!$incident)$monitor->incidents()->create(['title'=>$monitor->name.' is failing health checks','status'=>'open','opened_at'=>$at]);
  elseif($ok&&$incident)$incident->update(['status'=>'resolved','resolved_at'=>$at]);
 }
 private function assertPublicTarget(string $url): void {
  $p=parse_url($url);$scheme=strtolower($p['scheme']??'');$host=strtolower($p['host']??'');
  if(!in_array($scheme,['http','https'],true)||$host===''||$host==='localhost'||str_ends_with($host,'.localhost')||str_ends_with($host,'.local'))throw new \InvalidArgumentException('Only public HTTP or HTTPS URLs are allowed.');
  $ips=filter_var($host,FILTER_VALIDATE_IP)?[$host]:(gethostbynamel($host)?:[]);
  if($ips===[])throw new \InvalidArgumentException('The monitor host could not be resolved.');
  foreach($ips as $ip)if(!filter_var($ip,FILTER_VALIDATE_IP,FILTER_FLAG_NO_PRIV_RANGE|FILTER_FLAG_NO_RES_RANGE))throw new \InvalidArgumentException('Private and reserved network targets are not allowed.');
 }
}
