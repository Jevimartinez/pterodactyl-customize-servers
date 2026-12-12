<?php

namespace CustomizeServers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

final class PreferencesController
{
    private const TABLE = 'ext_customize_servers_preferences';

    public function show(Request $request): JsonResponse
    {
        $row = DB::table(self::TABLE)->where('user_id', $request->user()->getKey())->first();

        return response()->json([
            'revision' => (int) ($row->revision ?? 0),
            'settings' => $row ? json_decode($row->settings, true, flags: JSON_THROW_ON_ERROR) : null,
        ])->header('Cache-Control', 'private, no-store');
    }

    public function store(Request $request): JsonResponse
    {
        abort_if(strlen($request->getContent()) > 524288, 413);
        $data = $request->validate([
            'revision' => 'required|integer|min:0|max:4294967294',
            'settings' => 'required|array:layout,hideSuspended,showStats,order,favorites,folders',
            'settings.showStats' => 'sometimes|boolean:strict',
            'settings.layout' => 'required|string|in:list,grid',
            'settings.hideSuspended' => 'required|boolean:strict',
            'settings.order' => 'present|array|list|max:4000',
            'settings.favorites' => 'present|array|list|max:4000',
            'settings.folders' => 'present|array|list|max:64',
            'settings.folders.*' => 'array:id,name,members',
            'settings.folders.*.id' => 'required|uuid|distinct:ignore_case',
            'settings.folders.*.name' => 'required|string|max:48|distinct:ignore_case',
            'settings.folders.*.members' => 'present|array|list|max:4000',
        ]);

        $settings = $data['settings'];
        $members = array_merge([], ...array_column($settings['folders'], 'members'));
        // Bound work even for large lists. A server may belong to only one folder.
        foreach ([$settings['order'], $settings['favorites'], $members] as $ids) {
            $seen = [];
            foreach ($ids as $id) {
                if (!is_string($id) || !preg_match('/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/D', $id)
                    || isset($seen[$id]) || count($seen) >= 4000) {
                    throw ValidationException::withMessages(['settings' => 'Invalid or duplicate server identifier.']);
                }
                $seen[$id] = true;
            }
        }

        $user = $request->user()->getKey();
        $revision = (int) $data['revision'];
        $values = ['revision' => $revision + 1, 'settings' => json_encode($settings, JSON_THROW_ON_ERROR)];
        if ($revision === 0) {
            $saved = DB::table(self::TABLE)->insertOrIgnore(['user_id' => $user] + $values);
        } else {
            $saved = DB::table(self::TABLE)->where('user_id', $user)->where('revision', $revision)->update($values);
        }

        return $saved ? response()->json(['revision' => $revision + 1])
            : response()->json(['message' => 'Preferences have changed. Reload before saving.'], 409);
    }
}
