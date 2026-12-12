<?php
// Run from the root of an isolated Pterodactyl test installation.
use Illuminate\Contracts\Console\Kernel as ConsoleKernel;
use Illuminate\Contracts\Http\Kernel;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Pterodactyl\Models\User;

require getcwd().'/vendor/autoload.php';
$app = require getcwd().'/bootstrap/app.php';
$app->make(ConsoleKernel::class)->bootstrap();
if (!$app->environment('testing') || !str_contains(DB::connection()->getDatabaseName(), 'fixture')) {
    throw new RuntimeException('An isolated testing environment and fixture database are required.');
}

function client(?User $user, int $expected, ?array $payload = null): array
{
    Auth::forgetGuards();
    if ($user) {
        Auth::guard('web')->setUser($user);
    }
    $request = Request::create('/api/client/extensions/customize-servers/preferences',
        $payload === null ? 'GET' : 'PUT', [], [], [],
        ['HTTP_ACCEPT' => 'application/json', 'CONTENT_TYPE' => 'application/json'],
        $payload === null ? null : json_encode($payload, JSON_THROW_ON_ERROR));
    $response = app(Kernel::class)->handle($request);
    if ($response->getStatusCode() !== $expected) {
        throw new RuntimeException("Expected $expected, received ".$response->getStatusCode().' '.substr($response->getContent(), 0, 250));
    }
    echo $request->method()." $expected OK\n";
    return json_decode($response->getContent(), true, flags: JSON_THROW_ON_ERROR);
}

function fixtureUser(): User
{
    $name = 'csv'.Str::lower(Str::random(10));
    return User::findOrFail(DB::table('users')->insertGetId([
        'uuid' => (string) Str::uuid(), 'username' => $name, 'email' => $name.'@example.invalid',
        'name_first' => 'Fixture', 'name_last' => 'Account', 'password' => password_hash(Str::random(48), PASSWORD_BCRYPT),
        'use_totp' => false, 'root_admin' => false,
    ]));
}

DB::beginTransaction();
try {
    $one = fixtureUser();
    $two = fixtureUser();
    $uuid = (string) Str::uuid();
    $settings = ['order' => [$uuid], 'favorites' => [$uuid], 'layout' => 'grid', 'hideSuspended' => true,
        'folders' => [['id' => (string) Str::uuid(), 'name' => 'Juegos', 'members' => [$uuid]]]];
    $first = ['revision' => 0, 'settings' => $settings];
    client(null, 401);
    client(null, 401, $first);
    client($one, 200, $first + ['user_id' => $two->getKey()]);
    client($one, 409, $first);
    if (client($two, 200)['settings'] !== null) throw new RuntimeException('Broken isolation');
    $stored = client($one, 200);
    if ($stored['revision'] !== 1 || $stored['settings'] != $settings) throw new RuntimeException('Invalid round trip');
    $next = ['revision' => 1, 'settings' => array_replace($settings, ['favorites' => [], 'folders' => [], 'showStats' => true])];
    client($one, 200, $next);
    client($one, 409, $next);
    if (client($one, 200)['settings']['showStats'] !== true) throw new RuntimeException('Stats opt-in lost');
    foreach ([['showStats' => 'yes'], ['order' => ['bad']], ['layout' => 'unknown'], ['unknown' => true], ['favorites' => [$uuid, $uuid]],
        ['folders' => [...$settings['folders'], ['id' => (string) Str::uuid(), 'name' => 'Other', 'members' => [$uuid]]]],
        ['folders' => [['id' => (string) Str::uuid(), 'name' => str_repeat('a', 49), 'members' => []]]]] as $invalid) {
        client($one, 422, ['revision' => 2, 'settings' => array_replace($settings, $invalid)]);
    }
    if (client($one, 200)['revision'] !== 2) throw new RuntimeException('Unexpected write');
    DB::table('users')->where('id', $one->getKey())->delete();
    if (DB::table('ext_customize_servers_preferences')->where('user_id', $one->getKey())->exists()) {
        throw new RuntimeException('Cascade failed');
    }
    echo "Integration checks passed.\n";
} catch (Throwable $e) {
    fwrite(STDERR, $e->getMessage()."\n");
    $failed = true;
} finally {
    DB::rollBack();
}
exit(isset($failed) ? 1 : 0);
