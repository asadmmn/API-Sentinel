<?php
use App\Http\Controllers\Api\IncidentController;
use App\Http\Controllers\Api\MonitorController;
use Illuminate\Support\Facades\Route;
Route::middleware('auth:sanctum')->group(function(){
 Route::apiResource('monitors',MonitorController::class);
 Route::post('monitors/{monitor}/pause',[MonitorController::class,'pause']);
 Route::post('monitors/{monitor}/resume',[MonitorController::class,'resume']);
 Route::get('monitors/{monitor}/checks',[MonitorController::class,'checks']);
 Route::get('incidents',[IncidentController::class,'index']);
});
