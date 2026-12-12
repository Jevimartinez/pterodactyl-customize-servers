<?php

namespace CustomizeServers;

use Pterodactyl\Extensions\ExtensionProvider;

final class Provider extends ExtensionProvider
{
    public function boot(): void
    {
        $this->registerApiRoutes();
    }
}
