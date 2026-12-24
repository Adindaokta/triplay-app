<?php

namespace App\Http\Middleware;

use App\Models\User;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\Response;

class ApiTokenAuth
{
    public function handle(Request $request, Closure $next): Response
    {
        $plainToken = $request->bearerToken();

        if (! $plainToken) {
            return response()->json([
                'message' => 'Silakan login terlebih dahulu.',
            ], 401);
        }

        $hashedToken = hash('sha256', $plainToken);

        $tokenRecord = DB::table('api_tokens')
            ->where('token', $hashedToken)
            ->first();

        if (! $tokenRecord) {
            return response()->json([
                'message' => 'Token tidak valid atau sudah logout.',
            ], 401);
        }

        $user = User::find($tokenRecord->user_id);

        if (! $user) {
            DB::table('api_tokens')->where('id', $tokenRecord->id)->delete();

            return response()->json([
                'message' => 'Pengguna tidak ditemukan.',
            ], 401);
        }

        DB::table('api_tokens')
            ->where('id', $tokenRecord->id)
            ->update(['last_used_at' => now()]);

        Auth::setUser($user);
        $request->setUserResolver(static fn () => $user);
        $request->attributes->set('api_token_id', $tokenRecord->id);

        return $next($request);
    }
}
