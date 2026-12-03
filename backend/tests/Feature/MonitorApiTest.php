<?php
namespace Tests\Feature;
use App\Models\Monitor;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;
class MonitorApiTest extends TestCase {
 use RefreshDatabase;
 public function test_authenticated_user_can_create_a_monitor(): void {
  $user=User::create(['name'=>'Test User','email'=>'test@example.com','password'=>'secret-password']);
  Sanctum::actingAs($user);
  $this->postJson('/api/monitors',['name'=>'Public API','url'=>'https://example.com/health'])
   ->assertCreated()->assertJsonPath('data.name','Public API')->assertJsonPath('data.status','pending');
  $this->assertDatabaseHas('monitors',['user_id'=>$user->id,'url'=>'https://example.com/health']);
 }
 public function test_user_cannot_read_another_users_monitor(): void {
  $owner=User::create(['name'=>'Owner','email'=>'owner@example.com','password'=>'secret-password']);
  $other=User::create(['name'=>'Other','email'=>'other@example.com','password'=>'secret-password']);
  $monitor=Monitor::create(['user_id'=>$owner->id,'name'=>'Private monitor','url'=>'https://example.com','method'=>'GET','interval_seconds'=>60,'timeout_seconds'=>10,'expected_status'=>200,'is_active'=>true,'status'=>'pending']);
  Sanctum::actingAs($other);
  $this->getJson('/api/monitors/'.$monitor->id)->assertNotFound();
 }
}
