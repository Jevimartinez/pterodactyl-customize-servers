<?php

use CustomizeServers\PreferencesController;
use Illuminate\Support\Facades\Route;

Route::get('/preferences', [PreferencesController::class, 'show']);
Route::put('/preferences', [PreferencesController::class, 'store']);
