<?php

if (!function_exists('tenant')) {
    function tenant()
    {
        return app('tenant');
    }
}

if (!function_exists('tenant_id')) {
    function tenant_id()
    {
        $tenant = app('tenant');
        return $tenant ? $tenant->id : null;
    }
}
