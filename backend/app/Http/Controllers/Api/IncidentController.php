<?php
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller;
use App\Models\Incident;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
class IncidentController extends Controller {
 public function index(Request $request): JsonResponse {
  $items=Incident::query()->whereHas('monitor',fn($q)=>$q->where('user_id',$request->user()->id))->with('monitor:id,name,url')->latest('opened_at')->paginate(25);
  return response()->json($items);
 }
}
