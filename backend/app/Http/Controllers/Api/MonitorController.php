<?php
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller;
use App\Models\Monitor;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
class MonitorController extends Controller {
 public function index(Request $request): JsonResponse {
  return response()->json($request->user()->monitors()->withCount(['checks','incidents as open_incidents_count'=>fn($q)=>$q->where('status','open')])->latest()->paginate(25));
 }
 public function store(Request $request): JsonResponse {
  $data=$request->validate(['name'=>['required','string','max:120'],'url'=>['required','url','max:2048'],'method'=>['sometimes',Rule::in(['GET','HEAD'])],'interval_seconds'=>['sometimes','integer','min:60','max:3600'],'timeout_seconds'=>['sometimes','integer','min:1','max:30'],'expected_status'=>['sometimes','integer','min:100','max:599']]);
  $monitor=$request->user()->monitors()->create($data+['method'=>'GET','interval_seconds'=>60,'timeout_seconds'=>10,'expected_status'=>200,'is_active'=>true,'status'=>'pending','next_check_at'=>now()]);
  return response()->json(['data'=>$monitor],201);
 }
 public function show(Request $request,Monitor $monitor): JsonResponse {
  $this->own($request,$monitor);return response()->json(['data'=>$monitor->load(['checks'=>fn($q)=>$q->latest('checked_at')->limit(24),'incidents'])]);
 }
 public function update(Request $request,Monitor $monitor): JsonResponse {
  $this->own($request,$monitor);
  $data=$request->validate(['name'=>['sometimes','required','string','max:120'],'url'=>['sometimes','required','url','max:2048'],'method'=>['sometimes',Rule::in(['GET','HEAD'])],'interval_seconds'=>['sometimes','integer','min:60','max:3600'],'timeout_seconds'=>['sometimes','integer','min:1','max:30'],'expected_status'=>['sometimes','integer','min:100','max:599']]);
  $monitor->update($data);return response()->json(['data'=>$monitor->refresh()]);
 }
 public function destroy(Request $request,Monitor $monitor): JsonResponse {$this->own($request,$monitor);$monitor->delete();return response()->json([],204);}
 public function pause(Request $request,Monitor $monitor): JsonResponse {$this->own($request,$monitor);$monitor->update(['is_active'=>false,'status'=>'paused']);return response()->json(['data'=>$monitor->refresh()]);}
 public function resume(Request $request,Monitor $monitor): JsonResponse {$this->own($request,$monitor);$monitor->update(['is_active'=>true,'status'=>'pending','next_check_at'=>now()]);return response()->json(['data'=>$monitor->refresh()]);}
 public function checks(Request $request,Monitor $monitor): JsonResponse {$this->own($request,$monitor);return response()->json($monitor->checks()->latest('checked_at')->paginate(50));}
 private function own(Request $request,Monitor $monitor): void {abort_unless($monitor->user_id===$request->user()->id,404);}
}
