<?php
namespace App\Console\Commands;
use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Str;
class IssueApiToken extends Command {
 protected $signature='api:token {email} {--name=API Sentinel local token}';
 protected $description='Create a local user if needed and issue a Sanctum API token';
 public function handle(): int {
  $email=strtolower($this->argument('email'));
  $user=User::firstOrCreate(['email'=>$email],['name'=>Str::before($email,'@'),'password'=>Str::random(48)]);
  $token=$user->createToken($this->option('name'))->plainTextToken;
  $this->info('Copy this token now; it will not be shown again:');$this->line($token);return self::SUCCESS;
 }
}
